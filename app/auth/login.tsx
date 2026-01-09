import React from 'react';
import { StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/Button';
import { useRouter } from 'expo-router';
import { usePlayer } from '@/context/PlayerContext';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function LoginScreen() {
    const router = useRouter();
    const { authenticate, token } = usePlayer();

    const handleSpotifyConnect = async () => {
        await authenticate();
        // After authentication, redirect to home
        if (token) {
            router.replace('/(tabs)');
        }
    };

    return (
        <View style={styles.container}>
            {/* Logo Section */}
            <View style={styles.logoContainer}>
                <View style={styles.soundWave}>
                    {[1, 2, 3, 2, 1].map((h, i) => (
                        <View key={i} style={[styles.bar, { height: h * 20 }]} />
                    ))}
                </View>
                <ThemedText style={styles.logoText}>GROOV.</ThemedText>
                <ThemedText style={styles.tagline}>
                    Music-powered running
                </ThemedText>
            </View>

            {/* Connect Button */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.spotifyButton}
                    onPress={handleSpotifyConnect}
                    activeOpacity={0.8}
                >
                    <IconSymbol name="music.note" size={24} color="#fff" />
                    <ThemedText style={styles.spotifyButtonText}>
                        Connect with Spotify
                    </ThemedText>
                </TouchableOpacity>

                <ThemedText style={styles.disclaimer}>
                    We'll sync music to your running pace using your Spotify Premium account.
                </ThemedText>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <ThemedText style={styles.footerText}>
                    By continuing, you agree to our Terms of Service
                </ThemedText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        padding: 24,
        justifyContent: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 64,
    },
    soundWave: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    bar: {
        width: 6,
        backgroundColor: '#8B5CF6',
        borderRadius: 3,
    },
    logoText: {
        fontSize: 48,
        fontWeight: 'bold',
        letterSpacing: 2,
        color: '#fff',
    },
    tagline: {
        fontSize: 16,
        color: '#A0A0A0',
        marginTop: 8,
    },
    buttonContainer: {
        width: '100%',
        alignItems: 'center',
    },
    spotifyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1DB954',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 30,
        width: '100%',
        gap: 12,
    },
    spotifyButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    disclaimer: {
        color: '#666',
        fontSize: 13,
        textAlign: 'center',
        marginTop: 16,
        lineHeight: 20,
        paddingHorizontal: 20,
    },
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 24,
        right: 24,
    },
    footerText: {
        color: '#444',
        fontSize: 12,
        textAlign: 'center',
    },
});
