import { createProcessingLog } from "../db";

/**
 * Free AI Service - Uses Google Generative AI (Gemini) which is FREE
 * 60 requests per minute limit for free tier (more than enough for this use case)
 * 
 * Setup: Get free API key from https://ai.google.dev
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

/**
 * Analyze subtitles using Google Gemini (FREE)
 */
export async function analyzeSubtitlesForChapters(
  projectId: number,
  subtitleContent: string,
  targetDuration: number = 180 // 3 minutes in seconds
): Promise<ChapterAnalysis> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "analyze_chapters", "started");

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_GEMINI_API_KEY not set. Get free key from https://ai.google.dev");
    }

    const prompt = `You are a video content expert. Analyze the following subtitles and create semantic chapters.

Requirements:
- Each chapter should be 2-5 minutes long (approximately ${targetDuration} seconds)
- Chapters should represent natural topic transitions, not mechanical time splits
- Provide meaningful titles and descriptions
- Include exact start and end times in seconds

Subtitle content:
${subtitleContent}

Respond ONLY with a valid JSON object (no markdown, no extra text):
{
  "chapters": [
    {
      "title": "Chapter Title",
      "description": "Brief description",
      "startTime": 0,
      "endTime": 180
    }
  ]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${error}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Extract JSON from response (handle markdown code blocks)
    let jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/);
    if (!jsonMatch) {
      jsonMatch = responseText.match(/\{[\s\S]*\}/);
    }

    if (!jsonMatch) {
      throw new Error("Failed to parse Gemini response");
    }

    const jsonStr = jsonMatch[1] || jsonMatch[0];
    const analysis: ChapterAnalysis = JSON.parse(jsonStr);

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

/**
 * Generate content summaries using Google Gemini (FREE)
 */
export async function generateContentSummary(
  projectId: number,
  chapterTitle: string,
  chapterDescription: string,
  videoDuration: number
): Promise<ContentSummary> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "generate_summary", "started");

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_GEMINI_API_KEY not set");
    }

    const prompt = `Create social media content summaries for this video chapter:

Title: ${chapterTitle}
Description: ${chapterDescription}
Duration: ${videoDuration} seconds

Generate content for these platforms:
1. Xiaohongshu (Little Red Book) - Chinese lifestyle platform, focus on visual appeal
2. Douyin (TikTok) - Short-form video platform, catchy and trending
3. WeChat - Professional and informative
4. Twitter/X - Concise and engaging

Also provide:
- 5-7 relevant hashtags
- 5-7 keywords

Respond ONLY with valid JSON (no markdown):
{
  "xiaohongshu": "content",
  "douyin": "content",
  "wechat": "content",
  "twitter": "content",
  "hashtags": ["tag1"],
  "keywords": ["keyword1"]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1500,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${error}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Extract JSON from response
    let jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/);
    if (!jsonMatch) {
      jsonMatch = responseText.match(/\{[\s\S]*\}/);
    }

    if (!jsonMatch) {
      throw new Error("Failed to parse Gemini response");
    }

    const jsonStr = jsonMatch[1] || jsonMatch[0];
    const summary: ContentSummary = JSON.parse(jsonStr);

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

/**
 * Translate subtitles using Google Gemini (FREE)
 * Batch translation to reduce API calls
 */
export async function translateSubtitlesBatch(
  projectId: number,
  subtitles: Array<{ index: number; text: string; startTime: string; endTime: string }>,
  targetLanguage: string = "Arabic"
): Promise<Array<{ index: number; originalText: string; translatedText: string }>> {
  const startTime = Date.now();

  try {
    await createProcessingLog(projectId, "translate_subtitles", "started");

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_GEMINI_API_KEY not set");
    }

    const results: Array<{ index: number; originalText: string; translatedText: string }> = [];

    // Process in batches of 20 to reduce API calls
    const batchSize = 20;
    for (let i = 0; i < subtitles.length; i += batchSize) {
      const batch = subtitles.slice(i, i + batchSize);

      const prompt = `Translate the following subtitles to ${targetLanguage}. Keep the exact format and timing.

Subtitles:
${batch.map(s => `${s.index}\n${s.startTime} --> ${s.endTime}\n${s.text}`).join("\n\n")}

Respond ONLY with valid JSON array (no markdown):
[
  { "index": 1, "originalText": "...", "translatedText": "..." }
]`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.3, // Lower temperature for consistent translations
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 2000,
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Gemini API error: ${error}`);
      }

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

      // Extract JSON from response
      let jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/);
      if (!jsonMatch) {
        jsonMatch = responseText.match(/\[[\s\S]*\]/);
      }

      if (jsonMatch) {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const batchResults = JSON.parse(jsonStr);
        results.push(...batchResults);
      }

      // Add small delay between batches to avoid rate limiting
      if (i + batchSize < subtitles.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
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
