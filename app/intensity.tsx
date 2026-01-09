import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { usePlayer } from '@/context/PlayerContext';

const levels = [
  {
    label: 'Easy',
    bpm: '110–130',
    description: 'Warm up or cool down pace',
    color: '#4ADE80',
    intensity: 'low' as const
  },
  {
    label: 'Moderate',
    bpm: '130–150',
    description: 'Steady cardio pace',
    color: '#F59E0B',
    intensity: 'medium' as const
  },
  {
    label: 'Intense',
    bpm: '150–175',
    description: 'High energy sprint',
    color: '#EF4444',
    intensity: 'high' as const
  },
];

export default function IntensityScreen() {
  const router = useRouter();
  const { setIntensity } = usePlayer();

  const handleSelectIntensity = async (intensity: 'low' | 'medium' | 'high') => {
    await setIntensity(intensity);
    router.push('/run/active');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconSymbol name="chevron.left" size={28} color="#fff" />
        </TouchableOpacity>
        <ThemedText type="title">Choose Intensity</ThemedText>
        <View style={{ width: 40 }} />
      </View>

      <ThemedText style={styles.subtitle}>
        Select your workout intensity level
      </ThemedText>

      <View style={styles.levelsContainer}>
        {levels.map(level => (
          <TouchableOpacity
            key={level.label}
            style={styles.levelCard}
            onPress={() => handleSelectIntensity(level.intensity)}
            activeOpacity={0.8}
          >
            <View style={[styles.indicator, { backgroundColor: level.color }]} />
            <View style={styles.levelInfo}>
              <ThemedText type="subtitle" style={styles.levelLabel}>
                {level.label}
              </ThemedText>
              <ThemedText style={styles.levelBPM}>{level.bpm} BPM</ThemedText>
              <ThemedText style={styles.levelDesc}>{level.description}</ThemedText>
            </View>
            <IconSymbol name="chevron.right" size={24} color="#666" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtitle: {
    color: '#A0A0A0',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  levelsContainer: {
    gap: 16,
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
  },
  indicator: {
    width: 4,
    height: 60,
    borderRadius: 2,
    marginRight: 16,
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 20,
    marginBottom: 4,
  },
  levelBPM: {
    color: '#8B5CF6',
    fontWeight: '600',
    marginBottom: 4,
  },
  levelDesc: {
    color: '#666',
    fontSize: 13,
  },
});
