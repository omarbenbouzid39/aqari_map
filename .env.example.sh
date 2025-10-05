# قاعدة البيانات
MONGODB_URI=mongodb://localhost:27017/aqari_mob
# أو استخدم MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aqari_mob

# JWT Secret Key (غير هذا المفتاح)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# رقم المنفذ
PORT=5000

# بيئة التشغيل
NODE_ENV=development

# عنوان Frontend
FRONTEND_URL=http://localhost:8000

# إعدادات البريد الإلكتروني (اختياري)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# إعدادات التخزين السحابي (اختياري)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AWS S3 (اختياري)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET_NAME=your-bucket-name
AWS_REGION=eu-west-1
