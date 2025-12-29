import SpotifyWebApi from 'spotify-web-api-js';

const spotify = new SpotifyWebApi();

export function setSpotifyToken(token: string) {
  spotify.setAccessToken(token);
}

export async function getTracksForIntensity(
  playlistId: string,
  minBpm: number,
  maxBpm: number
) {
  const tracksRes = await spotify.getPlaylistTracks(playlistId);
  const trackIds = tracksRes.items
    .map(i => i.track?.id)
    .filter(Boolean) as string[];

  const features = await spotify.getAudioFeaturesForTracks(trackIds);

  return tracksRes.items.filter((item, index) => {
    const bpm = features.audio_features[index]?.tempo;
    return bpm && bpm >= minBpm && bpm <= maxBpm;
  });
}
