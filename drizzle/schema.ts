import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Projects table - stores YouTube video clipping projects
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  youtubeUrl: varchar("youtubeUrl", { length: 512 }).notNull(),
  videoTitle: text("videoTitle"),
  videoDescription: text("videoDescription"),
  videoDuration: int("videoDuration"), // in seconds
  videoThumbnailUrl: varchar("videoThumbnailUrl", { length: 512 }),
  status: mysqlEnum("status", ["pending", "downloading", "analyzing", "processing", "completed", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Chapters table - stores AI-generated semantic chapters
 */
export const chapters = mysqlTable("chapters", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  startTime: int("startTime").notNull(), // in seconds
  endTime: int("endTime").notNull(), // in seconds
  order: int("order").notNull(),
  selected: boolean("selected").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Chapter = typeof chapters.$inferSelect;
export type InsertChapter = typeof chapters.$inferInsert;

/**
 * Clipped Videos table - stores processed video clips
 */
export const clippedVideos = mysqlTable("clippedVideos", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  chapterId: int("chapterId").notNull(),
  originalClipUrl: varchar("originalClipUrl", { length: 512 }), // S3 URL without subtitles
  withSubtitlesUrl: varchar("withSubtitlesUrl", { length: 512 }), // S3 URL with burned subtitles
  fileSize: int("fileSize"), // in bytes
  duration: int("duration"), // in seconds
  status: mysqlEnum("status", ["pending", "clipping", "burning", "completed", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ClippedVideo = typeof clippedVideos.$inferSelect;
export type InsertClippedVideo = typeof clippedVideos.$inferInsert;

/**
 * Subtitles table - stores bilingual subtitles
 */
export const subtitles = mysqlTable("subtitles", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  chapterId: int("chapterId"),
  language: varchar("language", { length: 10 }).notNull(), // 'en', 'ar', 'bilingual'
  srtFileUrl: varchar("srtFileUrl", { length: 512 }), // S3 URL
  rawContent: text("rawContent"), // SRT content
  status: mysqlEnum("status", ["pending", "extracting", "translating", "completed", "failed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subtitle = typeof subtitles.$inferSelect;
export type InsertSubtitle = typeof subtitles.$inferInsert;

/**
 * Content Summary table - stores AI-generated social media content
 */
export const contentSummaries = mysqlTable("contentSummaries", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  chapterId: int("chapterId").notNull(),
  platform: varchar("platform", { length: 50 }).notNull(), // 'xiaohongshu', 'douyin', 'wechat', 'twitter'
  content: text("content").notNull(),
  hashtags: text("hashtags"), // comma-separated
  keywords: text("keywords"), // comma-separated
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContentSummary = typeof contentSummaries.$inferSelect;
export type InsertContentSummary = typeof contentSummaries.$inferInsert;

/**
 * Processing Log table - tracks processing steps and errors
 */
export const processingLogs = mysqlTable("processingLogs", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  step: varchar("step", { length: 100 }).notNull(), // 'download', 'analyze', 'clip', 'translate', 'burn', etc.
  status: mysqlEnum("status", ["started", "completed", "failed"]).notNull(),
  message: text("message"),
  duration: int("duration"), // in milliseconds
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProcessingLog = typeof processingLogs.$inferSelect;
export type InsertProcessingLog = typeof processingLogs.$inferInsert;
