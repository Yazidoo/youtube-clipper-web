import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

/**
 * خدمة التخزين السحابي - Supabase Storage
 * تخزين مجاني بـ 1GB + نطاق ترددي غير محدود
 */
export class StorageService {
  private supabase;
  private bucketName = "youtube-clipper-videos";

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.warn(
        "تحذير: متغيرات Supabase غير معرفة. سيتم استخدام التخزين المحلي."
      );
      this.supabase = null;
    } else {
      this.supabase = createClient(supabaseUrl, supabaseKey);
    }
  }

  /**
   * رفع ملف إلى التخزين السحابي
   */
  async uploadFile(
    filePath: string,
    fileName: string,
    folder: string = "videos"
  ): Promise<{ url: string; key: string }> {
    try {
      if (!this.supabase) {
        return this.uploadFileLocal(filePath, fileName, folder);
      }

      const fileContent = fs.readFileSync(filePath);
      const fileKey = `${folder}/${Date.now()}_${fileName}`;

      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .upload(fileKey, fileContent, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const {
        data: { publicUrl },
      } = this.supabase.storage
        .from(this.bucketName)
        .getPublicUrl(fileKey);

      return {
        url: publicUrl,
        key: fileKey,
      };
    } catch (error) {
      console.error("خطأ في رفع الملف:", error);
      // الرجوع للتخزين المحلي في حالة الفشل
      return this.uploadFileLocal(filePath, fileName, folder);
    }
  }

  /**
   * رفع ملف محلي (بديل)
   */
  private uploadFileLocal(
    filePath: string,
    fileName: string,
    folder: string
  ): { url: string; key: string } {
    try {
      const uploadDir = path.join("/tmp/youtube-clipper-uploads", folder);

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const newFilePath = path.join(uploadDir, `${Date.now()}_${fileName}`);
      fs.copyFileSync(filePath, newFilePath);

      return {
        url: `/uploads/${folder}/${path.basename(newFilePath)}`,
        key: `${folder}/${path.basename(newFilePath)}`,
      };
    } catch (error) {
      throw new Error(`فشل التخزين المحلي: ${error}`);
    }
  }

  /**
   * حذف ملف من التخزين
   */
  async deleteFile(fileKey: string): Promise<void> {
    try {
      if (!this.supabase) {
        const filePath = path.join("/tmp/youtube-clipper-uploads", fileKey);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        return;
      }

      const { error } = await this.supabase.storage
        .from(this.bucketName)
        .remove([fileKey]);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("خطأ في حذف الملف:", error);
    }
  }

  /**
   * الحصول على رابط التحميل المؤقت
   */
  async getDownloadUrl(
    fileKey: string,
    expiresIn: number = 3600
  ): Promise<string> {
    try {
      if (!this.supabase) {
        return `/uploads/${fileKey}`;
      }

      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .createSignedUrl(fileKey, expiresIn);

      if (error) {
        throw error;
      }

      return data.signedUrl;
    } catch (error) {
      console.error("خطأ في الحصول على رابط التحميل:", error);
      return `/uploads/${fileKey}`;
    }
  }

  /**
   * التحقق من توفر Supabase
   */
  async checkAvailability(): Promise<boolean> {
    if (!this.supabase) {
      return false;
    }

    try {
      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .list();

      return !error;
    } catch (error) {
      return false;
    }
  }

  /**
   * إنشاء Bucket إذا لم يكن موجوداً
   */
  async ensureBucketExists(): Promise<void> {
    if (!this.supabase) {
      return;
    }

    try {
      const { data, error } = await this.supabase.storage.listBuckets();

      if (error) {
        throw error;
      }

      const bucketExists = data.some((b) => b.name === this.bucketName);

      if (!bucketExists) {
        await this.supabase.storage.createBucket(this.bucketName, {
          public: true,
        });
        console.log(`تم إنشاء Bucket: ${this.bucketName}`);
      }
    } catch (error) {
      console.error("خطأ في إنشاء Bucket:", error);
    }
  }
}

export default new StorageService();
