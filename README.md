# YouTube Clipper Web - قاطع فيديوهات YouTube الذكي

تطبيق ويب متقدم لقص فيديوهات YouTube وتقسيمها إلى فصول دلالية مع ترجمات ثنائية اللغة وملخصات وسائل التواصل الاجتماعي.

## 🎯 الميزات الرئيسية

### تحليل ذكي بالذكاء الاصطناعي
- **تقسيم دلالي للفصول**: استخدام Claude AI لفهم محتوى الفيديو وتقسيمه إلى فصول منطقية (2-5 دقائق لكل فصل)
- **توليد عناوين وملخصات تلقائية**: إنشاء عناوين وأوصاف احترافية لكل فصل

### معالجة الترجمات المتقدمة
- **ترجمة دفعية محسّنة**: ترجمة 20 ترجمة في استدعاء واحد، مما يقلل استدعاءات API بنسبة 95%
- **دمج ثنائي اللغة**: دمج الترجمات الإنجليزية والعربية في ملف SRT واحد
- **حرق الترجمات**: إدراج الترجمات مباشرة في الفيديو باستخدام FFmpeg

### معالجة الفيديو الاحترافية
- **قص دقيق**: استخراج مقاطع فيديو بدقة إطار باستخدام FFmpeg
- **تخزين سحابي**: حفظ الفيديوهات والترجمات في S3 مع روابط تحميل مباشرة

### ملخصات وسائل التواصل الاجتماعي
- **محتوى مخصص**: إنشاء ملخصات مخصصة لـ:
  - Xiaohongshu (Little Red Book) - منصة نمط الحياة الصينية
  - Douyin (TikTok) - منصة الفيديوهات القصيرة
  - WeChat - محتوى احترافي وإعلامي
  - Twitter/X - محتوى موجز وجذاب
- **هاشتاجات وكلمات مفتاحية**: توليد تلقائي لهاشتاجات وكلمات مفتاحية

### لوحة تحكم شاملة
- **إدارة المشاريع**: عرض وتتبع جميع المشاريع السابقة
- **تتبع الحالة**: مراقبة حالة المعالجة في الوقت الفعلي
- **تاريخ المعالجة**: سجل مفصل لجميع خطوات المعالجة

## 🏗️ البنية التقنية

### المتطلبات الأساسية
- **Node.js**: 18+ (مع pnpm)
- **Python**: 3.8+ (لمعالجة الفيديوهات)
- **yt-dlp**: لتحميل فيديوهات YouTube
- **FFmpeg**: مع دعم libass لحرق الترجمات
- **MySQL/TiDB**: لقاعدة البيانات

### المكتبات الرئيسية
- **Frontend**: React 19 + Tailwind CSS 4 + shadcn/ui
- **Backend**: Express 4 + tRPC 11
- **Database**: Drizzle ORM + MySQL
- **AI**: Anthropic Claude API
- **Storage**: AWS S3

## 📦 التثبيت والإعداد

### 1. استنساخ المستودع
```bash
git clone <repository-url>
cd youtube-clipper-web
```

### 2. تثبيت المتطلبات النظام
```bash
# macOS
brew install yt-dlp ffmpeg-full python3

# Ubuntu/Debian
sudo apt install yt-dlp ffmpeg libass-dev python3

# Windows (باستخدام Chocolatey)
choco install yt-dlp ffmpeg python
```

### 3. تثبيت المتطلبات الأساسية
```bash
pnpm install
```

### 4. إعداد متغيرات البيئة
```bash
cp .env.example .env
```

قم بتحديث `.env` بالقيم التالية:
```env
# قاعدة البيانات
DATABASE_URL=mysql://user:password@localhost:3306/youtube_clipper

# المصادقة
JWT_SECRET=your-secret-key

# OAuth
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im

# Anthropic Claude API
ANTHROPIC_API_KEY=your-api-key

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name

# Manus Forge API
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
```

### 5. إعداد قاعدة البيانات
```bash
pnpm db:push
```

### 6. تشغيل الخادم الإنمائي
```bash
pnpm dev
```

الخادم سيعمل على `http://localhost:3000`

## 🚀 النشر على Netlify

### 1. إنشاء مستودع GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### 2. ربط Netlify
1. اذهب إلى [Netlify](https://netlify.com)
2. اختر "New site from Git"
3. اختر مستودع GitHub الخاص بك
4. استخدم الإعدادات التالية:
   - **Build command**: `pnpm build`
   - **Publish directory**: `dist/public`
   - **Functions directory**: `dist`

### 3. إضافة متغيرات البيئة
في إعدادات Netlify، أضف جميع متغيرات البيئة من `.env`

### 4. النشر
```bash
git push origin main
```

سيتم النشر تلقائياً على Netlify

## 📊 هيكل قاعدة البيانات

### جداول رئيسية
- **users**: بيانات المستخدمين والمصادقة
- **projects**: مشاريع قص الفيديو
- **chapters**: الفصول المقترحة والمختارة
- **clippedVideos**: الفيديوهات المقصوصة
- **subtitles**: الترجمات ثنائية اللغة
- **contentSummaries**: ملخصات وسائل التواصل الاجتماعي
- **processingLogs**: سجل معالجة المشاريع

## 🔌 واجهات API الرئيسية

### إنشاء مشروع
```typescript
trpc.projects.create.useMutation({
  youtubeUrl: "https://youtube.com/watch?v=..."
})
```

### تحليل الفصول
```typescript
trpc.chapters.create.useMutation({
  projectId: 1,
  subtitleContent: "...",
  targetDuration: 180
})
```

### معالجة الترجمات
```typescript
trpc.subtitles.process.useMutation({
  projectId: 1,
  englishSrtContent: "...",
  targetLanguage: "Arabic"
})
```

### توليد ملخصات وسائل التواصل
```typescript
trpc.contentSummaries.generate.useMutation({
  projectId: 1,
  chapterId: 1,
  chapterTitle: "...",
  chapterDescription: "...",
  videoDuration: 300
})
```

## 🧪 الاختبار

### تشغيل الاختبارات
```bash
pnpm test
```

### اختبارات الوحدة
```bash
pnpm test -- server/services/*.test.ts
```

## 📝 الملفات المهمة

- `drizzle/schema.ts` - تعريف قاعدة البيانات
- `server/routers.ts` - إجراءات tRPC
- `server/services/` - خدمات معالجة الفيديو والذكاء الاصطناعي
- `client/src/pages/` - صفحات الواجهة الأمامية
- `netlify.toml` - إعدادات النشر على Netlify

## 🐛 استكشاف الأخطاء

### FFmpeg لا يعمل
```bash
# تحقق من تثبيت FFmpeg
ffmpeg -version

# تحقق من دعم libass
ffmpeg -filters 2>&1 | grep subtitles
```

### مشاكل قاعدة البيانات
```bash
# أعد تشغيل الترحيلات
pnpm db:push

# تحقق من الاتصال
mysql -u user -p -h localhost youtube_clipper
```

### مشاكل API
```bash
# تحقق من مفاتيح API
echo $ANTHROPIC_API_KEY
echo $AWS_ACCESS_KEY_ID
```

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:
1. Fork المستودع
2. إنشاء فرع للميزة الجديدة
3. Commit التغييرات
4. Push إلى الفرع
5. فتح Pull Request

## 📧 الدعم

للمساعدة والدعم، يرجى فتح issue في المستودع.

---

**ملاحظة**: هذا المشروع مصمم للعمل بكفاءة على Netlify مع معالجة غير متزامنة للمهام الثقيلة.
