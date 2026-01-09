/**
 * GroovX Tempo Analyzer
 * 
 * Placeholder service for track tempo/audio feature analysis.
 * This is the integration point for future AI model.
 * 
 * Currently uses Spotify's audio features API.
 * Future: Could integrate custom ML model for better tempo detection
 * and personalized recommendations.
 */

import { TrackTempo, WorkoutPhase, TrackRecommendationRequest } from '@/types/workout';
import { SpotifyService } from './SpotifyService';

export const TempoAnalyzer = {
    /**
     * Get audio features for a track
     * Returns BPM, energy, danceability, etc.
     * 
     * Note: This requires the 'audio-features' endpoint which
     * may need additional Spotify API permissions.
     */
    analyzeTrack: async (trackId: string): Promise<TrackTempo | null> => {
        try {
            // Spotify's audio features API gives us tempo, energy, etc.
            // For now, this is a placeholder - full implementation would call:
            // const features = await spotifyApi.getAudioFeaturesForTrack(trackId);

            console.log('📊 Analyzing track:', trackId);

            // Placeholder return - in production, parse Spotify audio features
            return null;
        } catch (e) {
            console.log('Error analyzing track:', e);
            return null;
        }
    },

    /**
     * Analyze multiple tracks (e.g., a playlist)
     */
    analyzePlaylist: async (playlistId: string): Promise<TrackTempo[]> => {
        try {
            const playlist = await SpotifyService.getPlaylistTracks(playlistId);

            // In a full implementation, we'd get audio features for all tracks
            // and build a map of BPM -> tracks for quick lookup

            console.log('📊 Analyzing playlist with', playlist.items?.length || 0, 'tracks');

            return [];
        } catch (e) {
            console.log('Error analyzing playlist:', e);
            return [];
        }
    },

    /**
     * Get the best matching track for a workout phase
     * 
     * This is where AI integration would happen:
     * - Current: Uses Spotify recommendations API
     * - Future: Custom ML model for personalized matching
     */
    getBestTrackForPhase: async (
        phase: WorkoutPhase,
        availableTracks: TrackTempo[],
        playedTrackIds: string[]
    ): Promise<TrackTempo | null> => {
        // Filter out already played tracks
        const unplayed = availableTracks.filter(t => !playedTrackIds.includes(t.trackId));

        if (unplayed.length === 0) return null;

        // Find track closest to target BPM
        const targetBPM = (phase.targetBPM.min + phase.targetBPM.max) / 2;

        let bestMatch = unplayed[0];
        let bestScore = Infinity;

        for (const track of unplayed) {
            const bpmDiff = Math.abs(track.bpm - targetBPM);
            const energyDiff = Math.abs(track.energy - phase.targetEnergy) * 50; // Weight energy
            const score = bpmDiff + energyDiff;

            if (score < bestScore) {
                bestScore = score;
                bestMatch = track;
            }
        }

        return bestMatch;
    },

    /**
     * AI-Ready: Generate personalized recommendations
     * 
     * This function is designed to be replaced/enhanced with an AI model.
     * The AI could consider:
     * - User's listening history
     * - Heart rate data (if available)
     * - Time of day
     * - Previous workout performance
     * - Personal tempo preferences
     */
    getAIRecommendations: async (request: TrackRecommendationRequest): Promise<TrackTempo[]> => {
        console.log('🤖 AI Recommendation Request:', {
            phase: request.currentPhase.name,
            targetBPM: request.currentPhase.targetBPM,
            genres: request.userPreferences.favoriteGenres,
        });

        // Current implementation: Use Spotify recommendations
        // Future: Route to custom AI model

        try {
            const { currentPhase, userPreferences, recentlyPlayed } = request;

            const seedArtists = userPreferences.favoriteArtists.slice(0, 2);
            const seedGenres = userPreferences.favoriteGenres.slice(0, 3);

            const recommendations = await SpotifyService.getRecommendations({
                seed_artists: seedArtists.length > 0 ? seedArtists : undefined,
                seed_genres: seedGenres.length > 0 ? seedGenres : ['dance', 'pop'],
                min_tempo: currentPhase.targetBPM.min,
                max_tempo: currentPhase.targetBPM.max,
                target_tempo: (currentPhase.targetBPM.min + currentPhase.targetBPM.max) / 2,
                min_energy: currentPhase.targetEnergy - 0.1,
                target_energy: currentPhase.targetEnergy,
            });

            // Filter out recently played
            const filtered = recommendations.tracks.filter(
                t => !recentlyPlayed.includes(t.id)
            );

            return filtered.map(track => ({
                trackId: track.id,
                trackUri: track.uri,
                name: track.name,
                artist: track.artists[0]?.name || 'Unknown',
                albumArt: (track as SpotifyApi.TrackObjectFull).album?.images[0]?.url,
                bpm: 0, // Would need audio features call
                energy: currentPhase.targetEnergy,
                danceability: 0.7,
                valence: 0.6,
                durationMs: track.duration_ms,
            }));
        } catch (e) {
            console.log('Error getting AI recommendations:', e);
            return [];
        }
    },

    /**
     * Calculate pace adjustment suggestion based on music BPM
     * 
     * This is the "Run to Your Music" feature:
     * Compares current track BPM to target and suggests pace changes.
     */
    getPaceGuidance: (
        currentTrackBPM: number,
        targetBPM: { min: number; max: number },
        currentPace: number // min/km
    ): {
        suggestion: 'speed_up' | 'slow_down' | 'maintain';
        message: string;
        intensity: number; // 0-1, how urgent the change is
    } => {
        const targetMid = (targetBPM.min + targetBPM.max) / 2;
        const diff = currentTrackBPM - targetMid;
        const threshold = 10; // BPM tolerance

        if (diff > threshold) {
            const intensity = Math.min(1, (diff - threshold) / 20);
            return {
                suggestion: 'speed_up',
                message: `Track is ${Math.round(diff)} BPM faster. Pick up the pace!`,
                intensity,
            };
        } else if (diff < -threshold) {
            const intensity = Math.min(1, (-diff - threshold) / 20);
            return {
                suggestion: 'slow_down',
                message: `Track is ${Math.round(-diff)} BPM slower. Ease off a bit.`,
                intensity,
            };
        }

        return {
            suggestion: 'maintain',
            message: 'Perfect tempo match! Keep it up.',
            intensity: 0,
        };
    },
};
