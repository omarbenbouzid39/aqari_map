# ⚡ دليل البدء السريع - Backend

## في 5 دقائق فقط!

### الطريقة 1: MongoDB محلي

```bash
# 1. تثبيت المكتبات
cd backend
npm install

# 2. إنشاء ملف .env
echo "MONGODB_URI=mongodb://localhost:27017/aqari_mob" > .env
echo "JWT_SECRET=my-super-secret-key-123" >> .env
echo "PORT=5000" >> .env

# 3. تشغيل MongoDB
# Windows: net start MongoDB
# Mac/Linux: brew services start mongodb-community

# 4. تشغيل السيرفر
npm run dev
```

### الطريقة 2: MongoDB Atlas (سحابي - الأسهل)

```bash
# 1. سجل في MongoDB Atlas
# https://www.mongodb.com/cloud/atlas/register

# 2. أنشئ Cluster مجاني (M0)

# 3. احصل على Connection String

# 4. أنشئ ملف .env
cat > .env << EOF
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/aqari_mob
JWT_SECRET=my-super-secret-key-123
PORT=5000
EOF

# 5. تشغيل
npm run dev
```

## تحديث Frontend

أضف في `index.html` قبل `</body>`:

```html
<script src="api.js"></script>
```

## اختبار سريع

افتح المتصفح Console وجرب:

```javascript
// تسجيل مستخدم
await api.register({
    name: "أحمد",
    email: "ahmed@test.com",
    password: "123456789",
    phone: "0555123456",
    type: "seller"
});

// تسجيل دخول
await api.login("ahmed@test.com", "123456789");

// الحصول على العقارات
await api.getProperties();
```

## ✅ جاهز!

السيرفر يعمل على: `http://localhost:5000`

## المشاكل؟

### خطأ: Cannot find module
```bash
npm install
```

### خطأ: MongoDB connection
تأكد من:
- MongoDB مشغل
- Connection String صحيح في .env

### خطأ: Port already in use
غير PORT في .env إلى 5001 أو 3000
