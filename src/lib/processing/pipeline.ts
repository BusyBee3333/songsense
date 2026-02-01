import { jobStore } from '@/lib/store';
import { TrackInfo } from '@/lib/types';
import { downloadAudio } from './download';
import { convertToMp3 } from './convert';
import { transcribeAudio } from './transcribe';
import { analyzeAudio } from './analyze';
import { generateReview } from './review';
import * as path from 'path';

export async function runPipeline(jobId: string, input: string): Promise<void> {
  console.log(`[Pipeline] Starting pipeline for job ${jobId}`);

  try {
    // Step 1: Download
    jobStore.updateJob(jobId, {
      status: 'downloading',
      progress: 10,
    });

    const downloadResult = await downloadAudio(input, jobId);
    console.log(`[Pipeline] Downloaded: ${downloadResult.filename}`);

    // Detect if album or single (for now, treat everything as single track)
    // In production, you'd detect multiple files or use metadata
    const isAlbum = downloadResult.isAlbum;

    const tracks: TrackInfo[] = [
      {
        number: 1,
        title: path.basename(downloadResult.filename, path.extname(downloadResult.filename)),
        artist: 'Unknown Artist',
        filePath: downloadResult.filePath,
      },
    ];

    jobStore.updateJob(jobId, {
      tracks,
    });

    // Step 2: Convert to MP3
    jobStore.updateJob(jobId, {
      status: 'converting',
      progress: 25,
    });

    const mp3Path = await convertToMp3(downloadResult.filePath);
    tracks[0].mp3Path = mp3Path;
    console.log(`[Pipeline] Converted to MP3: ${mp3Path}`);

    // Step 3: Transcribe
    jobStore.updateJob(jobId, {
      status: 'transcribing',
      progress: 40,
    });

    const transcription = await transcribeAudio(mp3Path);
    console.log(`[Pipeline] Transcribed: ${transcription.text.length} chars (instrumental: ${transcription.isInstrumental})`);

    // Step 4: Analyze
    jobStore.updateJob(jobId, {
      status: 'analyzing',
      progress: 60,
    });

    const analysis = await analyzeAudio(mp3Path, jobId);
    console.log(`[Pipeline] Analysis complete: ${Object.keys(analysis.spectrograms).length} spectrograms`);

    // Step 5: Generate Review
    jobStore.updateJob(jobId, {
      status: 'generating',
      progress: 80,
    });

    const trackData = [
      {
        track: tracks[0],
        lyrics: transcription.text,
        isInstrumental: transcription.isInstrumental,
        spectrograms: analysis.spectrograms,
        metadata: analysis.metadata,
      },
    ];

    const review = await generateReview(
      tracks[0].title,
      tracks[0].artist,
      trackData
    );

    console.log(`[Pipeline] Review generated: ${review.overallRating}/10`);

    // Step 6: Complete
    jobStore.updateJob(jobId, {
      status: 'complete',
      progress: 100,
      result: review,
    });

    console.log(`[Pipeline] Pipeline complete for job ${jobId}`);

  } catch (error) {
    console.error(`[Pipeline] Error in pipeline for job ${jobId}:`, error);
    
    jobStore.updateJob(jobId, {
      status: 'error',
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function runPipelineForAlbum(
  jobId: string,
  input: string,
  trackFiles: string[]
): Promise<void> {
  console.log(`[Pipeline] Starting album pipeline for job ${jobId} with ${trackFiles.length} tracks`);

  try {
    const tracks: TrackInfo[] = trackFiles.map((filePath, index) => ({
      number: index + 1,
      title: path.basename(filePath, path.extname(filePath)),
      artist: 'Unknown Artist',
      filePath,
    }));

    jobStore.updateJob(jobId, {
      status: 'converting',
      progress: 10,
      tracks,
    });

    const tracksData = [];

    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i];
      const progressBase = 10 + (i / tracks.length) * 80;

      console.log(`[Pipeline] Processing track ${i + 1}/${tracks.length}: ${track.title}`);

      // Convert
      const mp3Path = await convertToMp3(track.filePath!);
      track.mp3Path = mp3Path;
      jobStore.updateJob(jobId, { progress: progressBase + 10 });

      // Transcribe
      jobStore.updateJob(jobId, { status: 'transcribing' });
      const transcription = await transcribeAudio(mp3Path);
      jobStore.updateJob(jobId, { progress: progressBase + 20 });

      // Analyze
      jobStore.updateJob(jobId, { status: 'analyzing' });
      const analysis = await analyzeAudio(mp3Path, jobId);
      jobStore.updateJob(jobId, { progress: progressBase + 30 });

      tracksData.push({
        track,
        lyrics: transcription.text,
        isInstrumental: transcription.isInstrumental,
        spectrograms: analysis.spectrograms,
        metadata: analysis.metadata,
      });
    }

    // Generate review
    jobStore.updateJob(jobId, {
      status: 'generating',
      progress: 90,
    });

    const albumTitle = 'Album'; // TODO: extract from metadata
    const artistName = 'Unknown Artist';

    const review = await generateReview(albumTitle, artistName, tracksData);

    jobStore.updateJob(jobId, {
      status: 'complete',
      progress: 100,
      result: review,
    });

    console.log(`[Pipeline] Album pipeline complete for job ${jobId}`);

  } catch (error) {
    console.error(`[Pipeline] Error in album pipeline for job ${jobId}:`, error);
    
    jobStore.updateJob(jobId, {
      status: 'error',
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
