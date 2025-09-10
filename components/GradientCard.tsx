import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';

interface GradientCardProps {
    children: React.ReactNode;
    colors?: string[];
    style?: ViewStyle;
    onPress?: () => void;
    start?: { x: number; y: number };
    end?: { x: number; y: number };
    borderRadius?: number;
    padding?: number;
}

export default function GradientCard({
    children,
    colors,
    style,
    onPress,
    start = { x: 0, y: 0 },
    end = { x: 1, y: 1 },
    borderRadius = 16,
    padding = 20,
}: GradientCardProps) {
    const colorScheme = useColorScheme();
    const defaultColors = Colors[colorScheme ?? 'light'].gradientPrimary;

    const cardStyle = [
        styles.card,
        {
            borderRadius,
            padding,
        },
        style,
    ];

    const CardContent = () => (
        <LinearGradient
            colors={colors || defaultColors}
            start={start}
            end={end}
            style={cardStyle}
        >
            {children}
        </LinearGradient>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
                <CardContent />
            </TouchableOpacity>
        );
    }

    return <CardContent />;
}

const styles = StyleSheet.create({
    card: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
});
