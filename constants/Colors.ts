/**
 * Connect HR App Colors - Youthful & Modern
 * Primary: Vibrant Purple Gradient
 * Secondary: Energetic Pink Gradient
 */

const primaryColor = '#cd3d56'; // Indigo-500
const primaryLight = '#8b5cf6'; // Violet-500
const secondaryColor = '#483a8e'; // Pink-500
const secondaryLight = '#483a8e'; // Pink-400
const accentColor = '#06b6d4'; // Cyan-500
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#1f2937',
    background: '#fafafa',
    tint: primaryColor,
    icon: '#6b7280',
    tabIconDefault: '#9ca3af',
    tabIconSelected: primaryColor,
    primary: primaryColor,
    primaryLight: primaryLight,
    secondary: secondaryColor,
    secondaryLight: secondaryLight,
    accent: accentColor,
    cardBackground: '#ffffff',
    cardBackgroundSecondary: '#f8fafc',
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    success: '#10b981',
    successLight: '#34d399',
    warning: '#f59e0b',
    warningLight: '#fbbf24',
    error: '#ef4444',
    errorLight: '#f87171',
    info: '#3b82f6',
    infoLight: '#60a5fa',
    textSecondary: '#6b7280',
    // Gradient colors
    gradientPrimary: [primaryColor, primaryLight],
    gradientSecondary: [secondaryColor, secondaryLight],
    gradientSuccess: ['#10b981', '#34d399'],
    gradientWarning: ['#f59e0b', '#fbbf24'],
    gradientError: ['#ef4444', '#f87171'],
    gradientInfo: ['#3b82f6', '#60a5fa'],
    gradientAccent: [accentColor, '#0891b2'],
  },
  dark: {
    text: '#f9fafb',
    background: '#111827',
    tint: tintColorDark,
    icon: '#9ca3af',
    tabIconDefault: '#6b7280',
    tabIconSelected: tintColorDark,
    primary: primaryColor,
    primaryLight: primaryLight,
    secondary: secondaryColor,
    secondaryLight: secondaryLight,
    accent: accentColor,
    cardBackground: '#1f2937',
    cardBackgroundSecondary: '#374151',
    border: '#374151',
    borderLight: '#4b5563',
    success: '#10b981',
    successLight: '#34d399',
    warning: '#f59e0b',
    warningLight: '#fbbf24',
    error: '#ef4444',
    errorLight: '#f87171',
    info: '#3b82f6',
    infoLight: '#60a5fa',
    textSecondary: '#9ca3af',
    // Gradient colors
    gradientPrimary: [primaryColor, primaryLight],
    gradientSecondary: [secondaryColor, secondaryLight],
    gradientSuccess: ['#10b981', '#34d399'],
    gradientWarning: ['#f59e0b', '#fbbf24'],
    gradientError: ['#ef4444', '#f87171'],
    gradientInfo: ['#3b82f6', '#60a5fa'],
    gradientAccent: [accentColor, '#0891b2'],
  },
};
