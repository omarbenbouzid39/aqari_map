// نظام المصادقة والتحقق من الحسابات

class AuthSystem {
    constructor() {
        this.STORAGE_KEY = 'aqari_auth';
        this.SESSION_KEY = 'aqari_session';
        this.initializeStorage();
    }

    // تهيئة التخزين
    initializeStorage() {
        if (!window.aqariAuth) {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                try {
                    window.aqariAuth = JSON.parse(stored);
                } catch (error) {
                    console.error('خطأ في تحميل بيانات المصادقة:', error);
                    window.aqariAuth = this.createEmptyAuthData();
                }
            } else {
                window.aqariAuth = this.createEmptyAuthData();
            }
        }
    }

    // إنشاء بيانات فارغة
    createEmptyAuthData() {
        return {
            users: [],
            sessions: [],
            loginAttempts: {},
            metadata: {
                version: '1.0.0',
                created: new Date().toISOString()
            }
        };
    }

    // حفظ البيانات
    saveData() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(window.aqariAuth));
            return true;
        } catch (error) {
            console.error('خطأ في حفظ بيانات المصادقة:', error);
            return false;
        }
    }

    // تشفير كلمة المرور (بسيط - للاستخدام المحلي فقط)
    hashPassword(password) {
        // ملاحظة: هذا تشفير بسيط للتخزين المحلي
        // في الإنتاج، استخدم bcrypt من Backend
        let hash = 0;
        const salt = 'aqari_mob_salt_2025';
        const combined = password + salt;
        
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        
        return Math.abs(hash).toString(36);
    }

    // التحقق من كلمة المرور
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }

    // توليد معرف جلسة
    generateSessionId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // تسجيل مستخدم جديد
    register(userData) {
        const { name, email, phone, password, type } = userData;

        // التحقق من صحة البيانات
        if (!this.validateEmail(email)) {
            throw new Error('البريد الإلكتروني غير صحيح');
        }

        if (!this.validatePhone(phone)) {
            throw new Error('رقم الهاتف غير صحيح (يجب أن يبدأ بـ 05، 06، أو 07)');
        }

        if (password.length < 6) {
            throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        }

        // التحقق من عدم وجود المستخدم
        const existingUser = this.findUserByEmail(email);
        if (existingUser) {
            throw new Error('البريد الإلكتروني مستخدم بالفعل');
        }

        // إنشاء المستخدم الجديد
        const newUser = {
            id: this.generateUserId(),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            password: this.hashPassword(password),
            type: type || 'buyer',
            verified: false,
            active: true,
            createdAt: new Date().toISOString(),
            lastLogin: null,
            loginCount: 0
        };

        window.aqariAuth.users.push(newUser);
        this.saveData();

        // إنشاء جلسة تلقائياً
        const session = this.createSession(newUser);

        // إرجاع البيانات بدون كلمة المرور
        return {
            user: this.getUserSafeData(newUser),
            session: session
        };
    }

    // تسجيل الدخول
    login(email, password) {
        email = email.toLowerCase().trim();

        // التحقق من محاولات الدخول
        if (this.isAccountLocked(email)) {
            throw new Error('الحساب مقفل مؤقتاً بسبب كثرة المحاولات الفاشلة. حاول بعد 15 دقيقة');
        }

        // البحث عن المستخدم
        const user = this.findUserByEmail(email);
        
        if (!user) {
            this.recordFailedAttempt(email);
            throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }

        // التحقق من كلمة المرور
        if (!this.verifyPassword(password, user.password)) {
            this.recordFailedAttempt(email);
            throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }

        // التحقق من حالة الحساب
        if (!user.active) {
            throw new Error('الحساب معطل. يرجى التواصل مع الدعم');
        }

        // مسح محاولات الدخول الفاشلة
        this.clearFailedAttempts(email);

        // تحديث بيانات آخر دخول
        user.lastLogin = new Date().toISOString();
        user.loginCount = (user.loginCount || 0) + 1;
        this.saveData();

        // إنشاء جلسة
        const session = this.createSession(user);

        return {
            user: this.getUserSafeData(user),
            session: session
        };
    }

    // إنشاء جلسة
    createSession(user) {
        const sessionId = this.generateSessionId();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24); // صلاحية 24 ساعة

        const session = {
            id: sessionId,
            userId: user.id,
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString(),
            active: true
        };

        window.aqariAuth.sessions.push(session);
        this.saveData();

        // حفظ معرف الجلسة
        sessionStorage.setItem(this.SESSION_KEY, sessionId);

        return session;
    }

    // التحقق من الجلسة
    validateSession(sessionId) {
        if (!sessionId) {
            sessionId = sessionStorage.getItem(this.SESSION_KEY);
        }

        if (!sessionId) {
            return null;
        }

        const session = window.aqariAuth.sessions.find(s => s.id === sessionId);
        
        if (!session || !session.active) {
            return null;
        }

        // التحقق من انتهاء الصلاحية
        if (new Date(session.expiresAt) < new Date()) {
            session.active = false;
            this.saveData();
            return null;
        }

        // الحصول على بيانات المستخدم
        const user = this.findUserById(session.userId);
        
        if (!user || !user.active) {
            return null;
        }

        return {
            user: this.getUserSafeData(user),
            session: session
        };
    }

    // تسجيل الخروج
    logout(sessionId) {
        if (!sessionId) {
            sessionId = sessionStorage.getItem(this.SESSION_KEY);
        }

        if (sessionId) {
            const session = window.aqariAuth.sessions.find(s => s.id === sessionId);
            if (session) {
                session.active = false;
                this.saveData();
            }
            sessionStorage.removeItem(this.SESSION_KEY);
        }

        return true;
    }

    // الحصول على المستخدم الحالي
    getCurrentUser() {
        const sessionValidation = this.validateSession();
        return sessionValidation ? sessionValidation.user : null;
    }

    // البحث عن مستخدم بالبريد الإلكتروني
    findUserByEmail(email) {
        return window.aqariAuth.users.find(u => u.email === email.toLowerCase().trim());
    }

    // البحث عن مستخدم بالمعرف
    findUserById(userId) {
        return window.aqariAuth.users.find(u => u.id === userId);
    }

    // توليد معرف مستخدم
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // الحصول على بيانات المستخدم الآمنة (بدون كلمة المرور)
    getUserSafeData(user) {
        const { password, ...safeData } = user;
        return safeData;
    }

    // تسجيل محاولة دخول فاشلة
    recordFailedAttempt(email) {
        email = email.toLowerCase().trim();
        
        if (!window.aqariAuth.loginAttempts[email]) {
            window.aqariAuth.loginAttempts[email] = {
                count: 0,
                firstAttempt: new Date().toISOString(),
                lastAttempt: null
            };
        }

        window.aqariAuth.loginAttempts[email].count++;
        window.aqariAuth.loginAttempts[email].lastAttempt = new Date().toISOString();
        
        this.saveData();
    }

    // مسح محاولات الدخول الفاشلة
    clearFailedAttempts(email) {
        email = email.toLowerCase().trim();
        
        if (window.aqariAuth.loginAttempts[email]) {
            delete window.aqariAuth.loginAttempts[email];
            this.saveData();
        }
    }

    // التحقق من قفل الحساب
    isAccountLocked(email) {
        email = email.toLowerCase().trim();
        const attempts = window.aqariAuth.loginAttempts[email];
        
        if (!attempts) {
            return false;
        }

        // قفل بعد 5 محاولات فاشلة
        if (attempts.count >= 5) {
            const lastAttempt = new Date(attempts.lastAttempt);
            const now = new Date();
            const diffMinutes = (now - lastAttempt) / (1000 * 60);
            
            // قفل لمدة 15 دقيقة
            if (diffMinutes < 15) {
                return true;
            } else {
                // مسح المحاولات بعد انتهاء فترة القفل
                this.clearFailedAttempts(email);
                return false;
            }
        }

        return false;
    }

    // التحقق من صحة البريد الإلكتروني
    validateEmail(email) {
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return pattern.test(email);
    }

    // التحقق من صحة رقم الهاتف الجزائري
    validatePhone(phone) {
        const pattern = /^(05|06|07)[0-9]{8}$/;
        return pattern.test(phone.replace(/\s/g, ''));
    }

    // الحصول على إحصائيات المستخدمين
    getStatistics() {
        return {
            totalUsers: window.aqariAuth.users.length,
            activeUsers: window.aqariAuth.users.filter(u => u.active).length,
            activeSessions: window.aqariAuth.sessions.filter(s => s.active).length,
            usersByType: {
                buyer: window.aqariAuth.users.filter(u => u.type === 'buyer').length,
                seller: window.aqariAuth.users.filter(u => u.type === 'seller').length,
                agent: window.aqariAuth.users.filter(u => u.type === 'agent').length
            }
        };
    }

    // تغيير كلمة المرور
    changePassword(userId, oldPassword, newPassword) {
        const user = this.findUserById(userId);
        
        if (!user) {
            throw new Error('المستخدم غير موجود');
        }

        if (!this.verifyPassword(oldPassword, user.password)) {
            throw new Error('كلمة المرور القديمة غير صحيحة');
        }

        if (newPassword.length < 6) {
            throw new Error('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
        }

        user.password = this.hashPassword(newPassword);
        this.saveData();

        return true;
    }

    // تحديث بيانات المستخدم
    updateUser(userId, updates) {
        const user = this.findUserById(userId);
        
        if (!user) {
            throw new Error('المستخدم غير موجود');
        }

        // منع تعديل الحقول الحساسة
        const allowedFields = ['name', 'phone'];
        
        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                user[field] = updates[field];
            }
        });

        this.saveData();

        return this.getUserSafeData(user);
    }

    // حذف جميع الجلسات المنتهية
    cleanExpiredSessions() {
        const now = new Date();
        let cleaned = 0;

        window.aqariAuth.sessions = window.aqariAuth.sessions.filter(session => {
            if (new Date(session.expiresAt) < now) {
                cleaned++;
                return false;
            }
            return true;
        });

        if (cleaned > 0) {
            this.saveData();
        }

        return cleaned;
    }

    // تصدير بيانات المستخدم
    exportUserData(userId) {
        const user = this.findUserById(userId);
        
        if (!user) {
            throw new Error('المستخدم غير موجود');
        }

        return {
            user: this.getUserSafeData(user),
            sessions: window.aqariAuth.sessions.filter(s => s.userId === userId && s.active)
        };
    }
}

// إنشاء instance واحد
const authSystem = new AuthSystem();

// تنظيف الجلسات المنتهية عند التحميل
authSystem.cleanExpiredSessions();

// تنظيف دوري كل ساعة
setInterval(() => {
    authSystem.cleanExpiredSessions();
}, 3600000);

// تصدير
if (typeof module !== 'undefined' && module.exports) {
    module.exports = authSystem;
} else {
    window.authSystem = authSystem;
}

console.log('✓ نظام المصادقة تم تحميله بنجاح');
