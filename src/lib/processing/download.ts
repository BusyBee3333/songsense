import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface DownloadResult {
  filePath: string;
  filename: string;
  isAlbum: boolean;
}

export async function downloadAudio(input: string, jobId: string): Promise<DownloadResult> {
  const outputDir = `/tmp/songsense/${jobId}`;
  
  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    // Check if it's a local file path
    if (fs.existsSync(input)) {
      console.log(`[Download] Using local file: ${input}`);
      const filename = path.basename(input);
      const destPath = path.join(outputDir, filename);
      fs.copyFileSync(input, destPath);
      return {
        filePath: destPath,
        filename,
        isAlbum: false, // We'll detect this later
      };
    }

    // Check if it's a URL
    const url = input.trim();
    
    // YouTube, SoundCloud - use yt-dlp
    if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('soundcloud.com')) {
      console.log(`[Download] Downloading from ${url} using yt-dlp...`);
      
      const outputTemplate = path.join(outputDir, '%(title)s.%(ext)s');
      const cmd = `yt-dlp -x --audio-format mp3 -o "${outputTemplate}" "${url}"`;
      
      try {
        execSync(cmd, { stdio: 'inherit' });
      } catch (error) {
        throw new Error(`yt-dlp failed: ${error}`);
      }

      // Find the downloaded file
      const files = fs.readdirSync(outputDir).filter(f => f.endsWith('.mp3'));
      if (files.length === 0) {
        throw new Error('No MP3 file found after download');
      }

      return {
        filePath: path.join(outputDir, files[0]),
        filename: files[0],
        isAlbum: false,
      };
    }

    // Direct file URLs (Dropbox, etc) - use curl
    if (url.startsWith('http://') || url.startsWith('https://')) {
      console.log(`[Download] Downloading from ${url} using curl...`);
      
      // Extract filename from URL or use default
      const urlPath = new URL(url).pathname;
      const filename = path.basename(urlPath) || 'audio_file';
      const destPath = path.join(outputDir, filename);

      const cmd = `curl -L -o "${destPath}" "${url}"`;
      
      try {
        execSync(cmd, { stdio: 'inherit' });
      } catch (error) {
        throw new Error(`curl failed: ${error}`);
      }

      if (!fs.existsSync(destPath)) {
        throw new Error('File download failed');
      }

      return {
        filePath: destPath,
        filename,
        isAlbum: false,
      };
    }

    throw new Error('Invalid input: must be a file path or valid URL');

  } catch (error) {
    console.error(`[Download] Error:`, error);
    throw error;
  }
}
