import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface AnalysisResult {
  spectrograms: {
    spectrogram?: string;
    mel?: string;
    chroma?: string;
    loudness?: string;
    tempogram?: string;
  };
  metadata: {
    duration?: number;
    sampleRate?: number;
    channels?: number;
  };
}

export async function analyzeAudio(mp3Path: string, jobId: string): Promise<AnalysisResult> {
  console.log(`[Analyze] Analyzing ${mp3Path} using songsee...`);

  const analysisDir = `/tmp/songsense/${jobId}/analysis`;
  
  // Create analysis directory
  if (!fs.existsSync(analysisDir)) {
    fs.mkdirSync(analysisDir, { recursive: true });
  }

  const songseePath = '/opt/homebrew/bin/songsee';
  
  if (!fs.existsSync(songseePath)) {
    console.warn('[Analyze] songsee not found at /opt/homebrew/bin/songsee');
    return {
      spectrograms: {},
      metadata: {},
    };
  }

  const result: AnalysisResult = {
    spectrograms: {},
    metadata: {},
  };

  try {
    const basename = path.basename(mp3Path, path.extname(mp3Path));

    // Generate spectrogram
    try {
      const spectrogramPath = path.join(analysisDir, `${basename}_spectrogram.png`);
      execSync(`${songseePath} spectrogram "${mp3Path}" -o "${spectrogramPath}"`, { stdio: 'inherit' });
      if (fs.existsSync(spectrogramPath)) {
        result.spectrograms.spectrogram = spectrogramPath;
      }
    } catch (e) {
      console.warn('[Analyze] Spectrogram generation failed:', e);
    }

    // Generate mel spectrogram
    try {
      const melPath = path.join(analysisDir, `${basename}_mel.png`);
      execSync(`${songseePath} mel "${mp3Path}" -o "${melPath}"`, { stdio: 'inherit' });
      if (fs.existsSync(melPath)) {
        result.spectrograms.mel = melPath;
      }
    } catch (e) {
      console.warn('[Analyze] Mel spectrogram generation failed:', e);
    }

    // Generate chroma
    try {
      const chromaPath = path.join(analysisDir, `${basename}_chroma.png`);
      execSync(`${songseePath} chroma "${mp3Path}" -o "${chromaPath}"`, { stdio: 'inherit' });
      if (fs.existsSync(chromaPath)) {
        result.spectrograms.chroma = chromaPath;
      }
    } catch (e) {
      console.warn('[Analyze] Chroma generation failed:', e);
    }

    // Generate loudness
    try {
      const loudnessPath = path.join(analysisDir, `${basename}_loudness.png`);
      execSync(`${songseePath} loudness "${mp3Path}" -o "${loudnessPath}"`, { stdio: 'inherit' });
      if (fs.existsSync(loudnessPath)) {
        result.spectrograms.loudness = loudnessPath;
      }
    } catch (e) {
      console.warn('[Analyze] Loudness generation failed:', e);
    }

    // Generate tempogram
    try {
      const tempogramPath = path.join(analysisDir, `${basename}_tempogram.png`);
      execSync(`${songseePath} tempogram "${mp3Path}" -o "${tempogramPath}"`, { stdio: 'inherit' });
      if (fs.existsSync(tempogramPath)) {
        result.spectrograms.tempogram = tempogramPath;
      }
    } catch (e) {
      console.warn('[Analyze] Tempogram generation failed:', e);
    }

    // Extract metadata using ffprobe
    try {
      const metadataJson = execSync(`ffprobe -v quiet -print_format json -show_format -show_streams "${mp3Path}"`, {
        encoding: 'utf-8',
      });
      
      let metadata;
      try {
        metadata = JSON.parse(metadataJson);
      } catch (parseError) {
        console.warn('[Analyze] Failed to parse ffprobe output:', parseError);
        throw parseError;
      }
      
      if (metadata.format) {
        result.metadata.duration = parseFloat(metadata.format.duration);
      }
      
      if (metadata.streams && metadata.streams[0]) {
        result.metadata.sampleRate = metadata.streams[0].sample_rate;
        result.metadata.channels = metadata.streams[0].channels;
      }
    } catch (e) {
      console.warn('[Analyze] Metadata extraction failed:', e);
    }

    console.log(`[Analyze] Generated ${Object.keys(result.spectrograms).length} spectrograms`);
    return result;

  } catch (error) {
    console.error(`[Analyze] Error:`, error);
    throw error;
  }
}
