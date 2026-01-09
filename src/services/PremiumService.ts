import AsyncStorage from '@react-native-async-storage/async-storage';
import { SpotifyService } from './SpotifyService';

const PREMIUM_STATUS_KEY = '@groovx_premium_status';

export interface PremiumStatus {
    isPremium: boolean;
    checkedAt: string;
    accountType?: string;
}

export const PremiumService = {
    /**
     * Check if the current user has Spotify Premium.
     * Attempts a playback command - Premium users can control playback,
     * Free users get a 403 error with "Premium required".
     */
    checkPremiumStatus: async (): Promise<PremiumStatus> => {
        try {
            // First, try to get user profile to check product type
            const me = await SpotifyService.getMe();

            if (me?.product === 'premium') {
                const status: PremiumStatus = {
                    isPremium: true,
                    checkedAt: new Date().toISOString(),
                    accountType: 'premium',
                };
                await PremiumService.savePremiumStatus(status);
                console.log('✨ Premium account detected');
                return status;
            }

            // If product is 'free' or 'open', they're not Premium
            if (me?.product === 'free' || me?.product === 'open') {
                const status: PremiumStatus = {
                    isPremium: false,
                    checkedAt: new Date().toISOString(),
                    accountType: me.product,
                };
                await PremiumService.savePremiumStatus(status);
                console.log('📱 Free account detected');
                return status;
            }

            // Fallback: Try a playback command to verify
            // This works even if the product field isn't available
            try {
                await SpotifyService.getDevices();
                // If we get here without error, assume Premium
                const status: PremiumStatus = {
                    isPremium: true,
                    checkedAt: new Date().toISOString(),
                    accountType: 'unknown-premium',
                };
                await PremiumService.savePremiumStatus(status);
                return status;
            } catch (playbackError: any) {
                // Check if the error is specifically "Premium required"
                const errorMessage = playbackError?._response || '';
                if (errorMessage.includes('PREMIUM_REQUIRED') ||
                    errorMessage.includes('Premium required')) {
                    const status: PremiumStatus = {
                        isPremium: false,
                        checkedAt: new Date().toISOString(),
                        accountType: 'free',
                    };
                    await PremiumService.savePremiumStatus(status);
                    return status;
                }
                // Other error - assume Premium but couldn't verify
                return {
                    isPremium: true,
                    checkedAt: new Date().toISOString(),
                    accountType: 'unverified',
                };
            }
        } catch (error) {
            console.log('❌ Error checking Premium status:', error);
            // Default to allowing features if we can't check
            return {
                isPremium: true,
                checkedAt: new Date().toISOString(),
                accountType: 'error',
            };
        }
    },

    /**
     * Get cached Premium status from storage
     */
    getCachedPremiumStatus: async (): Promise<PremiumStatus | null> => {
        try {
            const cached = await AsyncStorage.getItem(PREMIUM_STATUS_KEY);
            if (cached) {
                const status: PremiumStatus = JSON.parse(cached);

                // Check if cached status is less than 24 hours old
                const checkedAt = new Date(status.checkedAt);
                const now = new Date();
                const hoursSinceCheck = (now.getTime() - checkedAt.getTime()) / (1000 * 60 * 60);

                if (hoursSinceCheck < 24) {
                    return status;
                }
            }
            return null;
        } catch (error) {
            console.log('Error reading cached Premium status:', error);
            return null;
        }
    },

    /**
     * Save Premium status to storage
     */
    savePremiumStatus: async (status: PremiumStatus): Promise<void> => {
        try {
            await AsyncStorage.setItem(PREMIUM_STATUS_KEY, JSON.stringify(status));
        } catch (error) {
            console.log('Error saving Premium status:', error);
        }
    },

    /**
     * Clear cached Premium status (useful on logout)
     */
    clearPremiumStatus: async (): Promise<void> => {
        try {
            await AsyncStorage.removeItem(PREMIUM_STATUS_KEY);
        } catch (error) {
            console.log('Error clearing Premium status:', error);
        }
    },
};
