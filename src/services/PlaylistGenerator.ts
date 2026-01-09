/**
 * GroovX Playlist Generator
 * 
 * Generates BPM-matched playlists for workouts using Spotify's ML-powered
 * recommendations and audio features API.
 */

import { SpotifyService } from './SpotifyService';
import { WorkoutPreset, WorkoutPhase, TrackTempo } from '@/types/workout';
import { WorkoutEngine } from './WorkoutEngine';

export interface PlaylistTrack {
    id: string;
    uri: string;
    name: string;
    artist: string;
    albumArt?: string;
    durationMs: number;
    bpm: number;
    energy: number;
    phaseId: string;      // Which workout phase this track belongs to
    phaseColor: string;   // Color from the phase for UI
    order: number;        // Position in playlist
}

export interface GeneratedPlaylist {
    workoutId: string;
    workoutName: string;
    totalDurationMs: number;
    tracks: PlaylistTrack[];
    createdAt: Date;
}

// Track cache to avoid refetching audio features
const trackBPMCache = new Map<string, number>();

export const PlaylistGenerator = {
    /**
     * Generate a complete playlist for a workout preset
     * Fetches tracks matched to each phase's BPM range
     */
    generateForWorkout: async (
        preset: WorkoutPreset,
        tracksPerPhase: number = 3
    ): Promise<GeneratedPlaylist> => {
        const allTracks: PlaylistTrack[] = [];
        let orderIndex = 0;

        console.log(`🎵 Generating playlist for "${preset.name}"...`);

        for (const phase of preset.phases) {
            try {
                // Get recommendations for this phase
                const recommendations = await SpotifyService.getRecommendations({
                    seed_genres: ['dance', 'pop', 'electronic'],
                    min_tempo: phase.targetBPM.min,
                    max_tempo: phase.targetBPM.max,
                    target_tempo: Math.round((phase.targetBPM.min + phase.targetBPM.max) / 2),
                    target_energy: phase.targetEnergy,
                    min_energy: Math.max(0, phase.targetEnergy - 0.2),
                });

                // Get actual BPM values for tracks
                const trackIds = recommendations.tracks.slice(0, tracksPerPhase + 2).map(t => t.id);
                const audioFeatures = await SpotifyService.getSeveralAudioFeatures(trackIds);

                // Process and add tracks
                const phaseTracks: PlaylistTrack[] = [];

                for (let i = 0; i < Math.min(tracksPerPhase, recommendations.tracks.length); i++) {
                    const track = recommendations.tracks[i];
                    const features = audioFeatures.audio_features?.find(f => f?.id === track.id);

                    const bpm = features?.tempo ||
                        Math.round((phase.targetBPM.min + phase.targetBPM.max) / 2);

                    // Cache the BPM
                    trackBPMCache.set(track.id, bpm);

                    phaseTracks.push({
                        id: track.id,
                        uri: track.uri,
                        name: track.name,
                        artist: track.artists[0]?.name || 'Unknown',
                        albumArt: (track as SpotifyApi.TrackObjectFull).album?.images[0]?.url,
                        durationMs: track.duration_ms,
                        bpm: Math.round(bpm),
                        energy: features?.energy || phase.targetEnergy,
                        phaseId: phase.id,
                        phaseColor: phase.color || '#8B5CF6',
                        order: orderIndex++,
                    });
                }

                // Sort phase tracks by BPM for smooth progression
                phaseTracks.sort((a, b) => a.bpm - b.bpm);
                allTracks.push(...phaseTracks);

                console.log(`  ✓ ${phase.name}: ${phaseTracks.length} tracks (${phase.targetBPM.min}-${phase.targetBPM.max} BPM)`);

            } catch (e) {
                console.log(`  ✗ Error getting tracks for ${phase.name}:`, e);
            }
        }

        const totalDurationMs = allTracks.reduce((sum, t) => sum + t.durationMs, 0);

        console.log(`🎵 Playlist generated: ${allTracks.length} tracks, ${Math.round(totalDurationMs / 60000)} min`);

        return {
            workoutId: preset.id,
            workoutName: preset.name,
            totalDurationMs,
            tracks: allTracks,
            createdAt: new Date(),
        };
    },

    /**
     * Get BPM for a single track (cached)
     */
    getTrackBPM: async (trackId: string): Promise<number> => {
        // Check cache first
        if (trackBPMCache.has(trackId)) {
            return trackBPMCache.get(trackId)!;
        }

        try {
            const features = await SpotifyService.getAudioFeatures(trackId);
            const bpm = Math.round(features.tempo);
            trackBPMCache.set(trackId, bpm);
            return bpm;
        } catch (e) {
            console.log('Error getting track BPM:', e);
            return 0;
        }
    },

    /**
     * Get BPM for multiple tracks at once
     */
    getTracksBPM: async (trackIds: string[]): Promise<Map<string, number>> => {
        const result = new Map<string, number>();
        const uncachedIds: string[] = [];

        // Check cache
        for (const id of trackIds) {
            if (trackBPMCache.has(id)) {
                result.set(id, trackBPMCache.get(id)!);
            } else {
                uncachedIds.push(id);
            }
        }

        // Fetch uncached
        if (uncachedIds.length > 0) {
            try {
                const features = await SpotifyService.getSeveralAudioFeatures(uncachedIds);
                for (const f of features.audio_features || []) {
                    if (f) {
                        const bpm = Math.round(f.tempo);
                        trackBPMCache.set(f.id, bpm);
                        result.set(f.id, bpm);
                    }
                }
            } catch (e) {
                console.log('Error fetching audio features:', e);
            }
        }

        return result;
    },

    /**
     * Get color for a BPM value
     */
    getBPMColor: (bpm: number): string => {
        return WorkoutEngine.getBPMColor(bpm);
    },

    /**
     * Get intensity label for BPM
     */
    getBPMIntensityLabel: (bpm: number): string => {
        return WorkoutEngine.getBPMIntensityLabel(bpm);
    },

    /**
     * Check if a track's BPM matches a phase
     */
    isTrackInPhaseRange: (trackBPM: number, phase: WorkoutPhase): boolean => {
        const tolerance = 10; // Allow some flexibility
        return trackBPM >= phase.targetBPM.min - tolerance &&
            trackBPM <= phase.targetBPM.max + tolerance;
    },

    /**
     * Sort tracks by BPM for workout progression
     * Groups by phase, then sorts within each phase
     */
    sortByProgression: (
        tracks: PlaylistTrack[],
        phases: WorkoutPhase[]
    ): PlaylistTrack[] => {
        const result: PlaylistTrack[] = [];

        for (const phase of phases) {
            const phaseTracks = tracks.filter(t => t.phaseId === phase.id);
            // Sort by BPM within phase (ascending for warmup, peak in middle)
            phaseTracks.sort((a, b) => a.bpm - b.bpm);
            result.push(...phaseTracks);
        }

        // Re-assign order indices
        result.forEach((track, index) => {
            track.order = index;
        });

        return result;
    },

    /**
     * Create a queue of track URIs for Spotify playback
     */
    getPlaybackQueue: (playlist: GeneratedPlaylist): string[] => {
        return playlist.tracks.map(t => t.uri);
    },

    /**
     * Clear the BPM cache
     */
    clearCache: (): void => {
        trackBPMCache.clear();
    },

    /**
     * Format duration for display
     */
    formatDuration: (ms: number): string => {
        const mins = Math.floor(ms / 60000);
        const secs = Math.floor((ms % 60000) / 1000);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
};
