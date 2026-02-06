import { Anthropic } from "@anthropic-ai/sdk";
import { createProcessingLog } from "../db";

/**
 * AI Service - Handles semantic chapter analysis and content generation
 * Uses Claude AI for intelligent video analysis
 */

export interface ChapterAnalysis {
  chapters: Array<{
    title: string;
    description: string;
    startTime: number;
    endTime: number;
  }>;
}

export interface ContentSummary {
  xiaohongshu: string;
  douyin: string;
  wechat: string;
  twitter: string;
  hashtags: string[];
  keywords: string[];
}

export async function analyzeSubtitlesForChapters(
  projectId: number,
  subtitleContent: string,
  targetDuration: number = 180 // 3 minutes in seconds
): Promise<ChapterAnalysis> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "analyze_chapters", "started");

    const client = new Anthropic();

    const prompt = `You are a video content expert. Analyze the following subtitles and create semantic chapters.

Requirements:
- Each chapter should be 2-5 minutes long (approximately ${targetDuration} seconds)
- Chapters should represent natural topic transitions, not mechanical time splits
- Provide meaningful titles and descriptions
- Include exact start and end times in seconds

Subtitle content:
${subtitleContent}

Respond with a JSON object containing an array of chapters with this structure:
{
  "chapters": [
    {
      "title": "Chapter Title",
      "description": "Brief description of the chapter content",
      "startTime": 0,
      "endTime": 180
    }
  ]
}`;

    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText = response.content[0].type === "text" ? response.content[0].text : "";
    
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }

    const analysis: ChapterAnalysis = JSON.parse(jsonMatch[0]);

    const duration = Date.now() - startTime;
    await createProcessingLog(projectId, "analyze_chapters", "completed", undefined, duration);

    return analysis;
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    await createProcessingLog(projectId, "analyze_chapters", "failed", errorMessage, duration);
    throw error;
  }
}

export async function generateContentSummary(
  projectId: number,
  chapterTitle: string,
  chapterDescription: string,
  videoDuration: number
): Promise<ContentSummary> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "generate_summary", "started");

    const client = new Anthropic();

    const prompt = `Create social media content summaries for this video chapter:

Title: ${chapterTitle}
Description: ${chapterDescription}
Duration: ${videoDuration} seconds

Generate content for these platforms:
1. Xiaohongshu (Little Red Book) - Chinese lifestyle platform, focus on visual appeal and lifestyle
2. Douyin (TikTok) - Short-form video platform, catchy and trending
3. WeChat - Professional and informative
4. Twitter/X - Concise and engaging

Also provide:
- 5-7 relevant hashtags
- 5-7 keywords

Respond with a JSON object:
{
  "xiaohongshu": "content for xiaohongshu",
  "douyin": "content for douyin",
  "wechat": "content for wechat",
  "twitter": "content for twitter",
  "hashtags": ["tag1", "tag2"],
  "keywords": ["keyword1", "keyword2"]
}`;

    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText = response.content[0].type === "text" ? response.content[0].text : "";
    
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }

    const summary: ContentSummary = JSON.parse(jsonMatch[0]);

    const duration = Date.now() - startTime;
    await createProcessingLog(projectId, "generate_summary", "completed", undefined, duration);

    return summary;
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    await createProcessingLog(projectId, "generate_summary", "failed", errorMessage, duration);
    throw error;
  }
}

export async function translateSubtitlesBatch(
  projectId: number,
  subtitles: Array<{ index: number; text: string; startTime: string; endTime: string }>,
  targetLanguage: string = "Arabic"
): Promise<Array<{ index: number; originalText: string; translatedText: string }>> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "translate_subtitles", "started");

    const client = new Anthropic();

    // Process subtitles in batches to reduce API calls
    const batchSize = 20;
    const results: Array<{ index: number; originalText: string; translatedText: string }> = [];

    for (let i = 0; i < subtitles.length; i += batchSize) {
      const batch = subtitles.slice(i, i + batchSize);
      
      const prompt = `Translate the following subtitles to ${targetLanguage}. Maintain the exact format and timing information.

Subtitles:
${batch.map(s => `${s.index}\n${s.startTime} --> ${s.endTime}\n${s.text}`).join("\n\n")}

Respond with a JSON array of translations:
[
  { "index": 1, "originalText": "...", "translatedText": "..." }
]`;

      const response = await client.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 2000,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      const responseText = response.content[0].type === "text" ? response.content[0].text : "";
      
      // Extract JSON from response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const batchResults = JSON.parse(jsonMatch[0]);
        results.push(...batchResults);
      }
    }

    const duration = Date.now() - startTime;
    await createProcessingLog(projectId, "translate_subtitles", "completed", undefined, duration);

    return results;
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    await createProcessingLog(projectId, "translate_subtitles", "failed", errorMessage, duration);
    throw error;
  }
}
