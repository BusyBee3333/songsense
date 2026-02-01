import { execSync } from 'child_process';
import * as fs from 'fs';

export interface TranscriptionResult {
  text: string;
  isInstrumental: boolean;
}

export async function transcribeAudio(mp3Path: string): Promise<TranscriptionResult> {
  console.log(`[Transcribe] Transcribing ${mp3Path} using Whisper API...`);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable not set');
  }

  if (!fs.existsSync(mp3Path)) {
    throw new Error(`Audio file not found: ${mp3Path}`);
  }

  try {
    // Use curl to call Whisper API
    const cmd = `curl -s -X POST https://api.openai.com/v1/audio/transcriptions \
      -H "Authorization: Bearer ${apiKey}" \
      -H "Content-Type: multipart/form-data" \
      -F file="@${mp3Path}" \
      -F model="whisper-1"`;

    const output = execSync(cmd, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
    
    let response;
    try {
      response = JSON.parse(output);
    } catch (parseError) {
      throw new Error(`Failed to parse Whisper API response: ${output.substring(0, 200)}`);
    }
    
    if (response.error) {
      throw new Error(`Whisper API error: ${response.error.message}`);
    }

    const text = response.text?.trim() || '';
    
    // Detect instrumental tracks (empty or very short transcription)
    const isInstrumental = text.length < 20;
    
    if (isInstrumental) {
      console.log(`[Transcribe] Detected instrumental track (text length: ${text.length})`);
      return {
        text: '',
        isInstrumental: true,
      };
    }

    console.log(`[Transcribe] Successfully transcribed ${text.length} characters`);
    return {
      text,
      isInstrumental: false,
    };

  } catch (error) {
    console.error(`[Transcribe] Error:`, error);
    
    // If transcription fails, assume instrumental
    console.log(`[Transcribe] Transcription failed, treating as instrumental`);
    return {
      text: '',
      isInstrumental: true,
    };
  }
}
