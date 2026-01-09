import React from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BlurView } from 'expo-blur';
import { Haptic } from '@/hooks/useHaptics';
import { INTENSITY_CONFIGS } from '@/services/MusicEngine';

interface IntensityModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectIntensity: (level: 'low' | 'medium' | 'high') => void;
}

export function IntensityModal({ visible, onClose, onSelectIntensity }: IntensityModalProps) {
    const handleSelect = async (level: 'low' | 'medium' | 'high') => {
        await Haptic.medium();
        onSelectIntensity(level);
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={styles.modalContent}>
                            <ThemedText type="subtitle" style={styles.title}>Select Your Mood</ThemedText>
                            <ThemedText style={styles.subtitle}>Smart tempo-matching will sync music BPM to your pace.</ThemedText>

                            <TouchableOpacity style={[styles.option, styles.low]} onPress={() => handleSelect('low')}>
                                <View style={styles.iconContainer}><IconSymbol name="speed" size={24} color="#fff" /></View>
                                <View>
                                    <ThemedText type="defaultSemiBold">Relaxing / Warmup</ThemedText>
                                    <ThemedText style={styles.bpm}>{INTENSITY_CONFIGS.low.bpmRange.min}-{INTENSITY_CONFIGS.low.bpmRange.max} BPM</ThemedText>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.option, styles.medium]} onPress={() => handleSelect('medium')}>
                                <View style={styles.iconContainer}><IconSymbol name="bolt" size={24} color="#fff" /></View>
                                <View>
                                    <ThemedText type="defaultSemiBold">Steady Pace</ThemedText>
                                    <ThemedText style={styles.bpm}>{INTENSITY_CONFIGS.medium.bpmRange.min}-{INTENSITY_CONFIGS.medium.bpmRange.max} BPM</ThemedText>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.option, styles.high]} onPress={() => handleSelect('high')}>
                                <View style={styles.iconContainer}><IconSymbol name="flame.fill" size={24} color="#fff" /></View>
                                <View>
                                    <ThemedText type="defaultSemiBold">High Intensity</ThemedText>
                                    <ThemedText style={styles.bpm}>{INTENSITY_CONFIGS.high.bpmRange.min}+ BPM</ThemedText>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        backgroundColor: '#1E1E1E',
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#A0A0A0',
        marginBottom: 24,
        textAlign: 'center',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        backgroundColor: '#2A2A2A',
        borderWidth: 1,
        borderColor: '#333',
    },
    low: {
        borderColor: '#4ade80', // Green border hint
    },
    medium: {
        borderColor: '#facc15', // Yellow border hint
    },
    high: {
        borderColor: '#ef4444', // Red border hint
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    bpm: {
        fontSize: 12,
        color: '#A0A0A0',
    }
});
