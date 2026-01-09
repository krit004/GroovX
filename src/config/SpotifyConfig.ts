// Hardcoded redirect URI - must match EXACTLY what's in Spotify Dashboard
// For development builds, use the custom scheme from app.json
export const REDIRECT_URI = 'groovx://redirect';

// Log on import so you can verify
console.log('🎵 Spotify Redirect URI:', REDIRECT_URI);

export const SpotifyConfig = {
    clientId: '2ddd1fc2437e43aca6f6d3e677e578d4',
    scopes: [
        'user-read-email',
        'user-top-read',
        'user-read-recently-played',
        'user-library-read',      // Check if tracks are liked
        'user-library-modify',    // Save/unsave tracks
        'playlist-read-private',
        'playlist-modify-public',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-currently-playing',
        'streaming',
        'app-remote-control',
    ],
    redirectUri: REDIRECT_URI,
};
