import { createProcessingLog } from "../db";

/**
 * Subtitle Service - Handles SRT parsing, merging, and bilingual subtitle creation
 */

export interface SubtitleEntry {
  index: number;
  startTime: string;
  endTime: string;
  text: string;
}

export interface BilingualSubtitleEntry {
  index: number;
  startTime: string;
  endTime: string;
  englishText: string;
  arabicText: string;
}

/**
 * Parse SRT subtitle file content into structured format
 */
export function parseSRT(srtContent: string): SubtitleEntry[] {
  const entries: SubtitleEntry[] = [];
  const blocks = srtContent.trim().split(/\n\s*\n/);

  for (const block of blocks) {
    const lines = block.trim().split("\n");
    if (lines.length < 3) continue;

    const index = parseInt(lines[0], 10);
    const timeLine = lines[1];
    const text = lines.slice(2).join("\n");

    // Parse time format: 00:00:00,000 --> 00:00:05,000
    const timeMatch = timeLine.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/);
    if (!timeMatch) continue;

    entries.push({
      index,
      startTime: timeMatch[1],
      endTime: timeMatch[2],
      text,
    });
  }

  return entries;
}

/**
 * Convert parsed subtitles back to SRT format
 */
export function toSRT(entries: SubtitleEntry[]): string {
  return entries
    .map(
      (entry) =>
        `${entry.index}\n${entry.startTime} --> ${entry.endTime}\n${entry.text}`
    )
    .join("\n\n");
}

/**
 * Merge English and Arabic subtitles into bilingual format
 */
export function mergeBilingualSubtitles(
  englishEntries: SubtitleEntry[],
  arabicEntries: SubtitleEntry[]
): BilingualSubtitleEntry[] {
  const merged: BilingualSubtitleEntry[] = [];
  const maxIndex = Math.max(
    englishEntries.length,
    arabicEntries.length
  );

  for (let i = 0; i < maxIndex; i++) {
    const enEntry = englishEntries[i];
    const arEntry = arabicEntries[i];

    if (!enEntry && !arEntry) continue;

    merged.push({
      index: i + 1,
      startTime: enEntry?.startTime || arEntry?.startTime || "00:00:00,000",
      endTime: enEntry?.endTime || arEntry?.endTime || "00:00:05,000",
      englishText: enEntry?.text || "",
      arabicText: arEntry?.text || "",
    });
  }

  return merged;
}

/**
 * Convert bilingual subtitles to SRT format with both languages
 */
export function bilingualToSRT(entries: BilingualSubtitleEntry[]): string {
  return entries
    .map(
      (entry) =>
        `${entry.index}\n${entry.startTime} --> ${entry.endTime}\n${entry.englishText}\n${entry.arabicText}`
    )
    .join("\n\n");
}

/**
 * Extract subtitles for a specific time range
 */
export function extractSubtitleRange(
  entries: SubtitleEntry[],
  startTime: number,
  endTime: number
): SubtitleEntry[] {
  return entries.filter((entry) => {
    const [hours, minutes, seconds] = entry.startTime.split(":").map((s) => {
      const [num, ms] = s.split(",");
      return parseInt(num, 10) + (ms ? parseInt(ms, 10) / 1000 : 0);
    });
    
    const entryStartSeconds = hours * 3600 + minutes * 60 + seconds;
    return entryStartSeconds >= startTime && entryStartSeconds <= endTime;
  });
}

/**
 * Sanitize subtitle text (remove HTML tags, normalize whitespace)
 */
export function sanitizeSubtitleText(text: string): string {
  return text
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/\s+/g, " ") // Normalize whitespace
    .trim();
}

/**
 * Validate SRT content
 */
export function validateSRT(srtContent: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const entries = parseSRT(srtContent);

  if (entries.length === 0) {
    errors.push("No subtitle entries found");
    return { valid: false, errors };
  }

  // Check for sequential index
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].index !== i + 1) {
      errors.push(`Index mismatch at entry ${i + 1}: expected ${i + 1}, got ${entries[i].index}`);
    }
  }

  // Check for proper time format
  const timeRegex = /^\d{2}:\d{2}:\d{2},\d{3}$/;
  for (const entry of entries) {
    if (!timeRegex.test(entry.startTime)) {
      errors.push(`Invalid start time format: ${entry.startTime}`);
    }
    if (!timeRegex.test(entry.endTime)) {
      errors.push(`Invalid end time format: ${entry.endTime}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Calculate subtitle statistics
 */
export function getSubtitleStats(entries: SubtitleEntry[]): {
  totalEntries: number;
  totalDuration: number;
  averageWordsPerEntry: number;
} {
  const totalEntries = entries.length;
  
  // Calculate total duration
  let totalDuration = 0;
  for (const entry of entries) {
    const [hours, minutes, secondsMs] = entry.endTime.split(":").map((s) => {
      const [num, ms] = s.split(",");
      return parseInt(num, 10) + (ms ? parseInt(ms, 10) / 1000 : 0);
    });
    const endSeconds = hours * 3600 + minutes * 60 + secondsMs;
    totalDuration = Math.max(totalDuration, endSeconds);
  }

  // Calculate average words per entry
  const totalWords = entries.reduce((sum, entry) => {
    return sum + entry.text.split(/\s+/).length;
  }, 0);
  const averageWordsPerEntry = totalWords / totalEntries;

  return {
    totalEntries,
    totalDuration,
    averageWordsPerEntry,
  };
}
