# ============================================
# YouTube Clipper - Production Dockerfile
# ============================================
# Multi-stage build للحصول على أصغر حجم ممكن

# المرحلة 1: بناء التطبيق
FROM node:22-alpine AS builder

WORKDIR /app

# تثبيت المتطلبات الأساسية
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    giflib-dev

# نسخ ملفات الحزم
COPY package.json pnpm-lock.yaml ./

# تثبيت المكتبات
RUN npm install -g pnpm && \
    pnpm install --frozen-lockfile

# نسخ الكود المصدري
COPY . .

# بناء التطبيق
RUN pnpm run build

# ============================================
# المرحلة 2: بيئة الإنتاج
FROM node:22-alpine

WORKDIR /app

# تثبيت المتطلبات في الإنتاج
RUN apk add --no-cache \
    python3 \
    py3-pip \
    ffmpeg \
    curl \
    bash \
    ca-certificates \
    tini

# تثبيت yt-dlp
RUN pip3 install --no-cache-dir yt-dlp

# تثبيت Ollama (اختياري - للـ AI المحلي)
# يمكن تفعيله إذا كنت تريد دعم Ollama محلياً
# RUN curl https://ollama.ai/install.sh | sh

# نسخ الملفات المبنية من المرحلة السابقة
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# تثبيت pnpm في الإنتاج
RUN npm install -g pnpm

# إنشاء مجلدات مؤقتة
RUN mkdir -p /tmp/youtube-clipper /tmp/youtube-clipper-uploads && \
    chmod -R 777 /tmp/youtube-clipper /tmp/youtube-clipper-uploads

# تعيين متغيرات البيئة الافتراضية
ENV NODE_ENV=production \
    PORT=3000 \
    OLLAMA_URL=http://localhost:11434

# فتح المنفذ
EXPOSE 3000

# استخدام tini كـ init process
ENTRYPOINT ["/sbin/tini", "--"]

# تشغيل التطبيق
CMD ["node", "dist/index.js"]

# ============================================
# Health Check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1
