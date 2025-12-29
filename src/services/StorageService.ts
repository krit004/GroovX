import AsyncStorage from '@react-native-async-storage/async-storage';

const RUNS_KEY = '@groovx_runs';
const SETTINGS_KEY = '@groovx_settings';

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
    }
};
