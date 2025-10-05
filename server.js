// Backend Server لموقع عقاري موب
// Node.js + Express + MongoDB

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aqari_mob', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✓ Connected to MongoDB'))
.catch(err => console.error('✗ MongoDB connection error:', err));

// Models
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    type: { type: String, enum: ['buyer', 'seller', 'agent'], default: 'buyer' },
    verified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const PropertySchema = new mongoose.Schema({
    title: { type: String, required: true },
    type: { type: String, enum: ['apartment', 'house', 'land', 'shop', 'villa', 'office'], required: true },
    price: { type: Number, required: true },
    area: { type: Number, required: true },
    city: { type: String, required: true },
    description: { type: String, required: true },
    images: [String],
    location: {
        type: { type: String, default: 'Point' },
        coordinates: [Number] // [longitude, latitude]
    },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    features: [String],
    rating: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'sold', 'pending'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

PropertySchema.index({ location: '2dsphere' });

const FavoriteSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    createdAt: { type: Date, default: Date.now }
});

const AlertSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    criteria: {
        type: String,
        city: String,
        minPrice: Number,
        maxPrice: Number,
        minArea: Number,
        maxArea: Number
    },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Property = mongoose.model('Property', PropertySchema);
const Favorite = mongoose.model('Favorite', FavoriteSchema);
const Alert = mongoose.model('Alert', AlertSchema);

// Multer Configuration for Image Upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('صور فقط مسموحة (jpeg, jpg, png, webp)'));
        }
    }
});

// Middleware للتحقق من JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'جلسة منتهية الصلاحية' });
        }
        req.user = user;
        next();
    });
};

// ==================== AUTH ROUTES ====================

// تسجيل مستخدم جديد
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, phone, type } = req.body;

        // التحقق من وجود المستخدم
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'البريد الإلكتروني مستخدم بالفعل' });
        }

        // تشفير كلمة المرور
        const hashedPassword = await bcrypt.hash(password, 10);

        // إنشاء المستخدم
        const user = new User({
            name,
            email,
            password: hashedPassword,
            phone,
            type
        });

        await user.save();

        // إنشاء Token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'تم إنشاء الحساب بنجاح',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                type: user.type
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'خطأ في إنشاء الحساب' });
    }
});

// تسجيل الدخول
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // البحث عن المستخدم
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
        }

        // التحقق من كلمة المرور
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
        }

        // إنشاء Token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'تم تسجيل الدخول بنجاح',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                type: user.type
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'خطأ في تسجيل الدخول' });
    }
});

// ==================== PROPERTY ROUTES ====================

// الحصول على جميع العقارات
app.get('/api/properties', async (req, res) => {
    try {
        const { type, city, minPrice, maxPrice, minArea, maxArea, page = 1, limit = 20 } = req.query;

        const filter = { status: 'active' };
        
        if (type) filter.type = type;
        if (city) filter.city = city;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }
        if (minArea || maxArea) {
            filter.area = {};
            if (minArea) filter.area.$gte = Number(minArea);
            if (maxArea) filter.area.$lte = Number(maxArea);
        }

        const properties = await Property.find(filter)
            .populate('seller', 'name email phone')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Property.countDocuments(filter);

        res.json({
            properties,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get properties error:', error);
        res.status(500).json({ error: 'خطأ في جلب العقارات' });
    }
});

// الحصول على عقار واحد
app.get('/api/properties/:id', async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate('seller', 'name email phone');

        if (!property) {
            return res.status(404).json({ error: 'العقار غير موجود' });
        }

        // زيادة عدد المشاهدات
        property.views += 1;
        await property.save();

        res.json(property);
    } catch (error) {
        console.error('Get property error:', error);
        res.status(500).json({ error: 'خطأ في جلب العقار' });
    }
});

// إضافة عقار جديد
app.post('/api/properties', authenticateToken, upload.array('images', 10), async (req, res) => {
    try {
        const { title, type, price, area, city, description, location, features } = req.body;

        const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

        const property = new Property({
            title,
            type,
            price: Number(price),
            area: Number(area),
            city,
            description,
            images,
            location: location ? JSON.parse(location) : undefined,
            seller: req.user.userId,
            features: features ? JSON.parse(features) : []
        });

        await property.save();

        // التحقق من التنبيهات المطابقة
        await checkAlerts(property);

        res.status(201).json({
            message: 'تم إضافة العقار بنجاح',
            property
        });
    } catch (error) {
        console.error('Add property error:', error);
        res.status(500).json({ error: 'خطأ في إضافة العقار' });
    }
});

// تحديث عقار
app.put('/api/properties/:id', authenticateToken, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ error: 'العقار غير موجود' });
        }

        if (property.seller.toString() !== req.user.userId) {
            return res.status(403).json({ error: 'ليس لديك صلاحية لتعديل هذا العقار' });
        }

        Object.assign(property, req.body);
        property.updatedAt = Date.now();
        await property.save();

        res.json({
            message: 'تم تحديث العقار بنجاح',
            property
        });
    } catch (error) {
        console.error('Update property error:', error);
        res.status(500).json({ error: 'خطأ في تحديث العقار' });
    }
});

