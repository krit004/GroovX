import AsyncStorage from '@react-native-async-storage/async-storage';

const RUNS_KEY = '@groovx_runs';
const SETTINGS_KEY = '@groovx_settings';
const SPOTIFY_TOKEN_KEY = '@groovx_spotify_token';
const EQ_PRESETS_KEY = '@groovx_eq_presets';
const ACTIVE_EQ_KEY = '@groovx_active_eq';

export interface RunRecord {
    id: string;
    date: string; // ISO string
    duration: number; // seconds
    distance: number; // meters
    calories: number;
    avgPace: number; // min/km
}

export const StorageService = {
    // --- Runs ---
    saveRun: async (run: RunRecord) => {
        try {
            const existingRuns = await StorageService.getRuns();
            const updatedRuns = [run, ...existingRuns]; // Newest first
            await AsyncStorage.setItem(RUNS_KEY, JSON.stringify(updatedRuns));
        } catch (e) {
            console.error('Failed to save run', e);
        }
    },

    getRuns: async (): Promise<RunRecord[]> => {
        try {
            const jsonValue = await AsyncStorage.getItem(RUNS_KEY);
            return jsonValue != null ? JSON.parse(jsonValue) : [];
        } catch (e) {
            console.error('Failed to fetch runs', e);
            return [];
        }
    },

    clearRuns: async () => {
        try {
            await AsyncStorage.removeItem(RUNS_KEY);
        } catch (e) {
            console.error('Failed to clear runs', e);
        }
    },

    // --- Settings ---
    saveSettings: async (settings: any) => {
        try {
            await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) {
            console.error('Failed to save settings', e);
        }
    },

    getSettings: async () => {
        try {
            const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
            return jsonValue != null ? JSON.parse(jsonValue) : null;
        } catch (e) {
            console.error('Failed to fetch settings', e);
            return null;
        }
    },

    // --- Spotify Token ---
    saveSpotifyToken: async (token: string) => {
        try {
            await AsyncStorage.setItem(SPOTIFY_TOKEN_KEY, token);
            console.log('💾 Spotify token saved');
        } catch (e) {
            console.error('Failed to save Spotify token', e);
        }
    },

    getSpotifyToken: async (): Promise<string | null> => {
        try {
            return await AsyncStorage.getItem(SPOTIFY_TOKEN_KEY);
        } catch (e) {
            console.error('Failed to fetch Spotify token', e);
            return null;
        }
    },

    clearSpotifyToken: async () => {
        try {
            await AsyncStorage.removeItem(SPOTIFY_TOKEN_KEY);
            console.log('🗑️ Spotify token cleared');
        } catch (e) {
            console.error('Failed to clear Spotify token', e);
        }
    },

    // --- EQ Presets ---
    saveEQPreset: async (preset: EQPreset) => {
        try {
            const existing = await StorageService.getEQPresets();
            const index = existing.findIndex(p => p.id === preset.id);

            if (index >= 0) {
                existing[index] = preset;
            } else {
                existing.push(preset);
            }

            await AsyncStorage.setItem(EQ_PRESETS_KEY, JSON.stringify(existing));
            console.log('💾 EQ preset saved:', preset.name);
        } catch (e) {
            console.error('Failed to save EQ preset', e);
        }
    },

    getEQPresets: async (): Promise<EQPreset[]> => {
        try {
            const jsonValue = await AsyncStorage.getItem(EQ_PRESETS_KEY);
            return jsonValue != null ? JSON.parse(jsonValue) : [];
        } catch (e) {
            console.error('Failed to fetch EQ presets', e);
            return [];
        }
    },

    deleteEQPreset: async (id: string) => {
        try {
            const existing = await StorageService.getEQPresets();
            const filtered = existing.filter(p => p.id !== id);
            await AsyncStorage.setItem(EQ_PRESETS_KEY, JSON.stringify(filtered));
            console.log('🗑️ EQ preset deleted');
        } catch (e) {
            console.error('Failed to delete EQ preset', e);
        }
    },

    setActiveEQ: async (id: string | null) => {
        try {
            if (id) {
                await AsyncStorage.setItem(ACTIVE_EQ_KEY, id);
            } else {
                await AsyncStorage.removeItem(ACTIVE_EQ_KEY);
            }
        } catch (e) {
            console.error('Failed to set active EQ', e);
        }
    },

    getActiveEQ: async (): Promise<string | null> => {
        try {
            return await AsyncStorage.getItem(ACTIVE_EQ_KEY);
        } catch (e) {
            console.error('Failed to get active EQ', e);
            return null;
        }
    },
};

// EQ Preset interface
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
    isCustom: boolean;    // User-created vs built-in
}
