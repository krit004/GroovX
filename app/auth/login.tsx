import React from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function LoginScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <View style={styles.logoContainer}>
                <View style={styles.soundWave}>
                    {/* Placeholder for Sound Wave Graphic */}
                    {[1, 2, 3, 2, 1].map((h, i) => (
                        <View key={i} style={[styles.bar, { height: h * 20 }]} />
                    ))}
                </View>
                <ThemedText style={styles.logoText}>GROOV.</ThemedText>
            </View>

            <View style={styles.form}>
                <Input placeholder="Email address" icon="envelope" />
                <Input placeholder="Password" icon="lock" secureTextEntry />

                <ThemedText style={styles.forgotPass}>Forgot password?</ThemedText>

                <Button title="Log In" onPress={() => router.replace('/(tabs)')} style={{ marginTop: 20 }} />
                <Button
                    title="Sign Up"
                    variant="outline"
                    onPress={() => router.push('/auth/signup')}
                    style={{ marginTop: 12, borderColor: '#8B5CF6' }}
                />
            </View>

            <View style={styles.divider}>
                <View style={styles.line} />
                <ThemedText style={styles.orText}>or</ThemedText>
                <View style={styles.line} />
            </View>

            <View style={styles.socialButtons}>
                <Button
                    title="Continue with Apple"
                    variant="secondary"
                    style={styles.socialBtn}
                    onPress={() => { }}
                />
                <Button
                    title="Continue with Google"
                    variant="secondary"
                    style={styles.socialBtn}
                    onPress={() => { }}
                />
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
        marginBottom: 48,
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
        fontSize: 42,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    form: {
        width: '100%',
    },
    forgotPass: {
        color: '#8B5CF6',
        textAlign: 'right',
        marginTop: 8,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 32,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#333',
    },
    orText: {
        marginHorizontal: 16,
        color: '#666',
    },
    socialButtons: {
        gap: 12,
    },
    socialBtn: {
        backgroundColor: '#111',
        borderWidth: 1,
        borderColor: '#333',
    }
});
