import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { analyzeSubtitlesForChapters, generateContentSummary, translateSubtitlesBatch } from "./services/aiService";
import { parseSRT, mergeBilingualSubtitles, bilingualToSRT } from "./services/subtitleService";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ===== Project Routes =====
  projects: router({
    /**
     * Create a new YouTube clipping project
     */
    create: protectedProcedure
      .input(z.object({
        youtubeUrl: z.string().url(),
      }))
      .mutation(async ({ input, ctx }) => {
        const result = await db.createProject(ctx.user.id, input.youtubeUrl);
        return { projectId: (result as any).insertId };
      }),

    /**
     * Get all projects for the current user
     */
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getUserProjects(ctx.user.id);
      }),

    /**
     * Get a specific project by ID
     */
    getById: protectedProcedure
      .input(z.object({
        projectId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getProjectById(input.projectId);
      }),

    /**
     * Update project status
     */
    updateStatus: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        status: z.enum(["pending", "downloading", "analyzing", "processing", "completed", "failed"]),
        errorMessage: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.updateProjectStatus(input.projectId, input.status, input.errorMessage);
      }),
  }),

  // ===== Chapter Routes =====
  chapters: router({
    /**
     * Create chapters from AI analysis
     */
    create: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        subtitleContent: z.string(),
        targetDuration: z.number().default(180),
      }))
      .mutation(async ({ input }) => {
        // Analyze subtitles using AI
        const analysis = await analyzeSubtitlesForChapters(
          input.projectId,
          input.subtitleContent,
          input.targetDuration
        );

        // Create chapters in database
        await db.createChapters(
          input.projectId,
          analysis.chapters.map((ch, idx) => ({
            title: ch.title,
            description: ch.description,
            startTime: ch.startTime,
            endTime: ch.endTime,
            order: idx,
          }))
        );

        return analysis.chapters;
      }),

    /**
     * Get chapters for a project
     */
    list: protectedProcedure
      .input(z.object({
        projectId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getProjectChapters(input.projectId);
      }),

    /**
     * Update chapter selection
     */
    updateSelection: protectedProcedure
      .input(z.object({
        chapterId: z.number(),
        selected: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        return db.updateChapterSelection(input.chapterId, input.selected);
      }),
  }),

  // ===== Subtitle Routes =====
  subtitles: router({
    /**
     * Process and translate subtitles
     */
    process: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        englishSrtContent: z.string(),
        targetLanguage: z.string().default("Arabic"),
      }))
      .mutation(async ({ input }) => {
        // Parse English subtitles
        const englishEntries = parseSRT(input.englishSrtContent);

        // Translate subtitles in batches
        const translatedEntries = await translateSubtitlesBatch(
          input.projectId,
          englishEntries.map(e => ({
            index: e.index,
            text: e.text,
            startTime: e.startTime,
            endTime: e.endTime,
          })),
          input.targetLanguage
        );

        // Create Arabic subtitle entries
        const arabicEntries = translatedEntries.map(t => ({
          index: t.index,
          startTime: englishEntries[t.index - 1]?.startTime || "00:00:00,000",
          endTime: englishEntries[t.index - 1]?.endTime || "00:00:05,000",
          text: t.translatedText,
        }));

        // Merge bilingual subtitles
        const bilingualEntries = mergeBilingualSubtitles(englishEntries, arabicEntries);
        const bilingualSrt = bilingualToSRT(bilingualEntries);

        // Save to database
        const subtitleRecord = await db.createSubtitle(input.projectId, "bilingual");
        await db.updateSubtitleContent((subtitleRecord as any).insertId, bilingualSrt);

        return {
          subtitleId: (subtitleRecord as any).insertId,
          totalEntries: bilingualEntries.length,
          bilingualSrt,
        };
      }),

    /**
     * Get subtitles for a project
     */
    list: protectedProcedure
      .input(z.object({
        projectId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getProjectSubtitles(input.projectId);
      }),
  }),

  // ===== Clipped Video Routes =====
  clippedVideos: router({
    /**
     * Get clipped videos for a project
     */
    list: protectedProcedure
      .input(z.object({
        projectId: z.number(),
      }))
      .query(async ({ input }) => {
        const chapters = await db.getProjectChapters(input.projectId);
        const videos = [];

        for (const chapter of chapters) {
          const video = await db.getChapterClippedVideo(chapter.id);
          if (video) {
            videos.push(video);
          }
        }

        return videos;
      }),
  }),

  // ===== Content Summary Routes =====
  contentSummaries: router({
    /**
     * Generate content summaries for a chapter
     */
    generate: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        chapterId: z.number(),
        chapterTitle: z.string(),
        chapterDescription: z.string(),
        videoDuration: z.number(),
      }))
      .mutation(async ({ input }) => {
        const summary = await generateContentSummary(
          input.projectId,
          input.chapterTitle,
          input.chapterDescription,
          input.videoDuration
        );

        // Save summaries to database
        const platforms = ["xiaohongshu", "douyin", "wechat", "twitter"] as const;
        for (const platform of platforms) {
          await db.createContentSummary(
            input.projectId,
            input.chapterId,
            platform,
            summary[platform],
            summary.hashtags.join(", "),
            summary.keywords.join(", ")
          );
        }

        return summary;
      }),

    /**
     * Get content summaries for a chapter
     */
    list: protectedProcedure
      .input(z.object({
        chapterId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getChapterContentSummaries(input.chapterId);
      }),
  }),

  // ===== Processing Log Routes =====
  processingLogs: router({
    /**
     * Get processing logs for a project
     */
    list: protectedProcedure
      .input(z.object({
        projectId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getProjectProcessingLogs(input.projectId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
