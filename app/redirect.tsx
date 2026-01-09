import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

// This route handles the Spotify OAuth callback
// URL: groovx://redirect?access_token=...
export default function SpotifyRedirect() {
    const router = useRouter();

    useEffect(() => {
        // Complete the auth session (this triggers the useSpotifyAuth hook to receive the token)
        WebBrowser.maybeCompleteAuthSession();

        // Navigate back to the main app after a brief moment
        const timer = setTimeout(() => {
            router.replace('/(tabs)');
        }, 500);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#1DB954" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
});
