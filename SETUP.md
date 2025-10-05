# 🚀 دليل تثبيت وتشغيل Backend

## المتطلبات الأساسية

قبل البدء، تأكد من تثبيت:

- **Node.js** (v14 أو أحدث) - [تحميل](https://nodejs.org/)
- **MongoDB** (v4 أو أحدث) - [تحميل](https://www.mongodb.com/try/download/community)
- **Git**

## خطوات التثبيت

### 1. تحضير المجلدات

```bash
# إنشاء مجلد للمشروع
mkdir aqari-mob-fullstack
cd aqari-mob-fullstack

# إنشاء مجلدات Frontend و Backend
mkdir frontend
mkdir backend
```

### 2. تثبيت Backend

```bash
cd backend

# إنشاء package.json
npm init -y

# تثبيت المكتبات المطلوبة
npm install express mongoose cors bcryptjs jsonwebtoken multer dotenv express-validator helmet express-rate-limit

# تثبيت أدوات التطوير
npm install --save-dev nodemon

# إنشاء مجلد للصور
mkdir uploads
```

### 3. إنشاء الملفات

قم بإنشاء الملفات التالية في مجلد `backend`:

#### server.js
انسخ كود `server.js` الذي أنشأته

#### .env
```env
MONGODB_URI=mongodb://localhost:27017/aqari_mob
JWT_SECRET=your-super-secret-key-change-this
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:8000
```

#### package.json
استبدل محتوى package.json بالكود الذي أنشأته

### 4. تشغيل MongoDB

```bash
# على Windows
net start MongoDB

# على Mac/Linux
sudo systemctl start mongod

# أو استخدم MongoDB Atlas (سحابي مجاني)
# سجل في: https://www.mongodb.com/cloud/atlas
# وانسخ Connection String إلى .env
```

### 5. تشغيل Backend

```bash
# في مجلد backend
npm run dev
```

يجب أن ترى:
```
✓ Connected to MongoDB
╔═══════════════════════════════════════════╗
║  Server running on port 5000              ║
║  http://localhost:5000                    ║
╚═══════════════════════════════════════════╝
```

### 6. تحضير Frontend

```bash
# في مجلد frontend
cd ../frontend

# انسخ جميع ملفات Frontend الموجودة (index.html, css, js...)
```

### 7. ربط Frontend مع Backend

أضف ملف `api.js` في مجلد frontend وأضف السطر التالي في `index.html`:

```html
<script src="api.js"></script>
```

### 8. تعديل الدوال في index.html

استبدل الدوال القديمة بالجديدة التي تستخدم API:

#### مثال: دالة تسجيل الدخول الجديدة

```javascript
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await api.login(email, password);
        
        currentUser = response.user;
        updateAuthUI();
        closeModal('loginModal');
        
        Utils.showNotification('تم تسجيل الدخول بنجاح', 'success');
        
        // إعادة تحميل العقارات من الخادم
        loadPropertiesFromServer();
    } catch (error) {
        Utils.showNotification(error.message, 'error');
    }
}
```

#### مثال: دالة إضافة عقار جديدة

```javascript
async function handleAddProperty(e) {
    e.preventDefault();
    
    if (!selectedLocation) {
        alert('يرجى اختيار موقع العقار على الخريطة');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', document.getElementById('propertyTitle').value);
    formData.append('type', document.getElementById('propertyType').value);
    formData.append('price', document.getElementById('propertyPrice').value);
    formData.append('area', document.getElementById('propertyArea').value);
    formData.append('city', document.getElementById('propertyCity').value);
    formData.append('description', document.getElementById('propertyDescription').value);
    formData.append('location', JSON.stringify({
        type: 'Point',
        coordinates: [selectedLocation[1], selectedLocation[0]]
    }));
    
    // إضافة الصور
    const files = document.getElementById('propertyImages').files;
    for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
    }
    
    try {
        const response = await api.createProperty(formData);
        
        Utils.showNotification('تم إضافة العقار بنجاح', 'success');
        closeModal('addPropertyModal');
        
        // إعادة تحميل العقارات
        loadPropertiesFromServer();
    } catch (error) {
        Utils.showNotification(error.message, 'error');
    }
}
```

### 9. دالة تحميل العقارات من الخادم

أضف هذه الدالة في index.html:

```javascript
async function loadPropertiesFromServer() {
    try {
        const response = await api.getProperties({
            type: document.getElementById('typeFilter').value,
            city: document.getElementById('cityFilter').value,
            minPrice: document.getElementById('minPriceFilter').value,
            maxPrice: document.getElementById('maxPriceFilter').value
        });
        
        properties = response.properties;
        displayProperties();
    } catch (error) {
        console.error('Error loading properties:', error);
        Utils.showNotification('خطأ في تحميل العقارات', 'error');
    }
}
```

## اختبار API

يمكنك اختبار API باستخدام:

### 1. Postman أو Insomnia

#### تسجيل مستخدم جديد:
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "123456789",
  "phone": "0555123456",
  "type": "seller"
}
```

#### تسجيل الدخول:
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "ahmed@example.com",
  "password": "123456789"
}
```

#### الحصول على العقارات:
```
GET http://localhost:5000/api/properties
```

#### إضافة عقار (يحتاج Token):
```
POST http://localhost:5000/api/properties
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: multipart/form-data

title: شقة راقية
type: apartment
price: 15000000
area: 120
city: الجزائر
description: شقة جميلة...
images: [files]
location: {"type":"Point","coordinates":[3.0588,36.7538]}
```

## استخدام MongoDB Atlas (سحابي مجاني)

1. سجل في https://www.mongodb.com/cloud/atlas
2. أنشئ Cluster مجاني
3. أنشئ Database User
4. احصل على Connection String
5. ضعه في ملف `.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/aqari_mob
```

## مشاكل شائعة وحلولها

### خطأ: EADDRINUSE
المنفذ 5000 مستخدم بالفعل. غير المنفذ في `.env`:
```env
PORT=5001
```

### خطأ: MongoNetworkError
MongoDB غير مشغل. شغله:
```bash
sudo systemctl start mongod
```

### خطأ: CORS
تأكد من إضافة CORS في server.js:
```javascript
app.use(cors());
```

### الصور لا تُحفظ
تأكد من وجود مجلد `uploads`:
```bash
mkdir uploads
```

## هيكل المشروع النهائي

```
aqari-mob-fullstack/
│
├── backend/
│   ├── uploads/              (الصور المرفوعة)
│   ├── server.js             (الخادم الرئيسي)
│   ├── package.json
│   ├── .env
│   └── .gitignore
│
└── frontend/
    ├── index.html
    ├── help_page.html
    ├── manifest.json
    ├── sw.js
    ├── api.js               (جديد - للاتصال بالـ API)
    ├── config.js
    ├── utils.js
    ├── database.js
    ├── advanced-features.js
    ├── advanced-styles.css
    └── init.js
```

## الخطوة التالية: النشر

### Heroku (مجاني)
```bash
heroku create aqari-mob-api
heroku addons:create mongolab
git push heroku main
```

### Vercel (Frontend)
```bash
npm i -g vercel
vercel
```

### Railway (Backend + DB)
ادخل على https://railway.app وربط GitHub

## الأمان في الإنتاج

قبل النشر:

1. غير `JWT_SECRET` إلى مفتاح قوي
2. استخدم HTTPS
3. فعّل Rate Limiting
4. أضف Helmet للأمان
5. راجع جميع Validation
6. لا ترفع ملف `.env` إلى Git

## الدعم

للمساعدة:
- اقرأ الأخطاء في Console
- تحقق من logs
- استخدم MongoDB Compass لفحص البيانات