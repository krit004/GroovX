import { SpotifyService } from './SpotifyService';
import { WorkoutPreset, WorkoutPhase } from '@/types/workout';
import { WorkoutEngine } from './WorkoutEngine';
import { GetSongBPMService } from './GetSongBPMService';

export interface LibraryTrack {
    id: string;
    uri: string;
    name: string;
    artist: string;
    albumArt: string | null;
    durationMs: number;
    bpm: number;
    energy: number;
}

export interface WorkoutPlaylist {
    workoutId: string;
    workoutName: string;
    tracks: LibraryTrack[];
    totalDurationMs: number;
}

// Cache for BPM data
const bpmCache = new Map<string, { bpm: number; energy: number }>();

export const UserLibraryPlaylist = {
    /**
     * Fetch BPM for tracks using GetSongBPM API
     * (Spotify's audio-features is restricted for development mode apps)
     */
    getTrackBPMs: async (
        tracks: Array<{ id: string; name: string; artist: string }>
    ): Promise<Map<string, { bpm: number; energy: number }>> => {
        const result = new Map<string, { bpm: number; energy: number }>();

        // Check cache first
        const uncachedTracks: Array<{ id: string; name: string; artist: string }> = [];
        for (const track of tracks) {
            if (bpmCache.has(track.id)) {
                result.set(track.id, bpmCache.get(track.id)!);
            } else {
                uncachedTracks.push(track);
            }
        }

        if (uncachedTracks.length === 0) {
            return result;
        }

        console.log(`🎵 Looking up BPM for ${uncachedTracks.length} tracks via GetSongBPM...`);

        // Use GetSongBPM API for BPM lookup
        const bpmResults = await GetSongBPMService.lookupBPMBatch(uncachedTracks);

        for (const [trackId, bpmResult] of bpmResults) {
            if (bpmResult.found && bpmResult.bpm) {
                const data = { bpm: bpmResult.bpm, energy: 0.7 }; // Default energy since we can't get it
                bpmCache.set(trackId, data);
                result.set(trackId, data);
            } else {
                // Use genre estimation as fallback
                const estimatedBPM = GetSongBPMService.estimateBPMByGenre('pop');
                const data = { bpm: estimatedBPM, energy: 0.7 };
                bpmCache.set(trackId, data);
                result.set(trackId, data);
            }
        }

        return result;
    },

    /**
     * Get user's library tracks with BPM data
     */
    getUserLibraryWithBPM: async (limit: number = 100): Promise<LibraryTrack[]> => {
        const allTracks: LibraryTrack[] = [];
        const seenIds = new Set<string>();

        console.log('🎵 Fetching user library...');

        try {
            // 1. Get top tracks
            const topTracks = await SpotifyService.getMyTopTracks(50, 'medium_term');
            const topTrackData = topTracks.items.map(t => ({
                id: t.id,
                uri: t.uri,
                name: t.name,
                artist: t.artists[0]?.name || 'Unknown',
                albumArt: t.album?.images[0]?.url || null,
                durationMs: t.duration_ms,
            }));

            // 2. Get saved tracks
            const savedTracks = await SpotifyService.getMySavedTracks(50, 0);
            const savedTrackData = savedTracks.items.map(item => ({
                id: item.track.id,
                uri: item.track.uri,
                name: item.track.name,
                artist: item.track.artists[0]?.name || 'Unknown',
                albumArt: item.track.album?.images[0]?.url || null,
                durationMs: item.track.duration_ms,
            }));

            // 3. Get recently played (for variety)
            const recentTracks = await SpotifyService.getRecentlyPlayed(50);
            const recentTrackData = recentTracks.items.map(item => {
                const track = item.track as any;
                return {
                    id: track.id,
                    uri: track.uri,
                    name: track.name,
                    artist: track.artists[0]?.name || 'Unknown',
                    albumArt: track.album?.images[0]?.url || null,
                    durationMs: track.duration_ms,
                };
            });

            // Combine and dedupe
            const allTrackData = [...topTrackData, ...savedTrackData, ...recentTrackData];
            const uniqueTracks = allTrackData.filter(t => {
                if (seenIds.has(t.id)) return false;
                seenIds.add(t.id);
                return true;
            }).slice(0, limit);

            console.log(`📚 Found ${uniqueTracks.length} unique tracks in library`);

            // 4. Get BPM for all tracks using GetSongBPM API
            const tracksForBPM = uniqueTracks.map(t => ({
                id: t.id,
                name: t.name,
                artist: t.artist,
            }));
            const bpmData = await UserLibraryPlaylist.getTrackBPMs(tracksForBPM);

            // 5. Build final track list with BPM
            for (const track of uniqueTracks) {
                const features = bpmData.get(track.id);
                if (features && features.bpm > 0) {
                    allTracks.push({
                        ...track,
                        bpm: features.bpm,
                        energy: features.energy,
                    });
                }
            }

            console.log(`🎵 ${allTracks.length} tracks with BPM data ready`);

        } catch (e) {
            console.log('Error fetching user library:', e);
        }

        return allTracks;
    },

    /**
     * Filter tracks by BPM range
     */
    filterByBPM: (tracks: LibraryTrack[], minBPM: number, maxBPM: number): LibraryTrack[] => {
        return tracks.filter(t => t.bpm >= minBPM && t.bpm <= maxBPM);
    },

    /**
     * Get tracks for a specific workout phase
     */
    getTracksForPhase: (
        library: LibraryTrack[],
        phase: WorkoutPhase,
        count: number = 3
    ): LibraryTrack[] => {
        // Filter by BPM range with some tolerance
        const tolerance = 15;
        const matching = library.filter(t =>
            t.bpm >= phase.targetBPM.min - tolerance &&
            t.bpm <= phase.targetBPM.max + tolerance
        );

        // Sort by how close they are to target BPM
        const targetMid = (phase.targetBPM.min + phase.targetBPM.max) / 2;
        matching.sort((a, b) =>
            Math.abs(a.bpm - targetMid) - Math.abs(b.bpm - targetMid)
        );

        // Return top matches, shuffled for variety
        return matching.slice(0, count * 2)
            .sort(() => Math.random() - 0.5)
            .slice(0, count);
    },

    /**
     * Generate a complete workout playlist from user's library
     */
    generateForWorkout: async (
        preset: WorkoutPreset,
        tracksPerPhase: number = 2
    ): Promise<WorkoutPlaylist> => {
        console.log(`🏃 Generating playlist for "${preset.name}" from your library...`);

        // Fetch user's library with BPM data
        const library = await UserLibraryPlaylist.getUserLibraryWithBPM(150);

        if (library.length === 0) {
            console.log('⚠️ No tracks found in library');
            return {
                workoutId: preset.id,
                workoutName: preset.name,
                tracks: [],
                totalDurationMs: 0,
            };
        }

        const playlistTracks: LibraryTrack[] = [];
        const usedTrackIds = new Set<string>();

        // Get tracks for each phase
        for (const phase of preset.phases) {
            const availableTracks = library.filter(t => !usedTrackIds.has(t.id));
            const phaseTracks = UserLibraryPlaylist.getTracksForPhase(
                availableTracks,
                phase,
                tracksPerPhase
            );

            for (const track of phaseTracks) {
                usedTrackIds.add(track.id);
                playlistTracks.push(track);
            }

            console.log(`  ✓ ${phase.name}: ${phaseTracks.length} tracks (${phase.targetBPM.min}-${phase.targetBPM.max} BPM)`);
        }

        const totalDurationMs = playlistTracks.reduce((sum, t) => sum + t.durationMs, 0);

        console.log(`🎵 Playlist ready: ${playlistTracks.length} tracks, ${Math.round(totalDurationMs / 60000)} min`);

        return {
            workoutId: preset.id,
            workoutName: preset.name,
            tracks: playlistTracks,
            totalDurationMs,
        };
    },

    /**
     * Quick method to get tracks by BPM range from library
     */
    getTracksByBPMRange: async (
        minBPM: number,
        maxBPM: number,
        count: number = 10
    ): Promise<LibraryTrack[]> => {
        const library = await UserLibraryPlaylist.getUserLibraryWithBPM(100);
        const matching = UserLibraryPlaylist.filterByBPM(library, minBPM, maxBPM);

        // Shuffle and return requested count
        return matching
            .sort(() => Math.random() - 0.5)
            .slice(0, count);
    },

    /**
     * Get BPM color for UI
     */
    getBPMColor: (bpm: number): string => {
        return WorkoutEngine.getBPMColor(bpm);
    },

    /**
     * Clear the BPM cache
     */
    clearCache: () => {
        bpmCache.clear();
    },
};
