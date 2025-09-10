import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';

interface GradientBackgroundProps {
    children: React.ReactNode;
    colors?: string[];
    style?: ViewStyle;
    start?: { x: number; y: number };
    end?: { x: number; y: number };
}

export default function GradientBackground({
    children,
    colors,
    style,
    start = { x: 0, y: 0 },
    end = { x: 1, y: 1 }
}: GradientBackgroundProps) {
    const colorScheme = useColorScheme();
    const defaultColors = Colors[colorScheme ?? 'light'].gradientPrimary;

    return (
        <LinearGradient
            colors={colors || defaultColors}
            start={start}
            end={end}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
