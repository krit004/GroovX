/**
 * GroovX Workout Type Definitions
 * 
 * These types define the structure for tempo-based workouts
 * and prepare the framework for future AI integration.
 */

// Workout phase with tempo and energy targets
export interface WorkoutPhase {
    id: string;
    name: string;                    // "Warmup", "Sprint", "Recovery", "Cooldown"
    durationSeconds: number;         // Duration of this phase
    targetBPM: {
        min: number;
        max: number;
    };
    hrZone?: string;                 // Heart rate zone: "Z1", "Z2", "Z3", "Z4", "Z5"
    targetEnergy: number;            // 0.0 - 1.0 (Spotify audio feature)
    instruction?: string;            // AI/coach guidance text
    color?: string;                  // Visual indicator color
}

// Complete workout preset definition
export interface WorkoutPreset {
    id: string;
    name: string;
    description: string;
    type: 'tempo' | 'custom' | 'favorite';  // tempo = BPM-based, custom = user playlist
    icon: string;                    // Icon name for display
    averageBPM: {
        min: number;
        max: number;
    };
    levelTag?: string;               // Difficulty range label, e.g., "Beginner → Intermediate"
    phases: WorkoutPhase[];
    totalDurationSeconds: number;
    difficulty: 'easy' | 'medium' | 'hard' | 'intense' | 'professional';
    caloriesPerMinute: number;       // Estimated calorie burn
    image?: any;                     // require() image asset
}

// Track with tempo/audio features
export interface TrackTempo {
    trackId: string;
    trackUri: string;
    name: string;
    artist: string;
    albumArt?: string;
    bpm: number;                    // beats per minute
    energy: number;                 // 0.0 - 1.0
    danceability: number;           // 0.0 - 1.0
    valence: number;                // positivity/mood 0.0 - 1.0
    durationMs: number;
}

// Active workout session state
export interface WorkoutSession {
    id: string;
    preset: WorkoutPreset;
    startTime: Date;
    currentPhaseIndex: number;
    currentPhase: WorkoutPhase;
    phaseStartTime: Date;
    isActive: boolean;
    isPaused: boolean;

    // Running metrics (from device/watch)
    currentPace?: number;           // min/km
    averagePace?: number;
    currentHeartRate?: number;
    averageHeartRate?: number;
    totalDistance: number;          // meters

    // Track queue
    queuedTracks: TrackTempo[];
    playedTracks: TrackTempo[];
}

// AI/Algorithm recommendation request
export interface TrackRecommendationRequest {
    currentPhase: WorkoutPhase;
    userPreferences: {
        favoriteGenres: string[];
        favoriteArtists: string[];
        excludeExplicit?: boolean;
    };
    recentlyPlayed: string[];       // Track IDs to avoid repeats
    currentMood?: 'energetic' | 'focused' | 'relaxed';
}

// Equalizer preset definition
export interface EQPreset {
    id: string;
    name: string;
    frequencies: {
        hz60: number;     // -12 to +12 dB
        hz230: number;
        hz910: number;
        hz3600: number;
        hz14000: number;
    };
    bassBoost: boolean;
    isActive: boolean;
    isCustom: boolean;    // User-created vs built-in
}

// User workout history/statistics
export interface WorkoutHistory {
    id: string;
    presetId: string;
    presetName: string;
    date: string;
    duration: number;               // seconds
    distance: number;               // meters
    calories: number;
    averagePace: number;
    averageHeartRate?: number;
    tracksPlayed: number;
    completed: boolean;
}
