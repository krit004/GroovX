/**
 * useHaptics hook
 * 
 * Provides haptic feedback for UI interactions.
 * Works on iOS and Android, silently fails on web.
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export const useHaptics = () => {
    const isSupported = Platform.OS !== 'web';

    /**
     * Light tap - for selection, toggles, small buttons
     */
    const lightTap = async () => {
        if (!isSupported) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) {
            // Silently fail if haptics not available
        }
    };

    /**
     * Medium tap - for buttons, confirmations
     */
    const mediumTap = async () => {
        if (!isSupported) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (e) {
            // Silently fail
        }
    };

    /**
     * Heavy tap - for important actions, start/stop
     */
    const heavyTap = async () => {
        if (!isSupported) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch (e) {
            // Silently fail
        }
    };

    /**
     * Selection changed - for picks, sliders
     */
    const selection = async () => {
        if (!isSupported) return;
        try {
            await Haptics.selectionAsync();
        } catch (e) {
            // Silently fail
        }
    };

    /**
     * Success notification - for completed actions
     */
    const success = async () => {
        if (!isSupported) return;
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (e) {
            // Silently fail
        }
    };

    /**
     * Warning notification - for attention needed
     */
    const warning = async () => {
        if (!isSupported) return;
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } catch (e) {
            // Silently fail
        }
    };

    /**
     * Error notification - for failures
     */
    const error = async () => {
        if (!isSupported) return;
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } catch (e) {
            // Silently fail
        }
    };

    return {
        lightTap,
        mediumTap,
        heavyTap,
        selection,
        success,
        warning,
        error,
    };
};

// Standalone functions for use outside of hooks
export const Haptic = {
    light: async () => {
        if (Platform.OS === 'web') return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) { }
    },
    medium: async () => {
        if (Platform.OS === 'web') return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (e) { }
    },
    heavy: async () => {
        if (Platform.OS === 'web') return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch (e) { }
    },
    selection: async () => {
        if (Platform.OS === 'web') return;
        try {
            await Haptics.selectionAsync();
        } catch (e) { }
    },
    success: async () => {
        if (Platform.OS === 'web') return;
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (e) { }
    },
};
