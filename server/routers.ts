import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb, upsertUser, getUserByOpenId } from "./db";
import videoProcessor from "./services/videoProcessor";
import aiService from "./services/aiServiceLocal";
import storageService from "./services/storageService";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Projects Router
  projects: router({
    create: publicProcedure
      .input(
        z.object({
          youtubeUrl: z.string().url(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const db = await getDb();
          if (!db) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "قاعدة البيانات غير متاحة",
            });
          }

          // الحصول على معلومات الفيديو
          const videoInfo = await videoProcessor.getVideoInfo(input.youtubeUrl);

          // إنشاء مشروع جديد (محاكاة)
          // في الإنتاج، سيتم حفظه في قاعدة البيانات
          const projectId = Math.floor(Math.random() * 10000);

          return {
            projectId,
            videoInfo,
          };
        } catch (error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `فشل إنشاء المشروع: ${error}`,
          });
        }
      }),

    getById: publicProcedure
      .input(
        z.object({
          projectId: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          // محاكاة الحصول على المشروع
          return {
            id: input.projectId,
            youtubeUrl: "https://www.youtube.com/watch?v=example",
            videoTitle: "مثال على الفيديو",
            videoDuration: 600,
            videoThumbnailUrl: "https://via.placeholder.com/320x180",
            status: "ready",
            chapters: [
              {
                title: "المقدمة",
                description: "مقدمة الفيديو",
                startTime: 0,
                endTime: 120,
              },
              {
                title: "المحتوى الرئيسي",
                description: "الجزء الأساسي من الفيديو",
                startTime: 120,
                endTime: 480,
              },
              {
                title: "الخاتمة",
                description: "ملخص وختام الفيديو",
                startTime: 480,
                endTime: 600,
              },
            ],
          };
        } catch (error) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "المشروع غير موجود",
          });
        }
      }),

    list: publicProcedure.query(async () => {
      // محاكاة قائمة المشاريع
      return [
        {
          id: 1,
          videoTitle: "فيديو تعليمي",
          status: "completed",
          createdAt: new Date(),
        },
      ];
    }),
  }),

  // Chapters Router
  chapters: router({
    create: publicProcedure
      .input(
        z.object({
          projectId: z.number(),
          subtitleContent: z.string(),
          targetDuration: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // تحليل الترجمات وإنشاء فصول
          const chapters = await aiService.analyzeTranscript(
            input.subtitleContent,
            input.targetDuration || 300
          );

          return chapters;
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل إنشاء الفصول: ${error}`,
          });
        }
      }),

    analyze: publicProcedure
      .input(
        z.object({
          transcript: z.string(),
          videoDuration: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const chapters = await aiService.analyzeTranscript(
            input.transcript,
            input.videoDuration
          );

          return chapters;
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل تحليل الترجمات: ${error}`,
          });
        }
      }),

    summarize: publicProcedure
      .input(
        z.object({
          content: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const summary = await aiService.summarizeContent(input.content);
          return { summary };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل إنشاء الملخص: ${error}`,
          });
        }
      }),

    generateSocialMedia: publicProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const content = await aiService.generateSocialMediaContent(
            input.title,
            input.description
          );
          return content;
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل إنشاء محتوى وسائل التواصل: ${error}`,
          });
        }
      }),
  }),

  // Video Processing Router
  videos: router({
    download: publicProcedure
      .input(
        z.object({
          youtubeUrl: z.string().url(),
          projectId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // تحميل الفيديو والترجمات
          const { videoPath, subtitlesPath } =
            await videoProcessor.downloadVideo(
              input.youtubeUrl,
              `project_${input.projectId}`
            );

          return {
            success: true,
            videoPath,
            subtitlesPath,
          };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل تحميل الفيديو: ${error}`,
          });
        }
      }),

    cut: publicProcedure
      .input(
        z.object({
          videoPath: z.string(),
          chapters: z.array(
            z.object({
              title: z.string(),
              startTime: z.number(),
              endTime: z.number(),
              description: z.string(),
            })
          ),
          projectId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const outputDir = `/tmp/youtube-clipper/project_${input.projectId}/output`;

          // قص الفيديو حسب الفصول
          const outputFiles = await videoProcessor.cutVideo(
            input.videoPath,
            input.chapters,
            outputDir
          );

          return {
            success: true,
            files: outputFiles,
          };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل قص الفيديو: ${error}`,
          });
        }
      }),

    upload: publicProcedure
      .input(
        z.object({
          filePath: z.string(),
          fileName: z.string(),
          projectId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // رفع الملف إلى التخزين السحابي
          const { url, key } = await storageService.uploadFile(
            input.filePath,
            input.fileName,
            `project_${input.projectId}`
          );

          return {
            success: true,
            url,
            key,
          };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل رفع الملف: ${error}`,
          });
        }
      }),
  }),

  // AI Service Router
  ai: router({
    checkOllama: publicProcedure.query(async () => {
      try {
        const available = await aiService.checkOllamaAvailability();
        return { available };
      } catch (error) {
        return { available: false };
      }
    }),

    pullModel: publicProcedure
      .input(
        z.object({
          modelName: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          await aiService.pullModel(input.modelName);
          return { success: true };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `فشل سحب النموذج: ${error}`,
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
