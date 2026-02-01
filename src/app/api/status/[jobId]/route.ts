import { NextRequest, NextResponse } from 'next/server';
import { jobStore } from '@/lib/store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;
    
    const job = jobStore.getJob(jobId);

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Return job status with progress info
    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      message: getStatusMessage(job.status, job.progress),
      error: job.error,
      tracks: job.tracks,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    });

  } catch (error) {
    console.error('[API] Error in /api/status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function getStatusMessage(status: string, progress: number): string {
  switch (status) {
    case 'pending':
      return 'Waiting to start...';
    case 'downloading':
      return 'Downloading audio...';
    case 'converting':
      return 'Converting to MP3...';
    case 'transcribing':
      return 'Transcribing lyrics...';
    case 'analyzing':
      return 'Analyzing audio...';
    case 'generating':
      return 'Generating AI review...';
    case 'complete':
      return 'Complete!';
    case 'error':
      return 'Error occurred';
    default:
      return `Processing (${progress}%)`;
  }
}
