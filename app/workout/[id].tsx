import React, { useState } from 'react';
import { StyleSheet, View, Image, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { IntensityModal } from '@/components/IntensityModal';
import { usePlayer } from '@/context/PlayerContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Mock data based on the screenshot
const POPULAR_TRACKS = [
    { id: '1', title: 'Set you free', artist: 'Jessica Wilson', bpm: 180, image: 'https://i.scdn.co/image/ab67616d0000b2737a4c7847c50f878347209728' }, // Mock image
    { id: '2', title: 'Whispered Enchantments', artist: 'Unknown', bpm: 120, image: 'https://i.scdn.co/image/ab67616d0000b273573c9327344933a35b863261' },
    { id: '3', title: 'Cosmic Serenade', artist: 'Unknown', bpm: 160, image: 'https://i.scdn.co/image/ab67616d0000b273a98762584C83976378472837' },
    { id: '4', title: 'Mariner of the Abyss', artist: 'Unknown', bpm: 180, image: 'https://i.scdn.co/image/ab67616d0000b273037482394723984720394872' },
    { id: '5', title: 'Sonic Reverie', artist: 'Unknown', bpm: 100, image: 'https://i.scdn.co/image/ab67616d0000b273984729384729384729384723' },
    { id: '6', title: 'Whispering Shadows', artist: 'Unknown', bpm: 140, image: 'https://i.scdn.co/image/ab67616d0000b273984723984723984729384729' },
];

export default function WorkoutDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { setIntensity } = usePlayer();
    const [modalVisible, setModalVisible] = useState(false);

    // Dynamic content based on ID (simplified for now)
    const title = typeof id === 'string' ? id.charAt(0).toUpperCase() + id.slice(1).replace('-', ' ') : 'Workout';
    const heroImage = require('@/assets/images/cardio-workout.jpg'); // Fallback or dynamic based on ID

    const handlePlayPress = () => {
        setModalVisible(true);
    };

    const handleIntensitySelect = async (level: 'low' | 'medium' | 'high') => {
        setModalVisible(false);
        await setIntensity(level);
        router.push('/run/active');
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Section */}
                <View style={styles.heroContainer}>
                    <Image source={heroImage} style={styles.heroImage} />

                    {/* Header Overlay */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
                            <IconSymbol name="chevron.left" size={28} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn}>
                            <IconSymbol name="ellipsis" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <View>
                            <ThemedText type="title" style={styles.workoutTitle}>{title}</ThemedText>
                            <ThemedText style={styles.followers}>65.1K Followers</ThemedText>
                        </View>
                        <TouchableOpacity style={styles.playFab} onPress={handlePlayPress}>
                            <IconSymbol name="play.fill" size={32} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.followBtn}>
                            <ThemedText style={{ color: '#fff', fontWeight: 'bold' }}>Follow</ThemedText>
                        </TouchableOpacity>
                        <View style={styles.iconActions}>
                            <IconSymbol name="arrow.down.circle" size={24} color="#A0A0A0" style={{ marginRight: 16 }} />
                            <IconSymbol name="heart" size={24} color="#A0A0A0" style={{ marginRight: 16 }} />
                            <IconSymbol name="shuffle" size={24} color="#22C55E" />
                        </View>
                    </View>

                    <ThemedText style={styles.description}>
                        Our AI Coach will ask you to speed up and slow down at regular intervals to keep your blood pumping.
                    </ThemedText>

                    <ThemedText type="subtitle" style={styles.sectionHeader}>Popular</ThemedText>

                    {POPULAR_TRACKS.map((track, index) => (
                        <View key={index} style={styles.trackItem}>
                            <Image source={{ uri: track.image || 'https://via.placeholder.com/50' }} style={styles.trackImage} />
                            <View style={styles.trackInfo}>
                                <ThemedText type="defaultSemiBold" style={{ color: index === 0 ? '#A855F7' : '#fff' }}>{track.title}</ThemedText>
                                <ThemedText style={styles.bpm}>{track.bpm} BPM</ThemedText>
                            </View>
                            <IconSymbol name="ellipsis" size={20} color="#A0A0A0" />
                        </View>
                    ))}
                </View>
            </ScrollView>

            {/* Now Playing Bar (Mock) */}
            <View style={styles.nowPlayingBar}>
                <View style={[styles.progressBar, { width: '40%' }]} />
                <View style={styles.nowPlayingContent}>
                    <Image source={{ uri: POPULAR_TRACKS[0].image }} style={styles.miniArt} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <ThemedText type="defaultSemiBold" style={{ fontSize: 14 }}>Set you free</ThemedText>
                        <ThemedText style={{ fontSize: 12, color: '#A0A0A0' }}>JessicaWilson</ThemedText>
                    </View>
                    <IconSymbol name="heart" size={24} color="#fff" style={{ marginRight: 16 }} />
                    <IconSymbol name="pause.fill" size={24} color="#fff" />
                </View>
            </View>

            <IntensityModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSelectIntensity={handleIntensitySelect}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    heroContainer: {
        height: 350,
        width: '100%',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    header: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        padding: 20,
        backgroundColor: '#000000',
        marginTop: -40, // Overlap effect? No, simple vertical layout
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    workoutTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        width: 250,
    },
    followers: {
        color: '#A0A0A0',
        fontSize: 12,
        marginTop: 4,
    },
    playFab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#A855F7', // Purple
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -28, // Pull up to overlap hero
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    followBtn: {
        paddingHorizontal: 24,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#A855F7',
    },
    iconActions: {
        flexDirection: 'row',
    },
    description: {
        color: '#A0A0A0',
        marginBottom: 24,
        lineHeight: 20,
    },
    sectionHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#111',
        padding: 8,
        borderRadius: 8,
    },
    trackImage: {
        width: 48,
        height: 48,
        borderRadius: 4,
    },
    trackInfo: {
        flex: 1,
        marginLeft: 12,
    },
    bpm: {
        fontSize: 12,
        color: '#A0A0A0',
        marginTop: 2,
    },
    nowPlayingBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 64, // Reduced height for standard mini-player
        backgroundColor: '#4C1D95', // Deep purple
        justifyContent: 'center',
    },
    progressBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        height: 2,
        backgroundColor: '#fff',
    },
    nowPlayingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    miniArt: {
        width: 40,
        height: 40,
        borderRadius: 4,
        backgroundColor: '#333',
    }
});
