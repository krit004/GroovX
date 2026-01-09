/**
 * GroovX Music Engine
 * 
 * Smart music selection algorithm that matches songs to workout intensity.
 * Uses Spotify's audio features and recommendations API.
 * 
 * NO AI/LLM needed - this is a rule-based system leveraging Spotify's ML.
 */

import { SpotifyService, RecommendationOptions } from './SpotifyService';

export interface WorkoutPhaseConfig {
    name: string;
    targetBpmMin: number;
    targetBpmMax: number;
    targetEnergy: number; // 0.0 - 1.0
    durationMinutes: number;
}

export interface TrackWithFeatures {
    track: SpotifyApi.TrackObjectFull | SpotifyApi.TrackObjectSimplified;
    tempo: number;
    energy: number;
    danceability: number;
    valence: number;
}

// Intensity level configurations
export const INTENSITY_CONFIGS = {
    low: {
        bpmRange: { min: 100, max: 120 },
        energy: { min: 0.3, max: 0.5 },
        description: 'Walking pace, warm-up, cool-down',
    },
    medium: {
        bpmRange: { min: 120, max: 150 },
        energy: { min: 0.5, max: 0.7 },
        description: 'Steady jogging, moderate effort',
    },
    high: {
        bpmRange: { min: 150, max: 180 },
        energy: { min: 0.7, max: 1.0 },
        description: 'Running, sprinting, high intensity',
    },
};

export type IntensityLevel = keyof typeof INTENSITY_CONFIGS;

