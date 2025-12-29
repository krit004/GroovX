// ...existing code...
export interface Track { bpm: number; /* other fields */ }

export function filterTracksByBPM(tracks: Track[], min: number, max: number): Track[] {
  return tracks.filter((t) => t.bpm >= min && t.bpm <= max);
}
// ...existing code...
