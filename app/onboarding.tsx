import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/Button';
import { useRouter } from 'expo-router';
import { StorageService } from '@/services/StorageService';

const GENRES = [
    'pop', 'rock', 'hip-hop', 'edm', 'indie',
    'metal', 'classical', 'jazz', 'workout', 'r-n-b'
];

export default function OnboardingScreen() {
    const router = useRouter();
    const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

    const toggleGenre = (genre: string) => {
        if (selectedGenres.includes(genre)) {
            setSelectedGenres(selectedGenres.filter(g => g !== genre));
        } else {
            if (selectedGenres.length < 5) {
                setSelectedGenres([...selectedGenres, genre]);
            } else {
                alert('You can select up to 5 genres.');
            }
        }
    };

    const handleContinue = async () => {
        if (selectedGenres.length === 0) {
            alert('Please select at least one genre.');
            return;
        }

        await StorageService.saveSettings({ seed_genres: selectedGenres });
        router.replace('/(tabs)');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <ThemedText type="title">Music Preferences</ThemedText>
                <ThemedText style={{ color: '#A0A0A0', textAlign: 'center', marginTop: 8 }}>
                    Select up to 5 genres to help us find the perfect rhythm for your run.
                </ThemedText>
            </View>

            <ScrollView contentContainerStyle={styles.grid}>
                {GENRES.map((genre) => (
                    <TouchableOpacity
                        key={genre}
                        onPress={() => toggleGenre(genre)}
                        style={[
                            styles.genrePill,
                            selectedGenres.includes(genre) && styles.selectedPill
                        ]}
                    >
                        <ThemedText style={{
                            color: selectedGenres.includes(genre) ? '#fff' : '#A0A0A0',
                            fontWeight: '600'
                        }}>
                            {genre.toUpperCase()}
                        </ThemedText>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={styles.footer}>
                <Button title="Continue" onPress={handleContinue} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#151718',
        padding: 20,
        paddingTop: 80,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 12,
    },
    genrePill: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#333',
        backgroundColor: '#1E1E1E',
    },
    selectedPill: {
        backgroundColor: '#8B5CF6',
        borderColor: '#8B5CF6',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 40,
    }
});
