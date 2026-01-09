import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/Button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StorageService, EQPreset } from '@/services/StorageService';

const FREQUENCY_BANDS = [
    { key: 'hz60' as const, label: '60 Hz', description: 'Sub Bass' },
    { key: 'hz230' as const, label: '230 Hz', description: 'Bass' },
    { key: 'hz910' as const, label: '910 Hz', description: 'Mid' },
    { key: 'hz3600' as const, label: '3.6 kHz', description: 'Upper Mid' },
    { key: 'hz14000' as const, label: '14 kHz', description: 'Treble' },
];

// Simple EQ Slider using TouchableOpacity and position
function EQSlider({ value, onValueChange, label }: {
    value: number;
    onValueChange: (val: number) => void;
    label: string;
}) {
    const handlePress = (increment: number) => {
        const newValue = Math.max(-12, Math.min(12, value + increment));
        onValueChange(newValue);
    };

    return (
        <View style={sliderStyles.container}>
            <TouchableOpacity
                style={sliderStyles.button}
                onPress={() => handlePress(-1)}
            >
                <ThemedText style={sliderStyles.buttonText}>-</ThemedText>
            </TouchableOpacity>

            <View style={sliderStyles.trackContainer}>
                <View style={sliderStyles.track}>
                    <View
                        style={[
                            sliderStyles.fill,
                            {
                                width: `${((value + 12) / 24) * 100}%`,
                                backgroundColor: value >= 0 ? '#8B5CF6' : '#EF4444',
                            }
                        ]}
                    />
                </View>
                <ThemedText style={sliderStyles.value}>
                    {value > 0 ? '+' : ''}{value} dB
                </ThemedText>
            </View>

            <TouchableOpacity
                style={sliderStyles.button}
                onPress={() => handlePress(1)}
            >
                <ThemedText style={sliderStyles.buttonText}>+</ThemedText>
            </TouchableOpacity>
        </View>
    );
}

const sliderStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    button: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#2A2A2A',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        fontSize: 20,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    trackContainer: {
        flex: 1,
        alignItems: 'center',
    },
    track: {
        width: '100%',
        height: 8,
        backgroundColor: '#404040',
        borderRadius: 4,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: 4,
    },
    value: {
        fontSize: 11,
        color: '#8B5CF6',
        marginTop: 4,
        fontWeight: '600',
    },
});

