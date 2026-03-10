# 🚀 دليل النشر الشامل على Netlify

## YouTube Clipper - الدليل الكامل للنشر والإعداد

---

## 📋 المتطلبات الأساسية

قبل البدء، تأكد من أن لديك:

- ✅ حساب GitHub (مجاني)
- ✅ حساب Netlify (مجاني)
- ✅ Node.js 22+ (مثبت محلياً)
- ✅ Git (مثبت محلياً)

---

## 🔧 الخطوة 1: إعداد المستودع على GitHub

### 1.1 إنشاء مستودع جديد

```bash
# انسخ المشروع
git clone <your-repo-url>
cd youtube-clipper-web

# أضف التغييرات
git add .
git commit -m "Initial commit: YouTube Clipper Web App"

# ادفع إلى GitHub
git push origin main
```

### 1.2 تحقق من الملفات المهمة

تأكد من وجود هذه الملفات:
- ✅ `netlify.toml` - إعدادات Netlify
- ✅ `package.json` - المكتبات والأوامر
- ✅ `vite.config.ts` - إعدادات Vite
- ✅ `.gitignore` - الملفات المستثناة

---

## 🌐 الخطوة 2: ربط Netlify مع GitHub

### 2.1 تسجيل الدخول إلى Netlify

1. اذهب إلى https://netlify.com
2. انقر على **"Sign up"** أو **"Log in"**
3. اختر **"GitHub"** للتسجيل

### 2.2 ربط المستودع

1. انقر على **"New site from Git"**
2. اختر **"GitHub"** كمزود الخدمة
3. ابحث عن `youtube-clipper-web`
4. اختر الفرع الرئيسي (`main`)

### 2.3 إعدادات البناء

Netlify سيكتشف `netlify.toml` تلقائياً، لكن تحقق من:

- **Build command**: `pnpm run build`
- **Publish directory**: `dist/client`
- **Node version**: `22.13.0`

---

## 🔐 الخطوة 3: إعداد متغيرات البيئة

### 3.1 إضافة متغيرات البيئة

في لوحة تحكم Netlify:

1. اذهب إلى **"Site settings"**
2. انقر على **"Build & deploy"** → **"Environment"**
3. أضف المتغيرات التالية:

```
# قاعدة البيانات (اختياري)
DATABASE_URL = mysql://user:password@host/database

# الأمان
JWT_SECRET = your-random-secret-key-here

# Supabase (للتخزين السحابي)
SUPABASE_URL = https://your-project.supabase.co
SUPABASE_KEY = your-supabase-key

# Ollama (للـ AI المحلي)
OLLAMA_URL = http://localhost:11434
AI_MODEL = mistral

# Manus APIs (إذا كنت تستخدمها)
VITE_APP_ID = your-app-id
OAUTH_SERVER_URL = https://api.manus.im
VITE_OAUTH_PORTAL_URL = https://auth.manus.im
BUILT_IN_FORGE_API_URL = https://api.manus.im
BUILT_IN_FORGE_API_KEY = your-api-key
VITE_FRONTEND_FORGE_API_KEY = your-frontend-key
```

### 3.2 حفظ المتغيرات

انقر على **"Save"** وانتظر إعادة البناء التلقائي.

---

## 🏗️ الخطوة 4: البناء والنشر الأول

### 4.1 تشغيل البناء

بعد إضافة المتغيرات، Netlify سينشئ البناء تلقائياً:

1. اذهب إلى **"Deploys"**
2. انتظر حتى ينتهي البناء (عادة 2-5 دقائق)
3. تحقق من السجلات للأخطاء

### 4.2 الوصول إلى الموقع

بعد النشر الناجح:

```
https://your-site-name.netlify.app
```

---

## ✅ الخطوة 5: التحقق من الموقع

### 5.1 اختبار الصفحة الرئيسية

- [ ] تحميل الصفحة بسرعة
- [ ] الشعار والنافذة تظهر بشكل صحيح
- [ ] الأزرار تعمل
- [ ] الألوان والتصميم صحيح

### 5.2 اختبار الوظائف

