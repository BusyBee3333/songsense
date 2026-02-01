// ===== SHARED TYPES FOR SONGSENSE =====

export interface AnalysisJob {
  id: string;
  status: "pending" | "downloading" | "converting" | "transcribing" | "analyzing" | "generating" | "complete" | "error";
  progress: number; // 0-100
  input: {
    type: "file" | "url";
    url?: string;
    filename?: string;
    isAlbum: boolean;
  };
  tracks: TrackInfo[];
  result?: AlbumReview;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export interface TrackInfo {
  number: number;
  title: string;
  artist: string;
  duration?: number; // seconds
  filePath?: string;
  mp3Path?: string;
}

export interface TrackReview {
  trackNumber: number;
  title: string;
  rating: number; // 1-10
  production: string;
  lyrics: string;
  vibe: string;
  standoutLines: string[];
}

export interface AlbumReview {
  title: string;
  artist: string;
  overallRating: number;
  trackReviews: TrackReview[];
  summary: {
    cohesion: { score: number; text: string };
    production: { score: number; text: string };
    lyrics: { score: number; text: string };
    emotionalImpact: { score: number; text: string };
  };
  standoutTracks: string[];
  skipTracks: string[];
  finalThoughts: string;
  generatedAt: number;
}

export interface ProgressUpdate {
  jobId: string;
  status: AnalysisJob["status"];
  progress: number;
  message: string;
  currentTrack?: string;
}
