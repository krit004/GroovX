export const SpotifyConfig = {
    clientId: 'YOUR_SPOTIFY_CLIENT_ID', // Replace with your Client ID
    redirectUri: 'YOUR_REDIRECT_URI',   // e.g., exp://localhost:8081/--/spotify-auth-callback
    scopes: [
        'user-read-email',
        'playlist-modify-public',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-currently-playing',
    ],
    discovery: {
        authorizationEndpoint: 'https://accounts.spotify.com/authorize',
        tokenEndpoint: 'https://accounts.spotify.com/api/token',
    },
};
