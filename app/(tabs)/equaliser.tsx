import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, View, Switch, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useThemeColor } from '@/hooks/use-theme-color';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import { StorageService, EQPreset } from '@/services/StorageService';

// Built-in presets
const BUILT_IN_PRESETS: EQPreset[] = [
    {
        id: 'beast-mode',
        name: 'Beast Mode',
        frequencies: { hz60: 6, hz230: 4, hz910: 0, hz3600: 2, hz14000: 4 },
        bassBoost: true,
        isCustom: false,
    },
    {
        id: 'tunnel-vision',
        name: 'Tunnel Vision',
        frequencies: { hz60: -2, hz230: 0, hz910: 4, hz3600: 6, hz14000: 4 },
        bassBoost: false,
        isCustom: false,
    },
    {
        id: 'pulse-reactor',
        name: 'Pulse Reactor',
        frequencies: { hz60: 4, hz230: 6, hz910: 2, hz3600: 0, hz14000: 2 },
        bassBoost: true,
        isCustom: false,
    },
    {
        id: 'flow-state',
        name: 'Flow State',
        frequencies: { hz60: 0, hz230: 2, hz910: 0, hz3600: -2, hz14000: -2 },
        bassBoost: false,
        isCustom: false,
    },
];

const PRESET_DESCRIPTIONS: Record<string, { desc: string; type: string }> = {
    'beast-mode': { desc: 'Punchy kick, clear vocals, bright energy.', type: 'Heavy lifting' },
    'tunnel-vision': { desc: 'Removes muddiness, sharp focus on detail.', type: 'Focused sets' },
    'pulse-reactor': { desc: 'Warm body + rhythmic drive.', type: 'HIIT, cardio' },
    'flow-state': { desc: 'Smooth, non-fatiguing.', type: 'Long sessions' },
};

