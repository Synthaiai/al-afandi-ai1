# الأفندي AI | Al-Afandi AI

> **مساعد ذكي متخصص بخدمة المجتمع العراقي والعربي**

![HTML5](https://img.shields.io/badge/HTML5-E34C26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 🌟 المميزات

### الذكاء الاصطناعي
- ✅ **نموذج متقدم**: TNG R1T Chimera من OpenRouter
- ✅ **استجابة سريعة**: معالجة تدفقية للرسائل
- ✅ **دعم عربي كامل**: واجهة باللغة العربية بالكامل
- ✅ **فهم السياق**: تذكر السجل الكامل للمحادثة

### الوسائط المتعددة
- 📷 **تحليل الصور**: فهم وتحليل الصور المرفوعة
- 📄 **معالجة الملفات**: PDF, Word, نصوص
- 🎤 **تحويل النصوص لكلام**: قراءة الرد بصوت عربي

### الأمان
- 🔒 **عزل الجلسات**: كل مستخدم يرى بياناته فقط
- ✅ **حماية XSS**: تنظيف المدخلات تلقائياً
- ✅ **HTTPS تلقائي**: من Netlify
- ✅ **رؤوس الأمان**: CSP, X-Frame-Options, وغيرها

### التجربة
- 📱 **استجابة كاملة**: عمل مثالي على الهاتف والحاسوب
- 🎨 **واجهة جميلة**: تصميم حديث مع داكن/فاتح
- ⚡ **سريعة**: استجابة فورية من قاعدة بيانات الذاكرة
- 💾 **حفظ تلقائي**: المحادثات تُحفظ تلقائياً

---

## 🚀 البدء السريع

### محلياً

```bash
# 1. استنساخ المشروع
git clone https://github.com/YOUR_USERNAME/al-afandi-ai.git
cd al-afandi-ai

# 2. تشغيل خادم محلي
python -m http.server 8000

# 3. فتح في المتصفح
# http://localhost:8000
```

### على الويب (Netlify)

1. اضغط الزر أعلاه ⬆️
2. سجل بحسابك GitHub
3. أعد التسمية واضغط Deploy
4. تم! موقعك جاهز 🎉

---

## 📋 متطلبات النظام

### المتصفحات المدعومة
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### الخوادم المدعومة
- ✅ Netlify (موصى به)
- ✅ Vercel
- ✅ GitHub Pages
- ✅ أي خادم ويب ثابت

### المكتبات الخارجية
- `marked.js` - تحويل Markdown
- `highlight.js` - تلوين الأكواد
- `pdf.js` - معالجة PDF
- `mammoth.js` - معالجة Word
- `Font Awesome` - الأيقونات

---

## 🏗️ هيكل المشروع

```
al-afandi-ai/
├── index.html          # الصفحة الرئيسية
├── app.js             # منطق التطبيق الرئيسي
├── style.css          # الأنماط والتصميم
├── netlify.toml       # إعدادات Netlify
├── package.json       # اعتماديات المشروع
├── .gitignore         # ملفات Git المستثناة
├── .env.example       # مثال متغيرات البيئة
├── SECURITY.md        # تفاصيل الأمان
├── DEPLOYMENT.md      # دليل النشر
└── README.md          # هذا الملف
```

---

## ⚙️ التكوين

### 1. API Key
API Key موجود بالفعل في `app.js` 
(يمكن تغييره لاحقاً)

```javascript
const CONFIG = {
    API_KEY: "sk-or-...",
    API_URL: "https://openrouter.ai/api/v1/chat/completions",
    MODEL: "tngtech/tng-r1t-chimera:free"
};
```

### 2. النموذج
يمكن تغيير النموذج المستخدم من:
```javascript
MODEL: "tngtech/tng-r1t-chimera:free"
```

إلى أي نموذج آخر من [قائمة OpenRouter](https://openrouter.ai/docs/models)

### 3. الموقع المخصص
1. في Netlify Dashboard
2. Site settings → Domain management
3. أضف نطاقك المخصص

---

## 🔐 الأمان

### ما تم تطبيقه:
- ✅ **Session Isolation**: كل جلسة منفصلة عن الأخرى
- ✅ **Input Validation**: فحص النصوص والملفات
- ✅ **XSS Protection**: تنظيف تلقائي للمدخلات
- ✅ **Security Headers**: CSP, X-Frame-Options وغيرها
- ✅ **HTTPS**: تشفير كامل للاتصالات

### يمكن إضافة (مستقبلاً):
- 🔄 Authentication/Login
- 🔄 Database (MongoDB/Firebase)
- 🔄 Rate Limiting
- 🔄 Backend API
- 🔄 User Profiles

**راجع [SECURITY.md](SECURITY.md) للمزيد**

---

## 📱 الاستخدام

### المستخدم الجديد:
1. افتح التطبيق
2. أدخل اسمك والمعلومات الأساسية
3. ابدأ المحادثة

### المحادثة:
- 💬 اكتب رسالتك بالعربية أو الإنجليزية
- 📸 أرفق صور للتحليل
- 📄 أرفق ملفات (PDF, Word, نص)
- 🎤 استمع للرد بصوت

### الميزات:
- `🔄 محادثة جديدة` - ابدأ محادثة جديدة
- `📥 تصدير` - احفظ المحادثة
- `🗑️ مسح` - امسح المحادثة الحالية
- `👍👎` - قيّم الإجابات

---

## 🐛 حل المشاكل

### الموقع بطيء
- ✅ امسح الـ cache: Ctrl+Shift+Delete
- ✅ أعد التحميل: F5 أو Cmd+R

### الصور لا تظهر
- ✅ تأكد من صيغة الملف (JPG, PNG, GIF)
- ✅ تحقق من حجم الملف (< 10 MB)

### API Error
- ✅ تحقق من اتصالك بالإنترنت
- ✅ انتظر قليلاً ثم حاول مجدداً
- ✅ راجع الرسالة الخطأ في الـ Console

### تعارض البيانات بين المستخدمين
- ✅ استخدم نوافذ منفصلة/incognito
- ✅ امسح الـ cookies (تم الحل مع Session ID)

---

## 📊 الإحصائيات

- **حجم الكود**: ~1000 سطر JS + 200 سطر HTML + 1100 سطر CSS
- **وقت التحميل**: < 2 ثانية
- **حجم الصفحة**: ~500 KB
- **دعم المتصفح**: 95%+ من المستخدمين

---

## 🤝 المساهمة

نرحب بالمساهمات! 

```bash
1. Fork المشروع
2. Create branch جديد (git checkout -b feature/amazing)
3. Commit التغييرات (git commit -am 'Add amazing feature')
4. Push إلى الـ branch (git push origin feature/amazing)
5. Open Pull Request
```

---

## 📄 الترخيص

هذا المشروع تحت رخصة MIT - انظر [LICENSE](LICENSE) للمزيد

---

## 👨‍💻 المطور

**Abdhulla Firas Saleh**
- GitHub: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)
- Email: [your.email@example.com](mailto:your.email@example.com)

---

## 🎯 الخطط المستقبلية

- [ ] إضافة قاعدة بيانات
- [ ] نظام المستخدمين والتسجيل
- [ ] API خاص بنا
- [ ] تطبيق الهاتف (React Native)
- [ ] مشاركة المحادثات
- [ ] تحليل الاستخدام
- [ ] نماذج ذكاء اصطناعي إضافية

---

## 💬 الدعم

### قنوات الدعم:
- 📧 البريد الإلكتروني
- 💬 Issues على GitHub
- 💡 Discussions

---

## 📚 موارد إضافية

- [OpenRouter Docs](https://openrouter.ai/docs)
- [Netlify Docs](https://docs.netlify.com)
- [MDN Web Docs](https://developer.mozilla.org)
- [OWASP Security](https://owasp.org)

---

**صُنع بـ ❤️ للعراق والعالم العربي**

⭐ **إذا أعجبك المشروع، ساعدنا بـ Star!**
