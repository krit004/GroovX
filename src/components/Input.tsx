import { TextInput, StyleSheet, View, TextInputProps } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

export type InputProps = TextInputProps & {
    icon?: React.ComponentProps<typeof IconSymbol>['name'];
};

export function Input({ style, icon, ...rest }: InputProps) {
    const color = useThemeColor({}, 'text');
    const placeholderColor = '#666'; // Dark gray placeholder

    return (
        <View style={styles.container}>
            {icon && (
                <View style={styles.iconContainer}>
                    <IconSymbol name={icon} size={20} color="#666" />
                </View>
            )}
            <TextInput
                style={[
                    styles.input,
                    { color, paddingLeft: icon ? 48 : 16 },
                    style
                ]}
                placeholderTextColor={placeholderColor}
                cursorColor="#8B5CF6"
                {...rest}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
        position: 'relative',
        justifyContent: 'center',
    },
    input: {
        height: 50,
        backgroundColor: '#111', // Slightly lighter than black background
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        fontSize: 16,
        paddingHorizontal: 16,
    },
    iconContainer: {
        position: 'absolute',
        left: 16,
        zIndex: 1,
        justifyContent: 'center',
        height: '100%',
    },
});
