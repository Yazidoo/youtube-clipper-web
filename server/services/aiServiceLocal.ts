import axios from "axios";

interface TranscriptSegment {
  text: string;
  startTime: number;
  endTime: number;
}

interface Chapter {
  title: string;
  description: string;
  startTime: number;
  endTime: number;
}

/**
 * خدمة AI محلية مفتوحة المصدر
 * تستخدم Ollama مع نموذج Mistral (مجاني بالكامل)
 * بدون أي API خارجي
 */
export class LocalAIService {
  private ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
  private model = process.env.AI_MODEL || "mistral";

  /**
   * تحليل النصوص وإنشاء فصول
   */
  async analyzeTranscript(
    transcript: string,
    videoDuration: number
  ): Promise<Chapter[]> {
    try {
      const prompt = `أنت محلل محتوى فيديو احترافي. قم بتحليل النص التالي وتقسيمه إلى فصول منطقية.
      
النص:
${transcript}

المتطلبات:
1. كل فصل يجب أن يكون بين 2-5 دقائق
2. الفصول يجب أن تكون منطقية وذات معنى
3. أضف عنوان وصف قصير لكل فصل
4. استجب بصيغة JSON فقط

الصيغة المطلوبة:
[
  {
    "title": "عنوان الفصل",
    "description": "وصف قصير",
    "startTime": 0,
    "endTime": 300
  }
]

استجب بـ JSON فقط بدون أي نص إضافي.`;

      const response = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: this.model,
          prompt: prompt,
          stream: false,
        },
        { timeout: 60000 }
      );

      const content = response.data.response;

      // استخراج JSON من الرد
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("فشل استخراج JSON من الرد");
      }

      const chapters = JSON.parse(jsonMatch[0]);

      // التحقق من صحة الفصول
      return chapters.map((ch: any) => ({
        title: ch.title || "فصل بدون عنوان",
        description: ch.description || "",
        startTime: Math.max(0, ch.startTime || 0),
        endTime: Math.min(videoDuration, ch.endTime || videoDuration),
      }));
    } catch (error) {
      console.error("خطأ في تحليل النص:", error);
      // إذا فشل التحليل، أنشئ فصول افتراضية
      return this.createDefaultChapters(videoDuration);
    }
  }

  /**
   * ترجمة النصوص بشكل دفعي (batch translation)
   */
  async translateText(
    text: string,
    targetLanguage: string = "ar"
  ): Promise<string> {
    try {
      const prompt = `ترجم النص التالي إلى ${targetLanguage === "ar" ? "العربية" : "الإنجليزية"} مع الحفاظ على المعنى:

${text}

استجب بالترجمة فقط بدون أي نص إضافي.`;

      const response = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: this.model,
          prompt: prompt,
          stream: false,
        },
        { timeout: 30000 }
      );

      return response.data.response.trim();
    } catch (error) {
      console.error("خطأ في الترجمة:", error);
      return text; // إرجاع النص الأصلي في حالة الفشل
    }
  }

  /**
   * إنشاء ملخص للفيديو
   */
  async summarizeContent(transcript: string): Promise<string> {
    try {
      const prompt = `قم بإنشاء ملخص قصير (50-100 كلمة) للمحتوى التالي:

${transcript}

استجب بالملخص فقط بدون أي نص إضافي.`;

      const response = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: this.model,
          prompt: prompt,
          stream: false,
        },
        { timeout: 30000 }
      );

      return response.data.response.trim();
    } catch (error) {
      console.error("خطأ في إنشاء الملخص:", error);
      return "لم يتمكن من إنشاء ملخص";
    }
  }

  /**
   * إنشاء محتوى وسائل التواصل الاجتماعي
   */
  async generateSocialMediaContent(
    title: string,
    description: string
  ): Promise<{
    twitter: string;
    instagram: string;
    tiktok: string;
  }> {
    try {
      const prompt = `أنت متخصص في محتوى وسائل التواصل الاجتماعي. قم بإنشاء محتوى لمقطع فيديو:

العنوان: ${title}
الوصف: ${description}

أنشئ:
1. تغريدة Twitter (280 حرف)
2. caption Instagram (مع هاشتاجات)
3. وصف TikTok

الصيغة المطلوبة:
{
  "twitter": "...",
  "instagram": "...",
  "tiktok": "..."
}

استجب بـ JSON فقط.`;

      const response = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: this.model,
          prompt: prompt,
          stream: false,
        },
        { timeout: 30000 }
      );

      const content = response.data.response;
      const jsonMatch = content.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        return {
          twitter: title,
          instagram: `${title}\n\n#فيديو #محتوى`,
          tiktok: title,
        };
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("خطأ في إنشاء محتوى وسائل التواصل:", error);
      return {
        twitter: title,
        instagram: `${title}\n\n#فيديو #محتوى`,
        tiktok: title,
      };
    }
  }

  /**
   * التحقق من توفر Ollama
   */
  async checkOllamaAvailability(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.ollamaUrl}/api/tags`, {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      console.warn("Ollama غير متاح:", error);
      return false;
    }
  }

  /**
   * سحب نموذج من Ollama
   */
  async pullModel(modelName: string): Promise<void> {
    try {
      console.log(`جاري سحب نموذج ${modelName}...`);
      await axios.post(
        `${this.ollamaUrl}/api/pull`,
        { name: modelName },
        { timeout: 300000 } // 5 دقائق للسحب
      );
      console.log(`تم سحب نموذج ${modelName} بنجاح`);
    } catch (error) {
      throw new Error(`فشل سحب النموذج: ${error}`);
    }
  }

  /**
   * إنشاء فصول افتراضية
   */
  private createDefaultChapters(videoDuration: number): Chapter[] {
    const chapters: Chapter[] = [];
    const chapterDuration = 300; // 5 دقائق

    for (
      let i = 0;
      i < videoDuration;
      i += chapterDuration
    ) {
      chapters.push({
        title: `الفصل ${chapters.length + 1}`,
        description: `فصل من الفيديو`,
        startTime: i,
        endTime: Math.min(i + chapterDuration, videoDuration),
      });
    }

    return chapters;
  }
}

export default new LocalAIService();
