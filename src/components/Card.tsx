import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { Colors } from '../constants/theme';
import { useThemeColor } from '../hooks/use-theme-color';

interface CardProps extends ViewProps {
    variant?: 'default' | 'elevated';
}

export function Card({ style, variant = 'default', children, ...rest }: CardProps) {
    const backgroundColor = useThemeColor({}, 'card');

    return (
        <View style={[styles.container, { backgroundColor }, style]} {...rest}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
    },
});
