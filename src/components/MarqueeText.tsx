import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, View, StyleSheet, LayoutChangeEvent } from 'react-native';

interface MarqueeTextProps {
    text: string;
    style?: any;
    speed?: number; // pixels per second
    containerWidth?: number;
}

export function MarqueeText({ text, style, speed = 30, containerWidth }: MarqueeTextProps) {
    const [textWidth, setTextWidth] = useState(0);
    const [containerWidthState, setContainerWidthState] = useState(containerWidth || 0);
    const translateX = useRef(new Animated.Value(0)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);

    const shouldAnimate = textWidth > containerWidthState;

    useEffect(() => {
        if (shouldAnimate && containerWidthState > 0) {
            // Reset position
            translateX.setValue(0);

            // Calculate animation duration based on text width and speed
            const distance = textWidth + 50; // Add gap
            const duration = (distance / speed) * 1000;

            // Start looping animation with a delay
            const startAnimation = () => {
                animationRef.current = Animated.sequence([
                    Animated.delay(2000), // Wait before starting
                    Animated.timing(translateX, {
                        toValue: -textWidth - 30,
                        duration: duration,
                        useNativeDriver: true,
                    }),
                    Animated.timing(translateX, {
                        toValue: 0,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ]);

                Animated.loop(animationRef.current).start();
            };

            startAnimation();

            return () => {
                if (animationRef.current) {
                    translateX.stopAnimation();
                }
            };
        } else {
            translateX.setValue(0);
        }
    }, [shouldAnimate, textWidth, containerWidthState, speed]);

    const handleTextLayout = (e: LayoutChangeEvent) => {
        setTextWidth(e.nativeEvent.layout.width);
    };

    const handleContainerLayout = (e: LayoutChangeEvent) => {
        if (!containerWidth) {
            setContainerWidthState(e.nativeEvent.layout.width);
        }
    };

    return (
        <View
            style={styles.container}
            onLayout={handleContainerLayout}
        >
            <Animated.View
                style={[
                    styles.textWrapper,
                    { transform: [{ translateX }] },
                ]}
            >
                <Text
                    style={style}
                    onLayout={handleTextLayout}
                    numberOfLines={1}
                >
                    {text}
                </Text>
                {shouldAnimate && (
                    <Text style={[style, styles.duplicateText]} numberOfLines={1}>
                        {text}
                    </Text>
                )}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        flex: 1,
    },
    textWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    duplicateText: {
        marginLeft: 50, // Gap between repeated text
    },
});
