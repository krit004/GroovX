import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TouchableOpacityProps } from 'react-native';
import { ThemedText } from './themed-text';
import { Colors } from '../constants/theme';
import { useColorScheme } from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline';
    style?: ViewStyle;
    textColor?: string;
}

export function Button({ title, variant = 'primary', style, textColor, ...rest }: ButtonProps) {
    const theme = useColorScheme() ?? 'light';
    const colors = Colors[theme];

    const getBackgroundColor = () => {
        switch (variant) {
            case 'primary':
                return colors.primary;
            case 'secondary':
                return colors.card;
            case 'outline':
                return 'transparent';
            default:
                return colors.primary;
        }
    };

    const getTextColor = () => {
        if (textColor) return textColor;

        switch (variant) {
            case 'primary':
                return '#FFFFFF';
            case 'secondary':
                return colors.text;
            case 'outline':
                return colors.primary;
            default:
                return '#FFFFFF';
        }
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                { backgroundColor: getBackgroundColor() },
                variant === 'outline' && { borderWidth: 1, borderColor: colors.primary },
                style,
            ]}
            activeOpacity={0.8}
            {...rest}
        >
            <ThemedText type="defaultSemiBold" style={{ color: getTextColor() }}>
                {title}
            </ThemedText>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 50,
        borderRadius: 12, // Modern rounded corners
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        width: '100%',
    },
});
