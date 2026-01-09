import { useEffect, useState, useCallback } from 'react';
import { useAuthRequest, exchangeCodeAsync } from 'expo-auth-session';
import { SpotifyConfig } from '@/config/SpotifyConfig';
import { StorageService } from '@/services/StorageService';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

// Spotify OAuth discovery document
const discovery = {
    authorizationEndpoint: 'https://accounts.spotify.com/authorize',
    tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

export function useSpotifyAuth() {
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Use Authorization Code flow with PKCE
    const [request, response, promptAsync] = useAuthRequest(
        {
            clientId: SpotifyConfig.clientId,
            scopes: SpotifyConfig.scopes,
            usePKCE: true,
            redirectUri: SpotifyConfig.redirectUri,
        },
        discovery
    );

    // Load saved token on mount
    useEffect(() => {
        const loadToken = async () => {
            const savedToken = await StorageService.getSpotifyToken();
            if (savedToken) {
                console.log('🔑 Loaded saved Spotify token');
                setToken(savedToken);
            }
            setIsLoading(false);
        };
        loadToken();
    }, []);

    // Handle auth response
    useEffect(() => {
        console.log('🎵 Auth Response:', JSON.stringify(response, null, 2));

        if (response?.type === 'success' && response.params.code) {
            const code = response.params.code;
            console.log('📝 Got auth code, exchanging for token...');

            exchangeCodeAsync(
                {
                    clientId: SpotifyConfig.clientId,
                    code,
                    redirectUri: SpotifyConfig.redirectUri,
                    extraParams: {
                        code_verifier: request?.codeVerifier || '',
                    },
                },
                discovery
            )
                .then(async (tokenResponse) => {
                    console.log('✅ Got access token:', tokenResponse.accessToken?.substring(0, 20) + '...');
                    setToken(tokenResponse.accessToken);
                    // Persist the token
                    await StorageService.saveSpotifyToken(tokenResponse.accessToken);
                })
                .catch((error) => {
                    console.error('❌ Token exchange error:', error);
                });
        } else if (response?.type === 'error') {
            console.error('❌ Auth error:', response.error);
        } else if (response?.type === 'dismiss') {
            console.log('⚠️ Auth was dismissed by user');
        }
    }, [response]);

    // Logout function to clear token and allow re-auth
    const logout = useCallback(async () => {
        setToken(null);
        await StorageService.clearSpotifyToken();
        console.log('👋 Logged out of Spotify');
    }, []);

    return {
        token,
        isLoading,
        request,
        promptAsync,
        response,
        logout,
    };
}
