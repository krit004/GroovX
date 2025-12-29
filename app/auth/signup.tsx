import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { useRouter } from 'expo-router';

export default function SignupScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <ThemedText style={styles.back} onPress={() => router.back()}>{'<'}</ThemedText>
                <View style={[styles.bar, { height: 40, alignSelf: 'center' }]} />
            </View>

            <ThemedText style={styles.title}>Create Your Account</ThemedText>

            <View style={styles.form}>
                <ThemedText style={styles.label}>Full Name</ThemedText>
                <Input placeholder="Enter your full name" icon="person" />

                <ThemedText style={styles.label}>Email Address</ThemedText>
                <Input placeholder="your.email@example.com" icon="envelope" keyboardType="email-address" />

                <ThemedText style={styles.label}>Phone Number</ThemedText>
                <Input placeholder="+65  1234 4567" icon="phone" keyboardType="phone-pad" />

                <ThemedText style={styles.label}>Password</ThemedText>
                <Input placeholder="........" icon="lock" secureTextEntry />

                <Button
                    title="Sign Up"
                    onPress={() => router.push('/auth/verification')}
                    style={{ marginTop: 24 }}
                />

                <ThemedText style={styles.disclaimer}>
                    A verification code will be sent to your email or phone.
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
        paddingTop: 60,
    },
    header: {
        marginBottom: 24,
    },
    back: {
        fontSize: 24,
        color: '#fff',
        marginBottom: 16,
    },
    bar: {
        width: 6,
        backgroundColor: '#8B5CF6',
        borderRadius: 3,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 32,
        alignSelf: 'center',
    },
    form: {
        gap: 16,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: -8, // Pull label closer to input since Input has margin
        marginLeft: 4,
    },
    disclaimer: {
        fontSize: 12,
        color: '#999',
        textAlign: 'center',
        marginTop: 16,
    }
});
