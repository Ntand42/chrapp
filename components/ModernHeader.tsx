import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ModernHeaderProps {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    onBackPress?: () => void;
    rightIcon?: string;
    onRightPress?: () => void;
    gradient?: boolean;
}

export default function ModernHeader({
    title,
    subtitle,
    showBackButton = false,
    onBackPress,
    rightIcon,
    onRightPress,
    gradient = true,
}: ModernHeaderProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const HeaderContent = () => (
        <View style={styles.headerContent}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Top Row */}
            <View style={styles.topRow}>
                {showBackButton ? (
                    <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
                        <IconSymbol name="chevron.left" size={24} color="white" />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.spacer} />
                )}

                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{title}</Text>
                    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>

                {rightIcon ? (
                    <TouchableOpacity style={styles.rightButton} onPress={onRightPress}>
                        <IconSymbol name={rightIcon} size={24} color="white" />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.spacer} />
                )}
            </View>
        </View>
    );

    if (gradient) {
        return (
            <LinearGradient
                colors={colors.gradientPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.container}
            >
                <SafeAreaView edges={['top']}>
                    <HeaderContent />
                </SafeAreaView>
            </LinearGradient>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.primary }]}>
            <SafeAreaView edges={['top']}>
                <HeaderContent />
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingBottom: 20,
    },
    headerContent: {
        paddingHorizontal: 20,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 60,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rightButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    spacer: {
        width: 40,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        textAlign: 'center',
        marginTop: 2,
    },
});
