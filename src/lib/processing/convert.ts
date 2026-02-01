import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export async function convertToMp3(inputPath: string): Promise<string> {
  console.log(`[Convert] Converting ${inputPath} to MP3...`);

  const ext = path.extname(inputPath).toLowerCase();
  
  // Already MP3? Return as-is
  if (ext === '.mp3') {
    console.log(`[Convert] File is already MP3, skipping conversion`);
    return inputPath;
  }

  const dir = path.dirname(inputPath);
  const basename = path.basename(inputPath, ext);
  const outputPath = path.join(dir, `${basename}.mp3`);

  try {
    // Convert to 192kbps MP3
    const cmd = `ffmpeg -i "${inputPath}" -b:a 192k -y "${outputPath}"`;
    execSync(cmd, { stdio: 'inherit' });

    // Verify output exists
    if (!fs.existsSync(outputPath)) {
      throw new Error('MP3 conversion failed - output file not created');
    }

    // Delete original to save space
    console.log(`[Convert] Deleting original file: ${inputPath}`);
    fs.unlinkSync(inputPath);

    console.log(`[Convert] Successfully converted to ${outputPath}`);
    return outputPath;

  } catch (error) {
    console.error(`[Convert] Error converting file:`, error);
    throw new Error(`Failed to convert audio to MP3: ${error}`);
  }
}

export async function convertMultiple(inputPaths: string[]): Promise<string[]> {
  const results: string[] = [];
  
  for (const inputPath of inputPaths) {
    try {
      const mp3Path = await convertToMp3(inputPath);
      results.push(mp3Path);
    } catch (error) {
      console.error(`[Convert] Failed to convert ${inputPath}:`, error);
      throw error;
    }
  }

  return results;
}
