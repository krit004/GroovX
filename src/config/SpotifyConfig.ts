import { makeRedirectUri } from 'expo-auth-session';

// Generate redirect URI dynamically for consistency
// For development builds with custom scheme: groovx://
// For Expo Go: exp://192.168.x.x:8081
export const redirectUri = makeRedirectUri({
    scheme: 'groovx',
    preferLocalhost: false,
});

export const SpotifyConfig = {
    clientId: '2ddd1fc2437e43aca6f6d3e677e578d4',
    scopes: [
        'user-read-email',
        'user-top-read', // For getting top artists
        'playlist-read-private',
        'playlist-modify-public',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-currently-playing',
        'streaming',
        'app-remote-control',
    ],
    // This is dynamically generated - check console for the actual value
    redirectUri,
};