export default function EditEQScreen() {
    const backgroundColor = useThemeColor({}, 'background');
    const router = useRouter();
    const params = useLocalSearchParams<{ id?: string }>();

    const [name, setName] = useState('Custom EQ');
    const [frequencies, setFrequencies] = useState({
        hz60: 0,
        hz230: 0,
        hz910: 0,
        hz3600: 0,
        hz14000: 0,
    });
    const [bassBoost, setBassBoost] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (params.id) {
            loadPreset(params.id);
        }
    }, [params.id]);

    const loadPreset = async (id: string) => {
        const presets = await StorageService.getEQPresets();
        const preset = presets.find(p => p.id === id);
        if (preset) {
            setName(preset.name);
            setFrequencies(preset.frequencies);
            setBassBoost(preset.bassBoost);
            setIsEditing(true);
        }
    };

    const handleSave = async () => {
        const preset: EQPreset = {
            id: params.id || `eq-${Date.now()}`,
            name,
            frequencies,
            bassBoost,
            isCustom: true,
        };

        await StorageService.saveEQPreset(preset);
        await StorageService.setActiveEQ(preset.id);
        router.back();
    };

    const handleReset = () => {
        setFrequencies({
            hz60: 0,
            hz230: 0,
            hz910: 0,
            hz3600: 0,
            hz14000: 0,
        });
        setBassBoost(false);
    };

    const updateFrequency = (key: keyof typeof frequencies, value: number) => {
        setFrequencies(prev => ({
            ...prev,
            [key]: value,
        }));
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <ThemedText type="title" style={styles.title}>
                    {isEditing ? 'Edit EQ Preset' : 'Create EQ Preset'}
                </ThemedText>
                <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
                    <ThemedText style={styles.resetText}>Reset</ThemedText>
                </TouchableOpacity>
            </View>

            {/* Preset Name */}
            <View style={styles.nameContainer}>
                <ThemedText style={styles.label}>Preset Name</ThemedText>
                <TextInput
                    style={styles.nameInput}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter preset name..."
                    placeholderTextColor="#666"
                />
            </View>

            {/* Frequency Sliders */}
            <View style={styles.slidersContainer}>
                <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                    Frequency Bands
                </ThemedText>

                {FREQUENCY_BANDS.map((band) => (
                    <View key={band.key} style={styles.sliderRow}>
                        <View style={styles.sliderLabel}>
                            <ThemedText style={styles.frequencyLabel}>{band.label}</ThemedText>
                            <ThemedText style={styles.frequencyDesc}>{band.description}</ThemedText>
                        </View>

                        <View style={styles.sliderWrapper}>
                            <EQSlider
                                value={frequencies[band.key]}
                                onValueChange={(value) => updateFrequency(band.key, value)}
                                label={band.label}
                            />
                        </View>
                    </View>
                ))}
            </View>

            {/* Bass Boost Toggle */}
            <TouchableOpacity
                style={[styles.boostToggle, bassBoost && styles.boostActive]}
                onPress={() => setBassBoost(!bassBoost)}
            >
                <View style={styles.boostIcon}>
                    <IconSymbol name="bolt" size={24} color={bassBoost ? "#8B5CF6" : "#666"} />
                </View>
                <View style={styles.boostInfo}>
                    <ThemedText type="defaultSemiBold">Bass Boost</ThemedText>
                    <ThemedText style={styles.boostDesc}>
                        Extra low-end punch for workouts
                    </ThemedText>
                </View>
                <View style={[styles.boostIndicator, bassBoost && styles.indicatorActive]} />
            </TouchableOpacity>

            {/* Visualizer Preview */}
            <View style={styles.visualizer}>
                <ThemedText style={styles.visualizerLabel}>Preview</ThemedText>
                <View style={styles.barsContainer}>
                    {FREQUENCY_BANDS.map((band) => {
                        const height = 30 + ((frequencies[band.key] + 12) / 24) * 60;
                        return (
                            <View key={band.key} style={styles.barWrapper}>
                                <View
                                    style={[
                                        styles.bar,
                                        { height },
                                        frequencies[band.key] > 0 && styles.barPositive,
                                        frequencies[band.key] < 0 && styles.barNegative,
                                    ]}
                                />
                                <ThemedText style={styles.barLabel}>{band.label.split(' ')[0]}</ThemedText>
                            </View>
                        );
                    })}
                </View>
            </View>

            {/* Save Button */}
            <Button
                title={isEditing ? "Save Changes" : "Create Preset"}
                onPress={handleSave}
                style={styles.saveButton}
            />

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    backButton: {
        padding: 8,
    },
    title: {
        fontSize: 20,
    },
    resetButton: {
        padding: 8,
    },
    resetText: {
        color: '#8B5CF6',
    },
    nameContainer: {
        marginBottom: 24,
    },
    label: {
        color: '#A0A0A0',
        marginBottom: 8,
        fontSize: 13,
    },
    nameInput: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 16,
        color: '#FFFFFF',
        fontSize: 16,
    },
    slidersContainer: {
        marginBottom: 24,
    },
    sectionTitle: {
        marginBottom: 16,
    },
    sliderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 12,
    },
    sliderLabel: {
        width: 80,
    },
    frequencyLabel: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
    frequencyDesc: {
        color: '#666',
        fontSize: 11,
    },
    sliderWrapper: {
        flex: 1,
        marginLeft: 12,
    },
    boostToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    boostActive: {
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
    },
    boostIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#2A2A2A',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    boostInfo: {
        flex: 1,
    },
    boostDesc: {
        color: '#666',
        fontSize: 12,
        marginTop: 2,
    },
    boostIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#404040',
    },
    indicatorActive: {
        backgroundColor: '#8B5CF6',
    },
    visualizer: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
    },
    visualizerLabel: {
        color: '#666',
        fontSize: 12,
        marginBottom: 12,
        textAlign: 'center',
    },
    barsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 100,
    },
    barWrapper: {
        alignItems: 'center',
    },
    bar: {
        width: 24,
        backgroundColor: '#404040',
        borderRadius: 4,
        marginBottom: 8,
    },
    barPositive: {
        backgroundColor: '#8B5CF6',
    },
    barNegative: {
        backgroundColor: '#EF4444',
    },
    barLabel: {
        color: '#666',
        fontSize: 10,
    },
    saveButton: {
        marginTop: 8,
    },
});
