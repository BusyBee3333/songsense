import { AlbumReview, TrackReview, TrackInfo } from '@/lib/types';
import * as fs from 'fs';

interface TrackData {
  track: TrackInfo;
  lyrics: string;
  isInstrumental: boolean;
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

export async function generateReview(
  albumTitle: string,
  artistName: string,
  tracksData: TrackData[]
): Promise<AlbumReview> {
  console.log(`[Review] Generating AI review for "${albumTitle}" by ${artistName}...`);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable not set');
  }

  try {
    // Build the content array with text and images
    const content: any[] = [];

    // Add intro text
    content.push({
      type: 'text',
      text: `You are a music critic reviewing "${albumTitle}" by ${artistName}. 

The album has ${tracksData.length} track(s). For each track, you will receive:
1. Lyrics (if available)
2. Audio analysis spectrograms (visual representations of frequency, melody, dynamics, etc.)
3. Technical metadata

Your task is to provide a detailed, insightful review covering:
- Production quality and sonic characteristics
- Lyrical themes and quality (if applicable)
- Emotional impact and vibe
- Overall rating (1-10 scale)
- Standout lyrical lines (if applicable)

Be specific, reference the visual analysis when discussing production, and maintain a critical but fair tone.`,
    });

    // Add each track's data
    for (const trackData of tracksData) {
      const { track, lyrics, isInstrumental, spectrograms, metadata } = trackData;

      content.push({
        type: 'text',
        text: `\n\n--- TRACK ${track.number}: ${track.title} ---\nArtist: ${track.artist}\nDuration: ${metadata.duration ? Math.round(metadata.duration) + 's' : 'unknown'}`,
      });

      if (isInstrumental) {
        content.push({
          type: 'text',
          text: 'This track is INSTRUMENTAL (no lyrics).',
        });
      } else if (lyrics) {
        content.push({
          type: 'text',
          text: `Lyrics:\n${lyrics}`,
        });
      }

      // Add spectrograms as images
      for (const [name, imagePath] of Object.entries(spectrograms)) {
        if (imagePath && fs.existsSync(imagePath)) {
          try {
            const imageData = fs.readFileSync(imagePath);
            const base64 = imageData.toString('base64');
            content.push({
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/png',
                data: base64,
              },
            });
            content.push({
              type: 'text',
              text: `^ ${name} visualization`,
            });
          } catch (e) {
            console.warn(`[Review] Failed to read image ${imagePath}:`, e);
          }
        }
      }
    }

    // Add final prompt for structured output
    content.push({
      type: 'text',
      text: `\n\nNow provide your review in JSON format with this exact structure:
{
  "trackReviews": [
    {
      "trackNumber": 1,
      "title": "track title",
      "rating": 7.5,
      "production": "detailed production analysis referencing spectrograms",
      "lyrics": "lyrical analysis (or 'Instrumental track' if no lyrics)",
      "vibe": "emotional tone and vibe",
      "standoutLines": ["line 1", "line 2"] // empty array if instrumental
    }
  ],
  "summary": {
    "cohesion": { "score": 8, "text": "analysis of album cohesion" },
    "production": { "score": 7, "text": "overall production quality" },
    "lyrics": { "score": 6, "text": "overall lyrical quality" },
    "emotionalImpact": { "score": 9, "text": "emotional resonance" }
  },
  "standoutTracks": ["track title 1", "track title 2"],
  "skipTracks": ["track title 3"],
  "finalThoughts": "concluding paragraph about the album"
}

Return ONLY valid JSON, no markdown code blocks.`,
    });

    // Call Claude API
    const requestBody = JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content,
        },
      ],
    });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: requestBody,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Claude API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const text = data.content[0].text;

    // Parse JSON response
    let reviewData;
    try {
      reviewData = JSON.parse(text);
    } catch (parseError) {
      console.error('[Review] Failed to parse Claude response as JSON:', text.substring(0, 500));
      throw new Error(`Failed to parse review JSON: ${parseError}`);
    }

    // Calculate overall rating
    const avgRating =
      reviewData.trackReviews.reduce((sum: number, t: TrackReview) => sum + t.rating, 0) /
      reviewData.trackReviews.length;

    const albumReview: AlbumReview = {
      title: albumTitle,
      artist: artistName,
      overallRating: Math.round(avgRating * 10) / 10,
      trackReviews: reviewData.trackReviews,
      summary: reviewData.summary,
      standoutTracks: reviewData.standoutTracks || [],
      skipTracks: reviewData.skipTracks || [],
      finalThoughts: reviewData.finalThoughts,
      generatedAt: Date.now(),
    };

    console.log(`[Review] Generated review with overall rating: ${albumReview.overallRating}/10`);
    return albumReview;

  } catch (error) {
    console.error(`[Review] Error generating review:`, error);
    throw error;
  }
}