- [ ] إدخال رابط YouTube
- [ ] عرض الفصول
- [ ] اختيار الفصول
- [ ] زر التحميل يعمل

### 5.3 اختبار الأداء

```bash
# اختبر السرعة
curl -I https://your-site-name.netlify.app

# تحقق من رؤوس HTTP
curl -I https://your-site-name.netlify.app/api/health
```

---

## 🔄 الخطوة 6: النشر المستمر

### 6.1 كل مرة تدفع تغييرات

```bash
git add .
git commit -m "Update: description of changes"
git push origin main
```

Netlify سينشر تلقائياً! ✨

### 6.2 معاينة التغييرات قبل النشر

```bash
# أنشئ فرع جديد
git checkout -b feature/new-feature

# اعمل على الميزة
# ثم ادفع
git push origin feature/new-feature
```

Netlify سينشئ **معاينة نشر** تلقائياً!

---

## 🐛 استكشاف الأخطاء

### المشكلة: البناء فشل

**الحل:**
1. اذهب إلى **"Deploys"** → **"Deploy log"**
2. ابحث عن الخطأ الأحمر
3. صحح الخطأ محلياً:
   ```bash
   pnpm run build
   ```
4. ادفع التصحيح

### المشكلة: الموقع يعرض 404

**الحل:**
1. تحقق من `netlify.toml`
2. تأكد من أن `publish` صحيح: `dist/client`
3. أعد البناء:
   ```bash
   git commit --allow-empty -m "Rebuild"
   git push
   ```

### المشكلة: المتغيرات البيئية غير معرفة

**الحل:**
1. اذهب إلى **"Site settings"** → **"Environment"**
2. تحقق من أن المتغيرات موجودة
3. أعد البناء من **"Deploys"** → **"Trigger deploy"**

### المشكلة: الأداء بطيء

**الحل:**
1. تحقق من حجم الملفات: **"Analytics"**
2. قلل حجم الصور
3. استخدم CDN للملفات الثابتة

---

## 📊 مراقبة الموقع

### 7.1 عرض الإحصائيات

في لوحة تحكم Netlify:
- **Analytics**: عدد الزيارات والأداء
- **Functions**: استخدام الدوال
- **Bandwidth**: استهلاك النطاق الترددي

### 7.2 إعدادات الأداء

1. اذهب إلى **"Site settings"** → **"Build & deploy"**
2. فعّل **"Asset optimization"**
3. فعّل **"Preload links"**

---

## 🔒 الأمان

### 8.1 إضافة نطاق مخصص

1. اذهب إلى **"Domain management"**
2. انقر على **"Add domain"**
3. أدخل نطاقك (مثل: `youtube-clipper.com`)
4. اتبع التعليمات

### 8.2 تفعيل HTTPS

Netlify يفعّل HTTPS تلقائياً! ✅

### 8.3 إضافة كلمة مرور (اختياري)

1. اذهب إلى **"Site settings"** → **"General"**
2. انقر على **"Edit site"**
3. أضف **"Password protection"**

---

## 📈 التحسينات المستقبلية

بعد النشر الناجح، يمكنك:

- ✅ إضافة Google Analytics
- ✅ إضافة Google AdSense للإعلانات
- ✅ تحسين SEO
- ✅ إضافة خريطة الموقع
- ✅ إضافة robots.txt

---

## 🆘 الدعم والمساعدة

### موارد مفيدة:

- [توثيق Netlify](https://docs.netlify.com)
- [منتدى Netlify](https://community.netlify.com)
- [دعم Netlify](https://support.netlify.com)

---

## ✨ تم! 🎉

موقعك الآن **مباشر على الإنترنت** وجاهز للعالم!

**الخطوات التالية:**
1. شارك الرابط مع الأصدقاء
2. اجمع التعليقات
3. حسّن الموقع بناءً على الاستخدام
4. أضف ميزات جديدة

---

**ملاحظة:** إذا واجهت أي مشاكل، تحقق من السجلات في Netlify أو اتصل بالدعم.

**استمتع بموقعك! 🚀**
