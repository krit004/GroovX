import SpotifyWebApi from 'spotify-web-api-js';

const spotifyApi = new SpotifyWebApi();

export interface RecommendationOptions {
    seed_genres?: string[];
    target_tempo?: number;
    min_tempo?: number;
    max_tempo?: number;
}

export const SpotifyService = {
    setAccessToken: (token: string) => {
        spotifyApi.setAccessToken(token);
    },

    getMe: async () => {
        return await spotifyApi.getMe();
    },

    getNowPlaying: async () => {
        return await spotifyApi.getMyCurrentPlaybackState();
    },

    play: async (options?: any) => {
        return await spotifyApi.play(options);
    },

    pause: async () => {
        return await spotifyApi.pause();
    },

    skipToNext: async () => {
        return await spotifyApi.skipToNext();
    },

    skipToPrevious: async () => {
        return await spotifyApi.skipToPrevious();
    },

    searchTracks: async (query: string) => {
        return await spotifyApi.searchTracks(query);
    },

    getRecommendations: async (options: RecommendationOptions) => {
        // Default seeds if none provided
        const seeds = {
            seed_genres: options.seed_genres || ['work-out', 'edm', 'pop'],
            target_tempo: options.target_tempo,
            min_tempo: options.min_tempo,
            max_tempo: options.max_tempo,
        };
        return await spotifyApi.getRecommendations(seeds);
    },

    queueTrack: async (uri: string) => {
        return await spotifyApi.queue(uri);
    },

    getMyTopArtists: async (limit: number = 5) => {
        return await spotifyApi.getMyTopArtists({ limit });
    }
};
