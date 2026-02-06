import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, projects, chapters, clippedVideos, subtitles, contentSummaries, processingLogs } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== Project Queries =====

export async function createProject(userId: number, youtubeUrl: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(projects).values({
    userId,
    youtubeUrl,
    status: "pending",
  });

  return result;
}

export async function getProjectById(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getUserProjects(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(projects).where(eq(projects.userId, userId));
}

export async function updateProjectStatus(projectId: number, status: "pending" | "downloading" | "analyzing" | "processing" | "completed" | "failed", errorMessage?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (errorMessage) updateData.errorMessage = errorMessage;

  return db.update(projects).set(updateData).where(eq(projects.id, projectId));
}

export async function updateProjectMetadata(projectId: number, metadata: {
  videoTitle?: string;
  videoDescription?: string;
  videoDuration?: number;
  videoThumbnailUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(projects).set(metadata).where(eq(projects.id, projectId));
}

// ===== Chapter Queries =====

export async function createChapters(projectId: number, chapterList: Array<{
  title: string;
  description?: string;
  startTime: number;
  endTime: number;
  order: number;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(chapters).values(
    chapterList.map(ch => ({
      projectId,
      ...ch,
      selected: true,
    }))
  );
}

export async function getProjectChapters(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(chapters).where(eq(chapters.projectId, projectId));
}

export async function updateChapterSelection(chapterId: number, selected: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(chapters).set({ selected }).where(eq(chapters.id, chapterId));
}

// ===== Clipped Video Queries =====

export async function createClippedVideo(projectId: number, chapterId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(clippedVideos).values({
    projectId,
    chapterId,
    status: "pending",
  });
}

export async function getChapterClippedVideo(chapterId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(clippedVideos).where(eq(clippedVideos.chapterId, chapterId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateClippedVideoStatus(videoId: number, status: "pending" | "clipping" | "burning" | "completed" | "failed", errorMessage?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (errorMessage) updateData.errorMessage = errorMessage;

  return db.update(clippedVideos).set(updateData).where(eq(clippedVideos.id, videoId));
}

export async function updateClippedVideoUrls(videoId: number, originalClipUrl?: string, withSubtitlesUrl?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {};
  if (originalClipUrl) updateData.originalClipUrl = originalClipUrl;
  if (withSubtitlesUrl) updateData.withSubtitlesUrl = withSubtitlesUrl;

  return db.update(clippedVideos).set(updateData).where(eq(clippedVideos.id, videoId));
}

// ===== Subtitle Queries =====

export async function createSubtitle(projectId: number, language: string, chapterId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(subtitles).values({
    projectId,
    chapterId,
    language,
    status: "pending",
  });
}

export async function getProjectSubtitles(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(subtitles).where(eq(subtitles.projectId, projectId));
}

export async function updateSubtitleStatus(subtitleId: number, status: "pending" | "extracting" | "translating" | "completed" | "failed", errorMessage?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (errorMessage) updateData.errorMessage = errorMessage;

  return db.update(subtitles).set(updateData).where(eq(subtitles.id, subtitleId));
}

export async function updateSubtitleContent(subtitleId: number, rawContent: string, srtFileUrl?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { rawContent };
  if (srtFileUrl) updateData.srtFileUrl = srtFileUrl;

  return db.update(subtitles).set(updateData).where(eq(subtitles.id, subtitleId));
}

// ===== Content Summary Queries =====

export async function createContentSummary(projectId: number, chapterId: number, platform: string, content: string, hashtags?: string, keywords?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(contentSummaries).values({
    projectId,
    chapterId,
    platform,
    content,
    hashtags,
    keywords,
  });
}

export async function getChapterContentSummaries(chapterId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(contentSummaries).where(eq(contentSummaries.chapterId, chapterId));
}

// ===== Processing Log Queries =====

export async function createProcessingLog(projectId: number, step: string, status: "started" | "completed" | "failed", message?: string, duration?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(processingLogs).values({
    projectId,
    step,
    status,
    message,
    duration,
  });
}

export async function getProjectProcessingLogs(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(processingLogs).where(eq(processingLogs.projectId, projectId));
}