// حذف عقار
app.delete('/api/properties/:id', authenticateToken, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ error: 'العقار غير موجود' });
        }

        if (property.seller.toString() !== req.user.userId) {
            return res.status(403).json({ error: 'ليس لديك صلاحية لحذف هذا العقار' });
        }

        await property.deleteOne();

        res.json({ message: 'تم حذف العقار بنجاح' });
    } catch (error) {
        console.error('Delete property error:', error);
        res.status(500).json({ error: 'خطأ في حذف العقار' });
    }
});

// البحث الجغرافي
app.post('/api/properties/nearby', async (req, res) => {
    try {
        const { longitude, latitude, maxDistance = 10000 } = req.body; // بالمتر

        const properties = await Property.find({
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    },
                    $maxDistance: maxDistance
                }
            },
            status: 'active'
        }).populate('seller', 'name email phone');

        res.json(properties);
    } catch (error) {
        console.error('Nearby search error:', error);
        res.status(500).json({ error: 'خطأ في البحث الجغرافي' });
    }
});

// ==================== FAVORITES ROUTES ====================

// الحصول على المفضلة
app.get('/api/favorites', authenticateToken, async (req, res) => {
    try {
        const favorites = await Favorite.find({ user: req.user.userId })
            .populate({
                path: 'property',
                populate: { path: 'seller', select: 'name email phone' }
            });

        res.json(favorites.map(f => f.property));
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'خطأ في جلب المفضلة' });
    }
});

// إضافة للمفضلة
app.post('/api/favorites/:propertyId', authenticateToken, async (req, res) => {
    try {
        const existing = await Favorite.findOne({
            user: req.user.userId,
            property: req.params.propertyId
        });

        if (existing) {
            return res.status(400).json({ error: 'العقار موجود في المفضلة بالفعل' });
        }

        const favorite = new Favorite({
            user: req.user.userId,
            property: req.params.propertyId
        });

        await favorite.save();

        res.status(201).json({ message: 'تمت الإضافة للمفضلة' });
    } catch (error) {
        console.error('Add favorite error:', error);
        res.status(500).json({ error: 'خطأ في الإضافة للمفضلة' });
    }
});

// إزالة من المفضلة
app.delete('/api/favorites/:propertyId', authenticateToken, async (req, res) => {
    try {
        await Favorite.deleteOne({
            user: req.user.userId,
            property: req.params.propertyId
        });

        res.json({ message: 'تمت الإزالة من المفضلة' });
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({ error: 'خطأ في الإزالة من المفضلة' });
    }
});

// ==================== ALERTS ROUTES ====================

// إنشاء تنبيه
app.post('/api/alerts', authenticateToken, async (req, res) => {
    try {
        const alert = new Alert({
            user: req.user.userId,
            criteria: req.body.criteria
        });

        await alert.save();

        res.status(201).json({
            message: 'تم إنشاء التنبيه',
            alert
        });
    } catch (error) {
        console.error('Create alert error:', error);
        res.status(500).json({ error: 'خطأ في إنشاء التنبيه' });
    }
});

// دالة للتحقق من التنبيهات
async function checkAlerts(property) {
    const alerts = await Alert.find({ active: true }).populate('user');

    for (const alert of alerts) {
        const criteria = alert.criteria;
        let matches = true;

        if (criteria.type && property.type !== criteria.type) matches = false;
        if (criteria.city && property.city !== criteria.city) matches = false;
        if (criteria.minPrice && property.price < criteria.minPrice) matches = false;
        if (criteria.maxPrice && property.price > criteria.maxPrice) matches = false;
        if (criteria.minArea && property.area < criteria.minArea) matches = false;
        if (criteria.maxArea && property.area > criteria.maxArea) matches = false;

        if (matches) {
            // إرسال إشعار (يمكن استخدام Firebase Cloud Messaging)
            console.log(`تنبيه للمستخدم ${alert.user.email}: عقار جديد يطابق معاييره`);
        }
    }
}

// ==================== STATISTICS ROUTES ====================

// إحصائيات عامة
app.get('/api/statistics', async (req, res) => {
    try {
        const totalProperties = await Property.countDocuments({ status: 'active' });
        const totalUsers = await User.countDocuments();
        
        const priceStats = await Property.aggregate([
            { $match: { status: 'active' } },
            {
                $group: {
                    _id: null,
                    avgPrice: { $avg: '$price' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' }
                }
            }
        ]);

        const typeDistribution = await Property.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$type', count: { $sum: 1 } } }
        ]);

        const cityDistribution = await Property.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$city', count: { $sum: 1 } } }
        ]);

        res.json({
            totalProperties,
            totalUsers,
            priceStats: priceStats[0] || {},
            typeDistribution,
            cityDistribution
        });
    } catch (error) {
        console.error('Statistics error:', error);
        res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════╗
║  Server running on port ${PORT}            ║
║  http://localhost:${PORT}                  ║
╚═══════════════════════════════════════════╝
    `);
});

module.exports = app;
