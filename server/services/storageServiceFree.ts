/**
 * Free Storage Service - Uses Supabase Storage (FREE tier)
 * 
 * Free tier includes:
 * - 1 GB storage
 * - Unlimited bandwidth (for downloads)
 * - Simple API
 * 
 * Setup: Create free account at https://supabase.com
 * Get credentials from project settings
 */

import { createClient } from "@supabase/supabase-js";

let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabaseClient() {
  if (!supabaseClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error(
        "Supabase credentials not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY"
      );
    }

    supabaseClient = createClient(url, key);
  }

  return supabaseClient;
}

/**
 * Upload file to Supabase Storage (FREE)
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: Buffer | Uint8Array | string,
  contentType: string
): Promise<{ url: string; path: string }> {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client.storage
      .from(bucket)
      .upload(path, file, {
        contentType,
        upsert: true,
      });

    if (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: publicData } = client.storage.from(bucket).getPublicUrl(path);

    return {
      url: publicData.publicUrl,
      path: data.path,
    };
  } catch (error) {
    throw error;
  }
}

/**
 * Download file from Supabase Storage
 */
export async function downloadFile(bucket: string, path: string): Promise<Buffer> {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client.storage.from(bucket).download(path);

    if (error) {
      throw new Error(`Download failed: ${error.message}`);
    }

    return Buffer.from(await data.arrayBuffer());
  } catch (error) {
    throw error;
  }
}

/**
 * Delete file from Supabase Storage
 */
export async function deleteFile(bucket: string, path: string): Promise<void> {
  try {
    const client = getSupabaseClient();

    const { error } = await client.storage.from(bucket).remove([path]);

    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * List files in bucket
 */
export async function listFiles(
  bucket: string,
  path: string = ""
): Promise<Array<{ name: string; id: string; updated_at: string; metadata: any }>> {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client.storage.from(bucket).list(path);

    if (error) {
      throw new Error(`List failed: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Get signed URL for temporary access (useful for private files)
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn: number = 3600 // 1 hour
): Promise<string> {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      throw new Error(`Signed URL failed: ${error.message}`);
    }

    return data.signedUrl;
  } catch (error) {
    throw error;
  }
}
