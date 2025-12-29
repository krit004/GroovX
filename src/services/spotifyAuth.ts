import * as AuthSession from 'expo-auth-session';
import { useAuthRequest } from 'expo-auth-session';

const CLIENT_ID = 'YOUR_SPOTIFY_CLIENT_ID';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

export function useSpotifyAuth() {
  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: ['user-read-playback-state', 'user-modify-playback-state'],
      redirectUri,
    },
    discovery
  );

  return { request, response, promptAsync };
}
