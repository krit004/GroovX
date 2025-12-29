import { useEffect, useState } from 'react';
import { makeRedirectUri, useAuthRequest, ResponseType } from 'expo-auth-session';
import { SpotifyConfig } from '@/config/SpotifyConfig';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

// Generate a stable redirect URI
// For Expo Go: uses exp://... scheme
// For development/production builds: uses your custom scheme from app.json
const redirectUri = makeRedirectUri({
    scheme: 'groovx',
    preferLocalhost: false,
});

// Log the redirect URI so you can add it to Spotify Dashboard
console.log('🎵 Spotify Redirect URI:', redirectUri);

export function useSpotifyAuth() {
    const [token, setToken] = useState<string | null>(null);

    const [request, response, promptAsync] = useAuthRequest(
        {
            clientId: SpotifyConfig.clientId,
            scopes: SpotifyConfig.scopes,
            usePKCE: false,
            redirectUri: redirectUri,
            responseType: ResponseType.Token,
        },
        {
            authorizationEndpoint: 'https://accounts.spotify.com/authorize',
            tokenEndpoint: 'https://accounts.spotify.com/api/token',
        }
    );

    useEffect(() => {
        if (response?.type === 'success') {
            const { access_token } = response.params;
            setToken(access_token);
        }
    }, [response]);

    return {
        token,
        request,
        promptAsync,
    };
}