export default function EqualiserScreen() {
    const backgroundColor = useThemeColor({}, 'background');
    const router = useRouter();

    const [activePresetId, setActivePresetId] = useState<string | null>('beast-mode');
    const [customPresets, setCustomPresets] = useState<EQPreset[]>([]);
    const [bassBoostEnabled, setBassBoostEnabled] = useState(true);

    useEffect(() => {
        loadPresets();
    }, []);

    const loadPresets = async () => {
        const saved = await StorageService.getEQPresets();
        setCustomPresets(saved);

        const activeId = await StorageService.getActiveEQ();
        if (activeId) {
            setActivePresetId(activeId);

            // Check if active preset has bass boost
            const allPresets = [...BUILT_IN_PRESETS, ...saved];
            const active = allPresets.find(p => p.id === activeId);
            if (active) {
                setBassBoostEnabled(active.bassBoost);
            }
        }
    };

    const handleSelectPreset = async (preset: EQPreset) => {
        setActivePresetId(preset.id);
        setBassBoostEnabled(preset.bassBoost);
        await StorageService.setActiveEQ(preset.id);
    };

    const handleBassBoostToggle = async (value: boolean) => {
        setBassBoostEnabled(value);
        // In a real app, this would apply to the current EQ settings
    };

    const handleEditPreset = (preset: EQPreset) => {
        router.push(`/equalizer/edit-eq?id=${preset.id}`);
    };

    const handleCreateNew = () => {
        router.push('/equalizer/edit-eq');
    };

    const handleDeletePreset = async (id: string) => {
        await StorageService.deleteEQPreset(id);
        loadPresets();

        if (activePresetId === id) {
            setActivePresetId('beast-mode');
            await StorageService.setActiveEQ('beast-mode');
        }
    };

    const renderPresetCard = (preset: EQPreset, isBuiltIn: boolean) => {
        const isActive = activePresetId === preset.id;
        const info = isBuiltIn ? PRESET_DESCRIPTIONS[preset.id] : null;

        return (
            <TouchableOpacity
                key={preset.id}
                onPress={() => handleSelectPreset(preset)}
                onLongPress={() => !isBuiltIn && handleEditPreset(preset)}
                activeOpacity={0.7}
            >
                <Card style={[
                    styles.presetCard,
                    isActive && styles.activePreset
                ]}>
                    <View style={styles.presetHeader}>
                        <ThemedText type="defaultSemiBold" style={{ marginBottom: 8 }}>
                            {preset.name}
                        </ThemedText>
                        {!isBuiltIn && (
                            <TouchableOpacity
                                onPress={() => handleDeletePreset(preset.id)}
                                style={styles.deleteButton}
                            >
                                <IconSymbol name="ellipsis" size={16} color="#666" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* EQ Bars Visual */}
                    <View style={styles.barsContainer}>
                        {Object.values(preset.frequencies).map((value, index) => {
                            const height = 10 + ((value + 12) / 24) * 30;
                            return (
                                <View
                                    key={index}
                                    style={[
                                        styles.bar,
                                        { height },
                                        isActive && styles.activeBar,
                                    ]}
                                />
                            );
                        })}
                    </View>

                    {info ? (
                        <>
                            <ThemedText style={styles.presetDesc}>
                                {info.desc}
                            </ThemedText>
                            <ThemedText style={styles.presetType}>
                                Best for: {info.type}
                            </ThemedText>
                        </>
                    ) : (
                        <ThemedText style={styles.presetDesc}>
                            Custom preset • Long press to edit
                        </ThemedText>
                    )}

                    {isActive && (
                        <View style={styles.activeBadge}>
                            <ThemedText style={styles.activeBadgeText}>Active</ThemedText>
                        </View>
                    )}
                </Card>
            </TouchableOpacity>
        );
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor }]}>
            <View style={styles.header}>
                <ThemedText type="title">Equaliser</ThemedText>
            </View>

            {/* Bass Boost Toggle */}
            <Card style={styles.bassCard}>
                <View style={styles.bassInfo}>
                    <IconSymbol name="bolt" size={20} color="#8B5CF6" />
                    <ThemedText type="defaultSemiBold" style={{ marginLeft: 8 }}>
                        Bass Boost
                    </ThemedText>
                </View>
                <Switch
                    value={bassBoostEnabled}
                    onValueChange={handleBassBoostToggle}
                    trackColor={{ false: '#767577', true: '#8B5CF6' }}
                    thumbColor={'#f4f3f4'}
                />
            </Card>

            {/* Built-in Presets */}
            <ThemedText type="subtitle" style={styles.sectionTitle}>
                Workout Presets
            </ThemedText>
            <View style={styles.grid}>
                {BUILT_IN_PRESETS.map(preset => renderPresetCard(preset, true))}
            </View>

            {/* Custom Presets */}
            {customPresets.length > 0 && (
                <>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                        My Presets
                    </ThemedText>
                    <View style={styles.customList}>
                        {customPresets.map(preset => renderPresetCard(preset, false))}
                    </View>
                </>
            )}

            {/* Create New Button */}
            <Button
                title="+ Create Custom EQ"
                variant="outline"
                style={styles.createButton}
                onPress={handleCreateNew}
            />

            <View style={{ height: 100 }} />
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
        alignItems: 'center',
        marginBottom: 20,
    },
    bassCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        paddingVertical: 16,
    },
    bassInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        marginBottom: 16,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    customList: {
        marginBottom: 16,
    },
    presetCard: {
        width: '100%',
        marginBottom: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'transparent',
        position: 'relative',
    },
    activePreset: {
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
    },
    presetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    deleteButton: {
        padding: 4,
    },
    barsContainer: {
        flexDirection: 'row',
        height: 40,
        alignItems: 'flex-end',
        gap: 4,
        marginBottom: 8,
    },
    bar: {
        width: 8,
        backgroundColor: '#404040',
        borderRadius: 2,
    },
    activeBar: {
        backgroundColor: '#22C55E',
    },
    presetDesc: {
        fontSize: 11,
        color: '#A0A0A0',
        marginBottom: 4,
        lineHeight: 14,
    },
    presetType: {
        fontSize: 10,
        color: '#687076',
    },
    activeBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#8B5CF6',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    activeBadgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '600',
    },
    createButton: {
        marginTop: 8,
    },
});
