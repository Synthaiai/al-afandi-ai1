# 📦 دليل نشر الأفندي AI على Netlify

## المتطلبات

- حساب GitHub أو Git
- حساب Netlify (مجاني)
- ملفات المشروع

## خطوات النشر

### 1️⃣ إعداد Repository على GitHub

```bash
# إنشاء مستودع جديد على GitHub
# ثم clone المستودع وأضف الملفات

git init
git add .
git commit -m "Initial commit: Al-Afandi AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/al-afandi-ai.git
git push -u origin main
```

### 2️⃣ الاتصال بـ Netlify

#### الطريقة الأولى: عبر الموقع (الأسهل)

1. اذهب إلى [netlify.com](https://netlify.com)
2. اضغط "Sign up" ثم سجل بحسابك GitHub
3. اضغط "New site from Git"
4. اختر Repository الخاص بك
5. اضغط "Deploy site"

#### الطريقة الثانية: عبر CLI

```bash
# تثبيت Netlify CLI
npm install -g netlify-cli

# تسجيل الدخول
netlify login

# النشر
netlify deploy --prod
```

### 3️⃣ إعدادات Netlify

**اسم الموقع:**
```
al-afandi-ai.netlify.app
```

**نطاق مخصص (Optional):**
```
// في إعدادات Netlify
Domain management → Add custom domain
```

### 4️⃣ متغيرات البيئة (Environment Variables)

**لا توجد متغيرات بيئة ضرورية للنسخة الحالية** (API Key موجود في app.js)

#### للمستقبل عند استخدام Backend:

1. اذهب إلى: Site settings → Build & deploy → Environment
2. اضغط "Edit variables"
3. أضف المتغيرات:
   ```
   VITE_OPENROUTER_API_KEY=sk-or-...
   VITE_ENV=production
   ```

### 5️⃣ اختبار الموقع

```bash
# اختبار محلي قبل النشر
# فتح الملف في المتصفح أو استخدم:
python -m http.server 8000

# ثم اذهب إلى: http://localhost:8000
```

## ⚡ التحسينات المضافة

### Security Headers ✅
- Content Security Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Permissions-Policy

### Session Isolation ✅
- sessionStorage بدلاً من localStorage
- SESSION_ID فريد لكل جلسة
- بيانات منفصلة لكل مستخدم

### Input Validation ✅
- فحص النصوص من XSS
- تحديد حجم الملفات (10 MB)
- التحقق من أنواع الملفات المسموحة

### Caching Strategy ✅
- HTTPS تلقائياً
- Cache-Control ذكي
- Asset versioning

## 🔍 التحقق من الأمان

### بعد النشر:

```bash
# فحص رؤوس الأمان
# استخدم: https://securityheaders.com

# فحص SSL/TLS
# استخدم: https://www.ssllabs.com/ssltest/
```

### اختبار في المتصفح:

1. افتح DevTools (F12)
2. اذهب إلى Network tab
3. تحقق من Headers:
   - X-Frame-Options ✓
   - X-Content-Type-Options ✓
   - Content-Security-Policy ✓

## 📊 المراقبة والتحليلات

### تفعيل Netlify Analytics

1. Site settings → General
2. اضغط على "Enable analytics"
3. اعرض البيانات في Netlify Dashboard

### الخطأ والتصحيح

```
# إذا حدث خطأ:
1. اضغط Deploy logs في Dashboard
2. قم بـ scroll لأعلى واعثر على الخطأ
3. حل المشكلة و push التغييرات
4. سيتم النشر تلقائياً
```

## 🚀 Auto-Deploy من GitHub

**بعد إعداد الاتصال الأول:**

```
أي تغيير تدفعه إلى main branch
يتم نشره تلقائياً على Netlify!
```

## 🔐 الحد من الأمان (مستقبلاً)

عند التوسع، أضف:

```
1. Backend API (Node.js / Python)
2. Database (MongoDB / Firebase)
3. Authentication (JWT / OAuth)
4. Rate Limiting
5. API Key في متغيرات البيئة
```

## 📞 مشاكل شائعة

### ❌ الصور لا تظهر
```
تحقق من أسماء الملفات (حساسة لحالة الأحرف)
استخدم مسارات نسبية: ../assets/image.png
```

### ❌ CORS Error
```
تأكد أن API يدعم CORS
أضف الـ domain إلى allowed origins
```

### ❌ الموقع بطيء
```
استخدم Netlify CDN (موجود تلقائياً)
ضغط الصور
Cache أفضل للأصول الثابتة
```

## 💡 نصائح مهمة

✅ **استخدم Git** - دائماً commit قبل النشر
✅ **اختبر محلياً** - قبل push للإنتاج  
✅ **راقب الأخطاء** - تحقق من Deploy logs
✅ **صحح المشاكل بسرعة** - الإصلاح يتم نشره تلقائياً

---

**تم الإعداد بنجاح! 🎉**

موقعك الآن آمن ومُستضاف على Netlify.