export const MusicEngine = {
    /**
     * Get target BPM based on running cadence
     * Average running cadence is 160-180 steps/min
     * Music at matching BPM helps maintain pace
     */
    calculateTargetBpm: (stepsPerMinute: number): number => {
        // Runners typically match their cadence to music tempo
        // or half/double the tempo
        if (stepsPerMinute >= 140) {
            return Math.min(stepsPerMinute, 180);
        }
        // For walking, double the step rate for upbeat music
        return Math.min(stepsPerMinute * 2, 180);
    },

    /**
     * Get workout intensity based on target BPM
     */
    getIntensityFromBpm: (bpm: number): IntensityLevel => {
        if (bpm < 120) return 'low';
        if (bpm < 150) return 'medium';
        return 'high';
    },

    /**
     * Build recommendations options for Spotify API
     */
    buildRecommendationOptions: (
        intensity: IntensityLevel,
        seedArtists: string[] = [],
        seedGenres: string[] = [],
        seedTracks: string[] = []
    ): RecommendationOptions => {
        const config = INTENSITY_CONFIGS[intensity];
        const targetBpm = (config.bpmRange.min + config.bpmRange.max) / 2;
        const targetEnergy = (config.energy.min + config.energy.max) / 2;

        return {
            seed_artists: seedArtists.slice(0, 2),
            seed_genres: seedGenres.slice(0, 2),
            seed_tracks: seedTracks.slice(0, 1),
            target_tempo: targetBpm,
            min_tempo: config.bpmRange.min,
            max_tempo: config.bpmRange.max,
            target_energy: targetEnergy,
            min_energy: config.energy.min,
            max_energy: config.energy.max,
        };
    },

    /**
     * Get personalized workout playlist
     * Note: SpotifyService.setAccessToken must be called first
     */
    getWorkoutPlaylist: async (
        intensity: IntensityLevel,
        durationMinutes: number = 30
    ): Promise<SpotifyApi.TrackObjectSimplified[]> => {
        try {
            // Get user's top artists and tracks for seeding
            const [topArtistsResponse, topTracksResponse] = await Promise.all([
                SpotifyService.getMyTopArtists(5),
                SpotifyService.getMyTopTracks(5),
            ]);

            const seedArtists = topArtistsResponse.items.map((a: SpotifyApi.ArtistObjectFull) => a.id);
            const seedTracks = topTracksResponse.items.map((t: SpotifyApi.TrackObjectFull) => t.id);

            // Build recommendation options
            const options = MusicEngine.buildRecommendationOptions(
                intensity,
                seedArtists,
                [],
                seedTracks
            );

            // Get recommendations from Spotify
            const recommendations = await SpotifyService.getRecommendations(options);

            // Calculate how many tracks we need based on duration
            // Average song is ~3.5 minutes
            const tracksNeeded = Math.ceil(durationMinutes / 3.5);

            return recommendations.tracks.slice(0, tracksNeeded);
        } catch (error) {
            console.error('Error getting workout playlist:', error);
            return [];
        }
    },

    /**
     * Get tracks for a phased workout (warm-up, main, cool-down)
     */
    getPhasedWorkoutPlaylist: async (
        phases: WorkoutPhaseConfig[]
    ): Promise<Map<string, SpotifyApi.TrackObjectSimplified[]>> => {
        const result = new Map<string, SpotifyApi.TrackObjectSimplified[]>();

        for (const phase of phases) {
            const intensity = MusicEngine.getIntensityFromBpm(
                (phase.targetBpmMin + phase.targetBpmMax) / 2
            );
            const tracks = await MusicEngine.getWorkoutPlaylist(
                intensity,
                phase.durationMinutes
            );
            result.set(phase.name, tracks);
        }

        return result;
    },

    /**
     * Score a track's suitability for a given intensity
     * Higher score = better match
     */
    scoreTrackForIntensity: (
        tempo: number,
        energy: number,
        intensity: IntensityLevel
    ): number => {
        const config = INTENSITY_CONFIGS[intensity];
        const targetBpm = (config.bpmRange.min + config.bpmRange.max) / 2;
        const targetEnergy = (config.energy.min + config.energy.max) / 2;

        // Calculate distance from target (normalized)
        const bpmDiff = Math.abs(tempo - targetBpm) / 50; // Normalize by 50 BPM range
        const energyDiff = Math.abs(energy - targetEnergy);

        // Score from 0-100, higher is better
        const bpmScore = Math.max(0, 50 - bpmDiff * 50);
        const energyScore = Math.max(0, 50 - energyDiff * 50);

        return bpmScore + energyScore;
    },

    /**
     * Filter user's liked tracks by intensity
     */
    filterLikedTracksByIntensity: async (
        intensity: IntensityLevel
    ): Promise<TrackWithFeatures[]> => {
        try {
            // Get user's saved tracks
            const savedTracksResponse = await SpotifyService.getMySavedTracks(50, 0);
            const savedTracks = savedTracksResponse.items;
            const trackIds = savedTracks.map((item: SpotifyApi.SavedTrackObject) => item.track.id);

            if (trackIds.length === 0) return [];

            // Get audio features for all tracks
            const featuresResponse = await SpotifyService.getSeveralAudioFeatures(trackIds);
            const features = featuresResponse.audio_features;
            const config = INTENSITY_CONFIGS[intensity];

            // Filter and score tracks
            const tracksWithFeatures: TrackWithFeatures[] = [];

            savedTracks.forEach((item: SpotifyApi.SavedTrackObject, index: number) => {
                const feature = features[index];
                if (!feature) return;

                // Check if tempo is within range (or half/double)
                const tempoInRange =
                    (feature.tempo >= config.bpmRange.min && feature.tempo <= config.bpmRange.max) ||
                    (feature.tempo * 2 >= config.bpmRange.min && feature.tempo * 2 <= config.bpmRange.max) ||
                    (feature.tempo / 2 >= config.bpmRange.min && feature.tempo / 2 <= config.bpmRange.max);

                const energyInRange =
                    feature.energy >= config.energy.min && feature.energy <= config.energy.max;

                if (tempoInRange || energyInRange) {
                    tracksWithFeatures.push({
                        track: item.track,
                        tempo: feature.tempo,
                        energy: feature.energy,
                        danceability: feature.danceability,
                        valence: feature.valence,
                    });
                }
            });

            // Sort by score
            return tracksWithFeatures.sort((a, b) => {
                const scoreA = MusicEngine.scoreTrackForIntensity(a.tempo, a.energy, intensity);
                const scoreB = MusicEngine.scoreTrackForIntensity(b.tempo, b.energy, intensity);
                return scoreB - scoreA;
            });
        } catch (error) {
            console.error('Error filtering liked tracks:', error);
            return [];
        }
    },

    /**
     * Get a dynamic track suggestion based on current pace
     */
    suggestNextTrack: async (
        currentBpm: number,
        currentTrackId?: string
    ): Promise<SpotifyApi.TrackObjectSimplified | null> => {
        const intensity = MusicEngine.getIntensityFromBpm(currentBpm);

        try {
            const options = MusicEngine.buildRecommendationOptions(
                intensity,
                [],
                [],
                currentTrackId ? [currentTrackId] : []
            );

            const recommendations = await SpotifyService.getRecommendations(options);

            // Return a random track from top recommendations for variety
            if (recommendations.tracks.length > 0) {
                const randomIndex = Math.floor(Math.random() * Math.min(3, recommendations.tracks.length));
                return recommendations.tracks[randomIndex];
            }

            return null;
        } catch (error) {
            console.error('Error suggesting next track:', error);
            return null;
        }
    },
};
