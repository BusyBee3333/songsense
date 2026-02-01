import { NextRequest, NextResponse } from 'next/server';
import { jobStore } from '@/lib/store';
import { AnalysisJob } from '@/lib/types';
import { runPipeline } from '@/lib/processing/pipeline';
import { randomBytes } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    let input: string;
    let inputType: 'file' | 'url';
    let filename: string | undefined;

    if (contentType.includes('application/json')) {
      // JSON body with URL
      const body = await req.json();
      
      if (!body.url) {
        return NextResponse.json(
          { error: 'Missing url in request body' },
          { status: 400 }
        );
      }

      input = body.url;
      inputType = 'url';

    } else if (contentType.includes('multipart/form-data')) {
      // File upload
      const formData = await req.formData();
      const file = formData.get('file') as File;

      if (!file) {
        return NextResponse.json(
          { error: 'Missing file in form data' },
          { status: 400 }
        );
      }

      // Save uploaded file
      const uploadDir = '/tmp/songsense/uploads';
      const fs = await import('fs');
      
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const uploadPath = `${uploadDir}/${Date.now()}_${file.name}`;
      fs.writeFileSync(uploadPath, buffer);

      input = uploadPath;
      inputType = 'file';
      filename = file.name;

    } else {
      return NextResponse.json(
        { error: 'Content-Type must be application/json or multipart/form-data' },
        { status: 400 }
      );
    }

    // Create job
    const jobId = randomBytes(16).toString('hex');
    const now = Date.now();

    const job: AnalysisJob = {
      id: jobId,
      status: 'pending',
      progress: 0,
      input: {
        type: inputType,
        url: inputType === 'url' ? input : undefined,
        filename: filename,
        isAlbum: false,
      },
      tracks: [],
      createdAt: now,
      updatedAt: now,
    };

    jobStore.createJob(jobId, job);

    // Start pipeline in background (don't await)
    runPipeline(jobId, input).catch((error) => {
      console.error(`[API] Pipeline error for job ${jobId}:`, error);
    });

    return NextResponse.json({
      jobId,
      status: job.status,
      progress: job.progress,
    });

  } catch (error) {
    console.error('[API] Error in /api/analyze:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
