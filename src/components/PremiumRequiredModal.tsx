import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { ThemedText } from './themed-text';
import { Button } from './Button';
import { IconSymbol } from './ui/icon-symbol';

interface PremiumRequiredModalProps {
    visible: boolean;
    onClose: () => void;
    onContinueLimited: () => void;
}

export function PremiumRequiredModal({
    visible,
    onClose,
    onContinueLimited
}: PremiumRequiredModalProps) {

    const handleUpgrade = () => {
        // Open Spotify Premium page
        Linking.openURL('https://www.spotify.com/premium/');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Close Button */}
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <IconSymbol name="chevron.down" size={24} color="#A0A0A0" />
                    </TouchableOpacity>

                    {/* Icon */}
                    <View style={styles.iconContainer}>
                        <IconSymbol name="music.note" size={48} color="#1DB954" />
                    </View>

                    {/* Title */}
                    <ThemedText type="title" style={styles.title}>
                        Spotify Premium Required
                    </ThemedText>

                    {/* Description */}
                    <ThemedText style={styles.description}>
                        GroovX's tempo-synced workout features require Spotify Premium to control your music playback.
                    </ThemedText>

                    {/* Features List */}
                    <View style={styles.featuresList}>
                        <View style={styles.featureRow}>
                            <IconSymbol name="bolt" size={18} color="#8B5CF6" />
                            <ThemedText style={styles.featureText}>
                                AI-powered tempo matching
                            </ThemedText>
                        </View>
                        <View style={styles.featureRow}>
                            <IconSymbol name="shuffle" size={18} color="#8B5CF6" />
                            <ThemedText style={styles.featureText}>
                                Auto-queue workout tracks
                            </ThemedText>
                        </View>
                        <View style={styles.featureRow}>
                            <IconSymbol name="play.fill" size={18} color="#8B5CF6" />
                            <ThemedText style={styles.featureText}>
                                Seamless playback control
                            </ThemedText>
                        </View>
                    </View>

                    {/* Buttons */}
                    <Button
                        title="Upgrade to Premium"
                        onPress={handleUpgrade}
                        style={styles.upgradeButton}
                        textColor="#000"
                    />

                    <TouchableOpacity
                        style={styles.limitedButton}
                        onPress={onContinueLimited}
                    >
                        <ThemedText style={styles.limitedButtonText}>
                            Continue with Limited Features
                        </ThemedText>
                    </TouchableOpacity>

                    <ThemedText style={styles.disclaimer}>
                        With a free account, you can view what's playing and like tracks, but cannot control playback.
                    </ThemedText>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        backgroundColor: '#1A1A1A',
        borderRadius: 20,
        padding: 24,
        width: '100%',
        maxWidth: 360,
        alignItems: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: 16,
        right: 16,
        padding: 4,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(29, 185, 84, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 22,
        textAlign: 'center',
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        color: '#A0A0A0',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    featuresList: {
        width: '100%',
        marginBottom: 24,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    featureText: {
        fontSize: 14,
        color: '#E0E0E0',
    },
    upgradeButton: {
        backgroundColor: '#1DB954',
        width: '100%',
        marginBottom: 12,
    },
    limitedButton: {
        padding: 12,
    },
    limitedButtonText: {
        color: '#8B5CF6',
        fontSize: 14,
    },
    disclaimer: {
        fontSize: 11,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 16,
    },
});
