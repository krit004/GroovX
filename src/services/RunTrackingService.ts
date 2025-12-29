import * as Location from 'expo-location';

export interface LocationData {
    latitude: number;
    longitude: number;
    timestamp: number;
}

export const RunTrackingService = {
    requestPermissions: async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        return status === 'granted';
    },

    startTracking: async (callback: (location: LocationData) => void) => {
        // Check if services enabled
        const enabled = await Location.hasServicesEnabledAsync();
        if (!enabled) {
            throw new Error('Location services are disabled');
        }

        const subscription = await Location.watchPositionAsync(
            {
                accuracy: Location.Accuracy.High,
                timeInterval: 1000,
                distanceInterval: 5, // Update every 5 meters
            },
            (location) => {
                callback({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    timestamp: location.timestamp,
                });
            }
        );
        return subscription;
    },

    calculateDistance: (loc1: LocationData, loc2: LocationData) => {
        const R = 6371e3; // metres
        const φ1 = (loc1.latitude * Math.PI) / 180; // φ, λ in radians
        const φ2 = (loc2.latitude * Math.PI) / 180;
        const Δφ = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
        const Δλ = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;

        const a =
            Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        const d = R * c; // in metres
        return d;
    },
};
