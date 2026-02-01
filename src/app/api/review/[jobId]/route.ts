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

    if (job.status === 'error') {
      return NextResponse.json(
        { error: job.error || 'Processing failed' },
        { status: 500 }
      );
    }

    if (job.status !== 'complete') {
      return NextResponse.json(
        {
          message: 'Review not ready yet',
          status: job.status,
          progress: job.progress,
        },
        { status: 202 } // 202 Accepted - still processing
      );
    }

    if (!job.result) {
      return NextResponse.json(
        { error: 'Review data missing' },
        { status: 500 }
      );
    }

    return NextResponse.json(job.result);

  } catch (error) {
    console.error('[API] Error in /api/review:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
