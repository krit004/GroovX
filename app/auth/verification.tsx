import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { useRouter } from 'expo-router';
import { StorageService } from '@/services/StorageService';

export default function VerificationScreen() {
    const router = useRouter();
    const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
    const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
    const [resending, setResending] = useState(false);

    const handleFinish = async () => {
        // Save profile logic here
        await StorageService.saveSettings({ profile_setup: true });
        router.replace('/(tabs)');
    };

    const handleResendCode = () => {
        setResending(true);
        // Simulate sending code
        setTimeout(() => {
            setResending(false);
            Alert.alert('Code Sent', 'A new verification code has been sent to your email.');
        }, 1500);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.header}>
                <ThemedText style={styles.back} onPress={() => router.back()}>{'<'}</ThemedText>
                <ThemedText style={styles.headerTitle}>Verification</ThemedText>
            </View>

            <View style={styles.section}>
                <ThemedText style={styles.sectionTitle}>Verification Code</ThemedText>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Input placeholder="----" style={{ flex: 1, textAlign: 'center', letterSpacing: 8 }} keyboardType="number-pad" />
                    <Button
                        title={resending ? "Sending..." : "Resend Code"}
                        variant="outline"
                        onPress={handleResendCode}
                        style={{ width: 120, borderColor: '#333' }}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <ThemedText style={styles.sectionTitle}>Personal Details</ThemedText>

                <ThemedText style={styles.label}>Age</ThemedText>
                <Input placeholder="e.g., 28" keyboardType="number-pad" />

                <ThemedText style={styles.label}>Weight</ThemedText>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <Input placeholder="e.g., 70" keyboardType="number-pad" style={{ flex: 1 }} />
                    <View style={styles.toggle}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, unit === 'kg' && styles.activeToggle]}
                            onPress={() => setUnit('kg')}
                        >
                            <ThemedText style={{ fontSize: 12, fontWeight: 'bold' }}>kg</ThemedText>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, unit === 'lb' && styles.activeToggle]}
                            onPress={() => setUnit('lb')}
                        >
                            <ThemedText style={{ fontSize: 12, fontWeight: 'bold' }}>lb</ThemedText>
                        </TouchableOpacity>
                    </View>
                </View>

                <ThemedText style={styles.label}>Height</ThemedText>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <Input placeholder="e.g., 175" keyboardType="number-pad" style={{ flex: 1 }} />
                    <View style={styles.toggle}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, heightUnit === 'cm' && styles.activeToggle]}
                            onPress={() => setHeightUnit('cm')}
                        >
                            <ThemedText style={{ fontSize: 12, fontWeight: 'bold' }}>cm</ThemedText>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, heightUnit === 'ft' && styles.activeToggle]}
                            onPress={() => setHeightUnit('ft')}
                        >
                            <ThemedText style={{ fontSize: 12, fontWeight: 'bold' }}>ft/in</ThemedText>
                        </TouchableOpacity>
                    </View>
                </View>

                <ThemedText style={styles.label}>Gender</ThemedText>
                <View style={styles.dropdown}>
                    <ThemedText style={{ color: '#999' }}>Select your gender</ThemedText>
                    <ThemedText>▼</ThemedText>
                </View>

                <ThemedText style={styles.label}>Favorite Music Genre</ThemedText>
                <View style={styles.dropdown}>
                    <ThemedText style={{ color: '#999' }}>Choose a genre</ThemedText>
                    <ThemedText>▼</ThemedText>
                </View>
            </View>

            <Button title="Finish" onPress={handleFinish} style={{ marginTop: 24 }} />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        padding: 24,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
    },
    back: {
        fontSize: 24,
        color: '#fff',
        marginRight: 24,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    toggle: {
        flexDirection: 'row',
        backgroundColor: '#1E1E1E',
        borderRadius: 8,
        height: 50, // Match input height
        marginBottom: 16,
    },
    toggleBtn: {
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        minWidth: 50,
    },
    activeToggle: {
        backgroundColor: '#8B5CF6',
    },
    dropdown: {
        height: 50,
        backgroundColor: '#111',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    }
});
