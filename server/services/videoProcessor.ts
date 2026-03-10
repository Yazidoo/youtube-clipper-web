import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

interface VideoInfo {
  title: string;
  duration: number;
  thumbnail: string;
  videoId: string;
}

interface ChapterInfo {
  title: string;
  startTime: number;
  endTime: number;
  description: string;
}

/**
 * معالج الفيديو - يستخدم yt-dlp و FFmpeg
 * بدون أي API خارجي
 */
export class VideoProcessor {
  private tempDir = "/tmp/youtube-clipper";

  constructor() {
    // إنشاء مجلد مؤقت
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * تحميل معلومات الفيديو من YouTube
   */
  async getVideoInfo(youtubeUrl: string): Promise<VideoInfo> {
    try {
      const command = `yt-dlp -j --no-warnings "${youtubeUrl}"`;
      const output = execSync(command, { encoding: "utf-8" });
      const data = JSON.parse(output);

      return {
        title: data.title || "Unknown",
        duration: data.duration || 0,
        thumbnail: data.thumbnail || "",
        videoId: data.id || "",
      };
    } catch (error) {
      throw new Error(`فشل تحميل معلومات الفيديو: ${error}`);
    }
  }

  /**
   * تحميل الفيديو والترجمات
   */
  async downloadVideo(
    youtubeUrl: string,
    videoId: string
  ): Promise<{ videoPath: string; subtitlesPath: string }> {
    try {
      const videoDir = path.join(this.tempDir, videoId);

      if (!fs.existsSync(videoDir)) {
        fs.mkdirSync(videoDir, { recursive: true });
      }

      // تحميل الفيديو مع الترجمات
      const command = `yt-dlp \
        -f "best[height<=720]" \
        --write-subs \
        --sub-langs en,ar \
        -o "${videoDir}/video.%(ext)s" \
        "${youtubeUrl}"`;

      console.log("جاري تحميل الفيديو...");
      execSync(command, { stdio: "inherit" });

      // البحث عن ملفات الفيديو والترجمات
      const files = fs.readdirSync(videoDir);
      const videoFile = files.find(
        (f) => f.startsWith("video.") && !f.endsWith(".vtt")
      );
      const subtitlesFile = files.find((f) => f.endsWith(".vtt"));

      if (!videoFile) {
        throw new Error("فشل تحميل الفيديو");
      }

      return {
        videoPath: path.join(videoDir, videoFile),
        subtitlesPath: subtitlesFile ? path.join(videoDir, subtitlesFile) : "",
      };
    } catch (error) {
      throw new Error(`فشل تحميل الفيديو: ${error}`);
    }
  }

  /**
   * قص الفيديو حسب الفصول المختارة
   */
  async cutVideo(
    videoPath: string,
    chapters: ChapterInfo[],
    outputDir: string
  ): Promise<string[]> {
    try {
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const outputFiles: string[] = [];

      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        const outputFile = path.join(
          outputDir,
          `chapter_${i + 1}_${chapter.title.replace(/\s+/g, "_")}.mp4`
        );

        const command = `ffmpeg -i "${videoPath}" \
          -ss ${chapter.startTime} \
          -to ${chapter.endTime} \
          -c:v libx264 \
          -c:a aac \
          -y \
          "${outputFile}"`;

        console.log(`جاري قص الفصل ${i + 1}...`);
        execSync(command, { stdio: "pipe" });

        outputFiles.push(outputFile);
      }

      return outputFiles;
    } catch (error) {
      throw new Error(`فشل قص الفيديو: ${error}`);
    }
  }

  /**
   * إضافة الترجمات إلى الفيديو
   */
  async addSubtitles(
    videoPath: string,
    subtitlesPath: string,
    outputPath: string
  ): Promise<void> {
    try {
      if (!subtitlesPath || !fs.existsSync(subtitlesPath)) {
        // إذا لم توجد ترجمات، انسخ الفيديو فقط
        fs.copyFileSync(videoPath, outputPath);
        return;
      }

      const command = `ffmpeg -i "${videoPath}" \
        -i "${subtitlesPath}" \
        -c:v copy \
        -c:a copy \
        -c:s mov_text \
        -metadata:s:s:0 language=eng \
        -y \
        "${outputPath}"`;

      console.log("جاري إضافة الترجمات...");
      execSync(command, { stdio: "pipe" });
    } catch (error) {
      throw new Error(`فشل إضافة الترجمات: ${error}`);
    }
  }

  /**
   * تحويل الترجمات من VTT إلى SRT
   */
  async convertSubtitles(
    vttPath: string,
    outputPath: string
  ): Promise<void> {
    try {
      if (!fs.existsSync(vttPath)) {
        throw new Error("ملف الترجمات غير موجود");
      }

      const vttContent = fs.readFileSync(vttPath, "utf-8");

      // تحويل من VTT إلى SRT
      const srtContent = vttContent
        .replace(/WEBVTT\n\n/, "") // إزالة رأس VTT
        .replace(/(\d{2}):(\d{2}):(\d{2})\.(\d{3})/g, "$1:$2:$3,$4") // تحويل الوقت
        .replace(/\n\n/g, "\n\n") // تنسيق الأسطر
        .trim();

      fs.writeFileSync(outputPath, srtContent);
    } catch (error) {
      throw new Error(`فشل تحويل الترجمات: ${error}`);
    }
  }

  /**
   * حذف الملفات المؤقتة
   */
  cleanup(videoId: string): void {
    try {
      const videoDir = path.join(this.tempDir, videoId);
      if (fs.existsSync(videoDir)) {
        fs.rmSync(videoDir, { recursive: true, force: true });
      }
    } catch (error) {
      console.error(`فشل حذف الملفات المؤقتة: ${error}`);
    }
  }

  /**
   * الحصول على مدة الفيديو بالثواني
   */
  async getVideoDuration(videoPath: string): Promise<number> {
    try {
      const command = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1:nokey=1 "${videoPath}"`;
      const output = execSync(command, { encoding: "utf-8" });
      return Math.floor(parseFloat(output));
    } catch (error) {
      throw new Error(`فشل الحصول على مدة الفيديو: ${error}`);
    }
  }
}

export default new VideoProcessor();
