// Theme and design system for GymTracker

export const colors = {
    // Primary gradient colors
    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#7C3AED',

    // Secondary accent
    secondary: '#06B6D4',
    secondaryLight: '#22D3EE',

    // Background colors (dark theme)
    background: '#0F0F1A',
    backgroundLight: '#1A1A2E',
    backgroundCard: '#16162A',

    // Surface colors
    surface: '#252547',
    surfaceLight: '#2D2D5A',

    // Text colors
    text: '#FFFFFF',
    textSecondary: '#A0A0C0',
    textMuted: '#6B7280',

    // Status colors
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',

    // Gradient arrays
    gradientPrimary: ['#8B5CF6', '#06B6D4'] as const,
    gradientSecondary: ['#EC4899', '#8B5CF6'] as const,
    gradientSuccess: ['#10B981', '#06B6D4'] as const,
    gradientCard: ['rgba(139, 92, 246, 0.1)', 'rgba(6, 182, 212, 0.1)'] as const,
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
};

export const typography = {
    h1: {
        fontSize: 32,
        fontWeight: '700' as const,
        lineHeight: 40,
    },
    h2: {
        fontSize: 24,
        fontWeight: '600' as const,
        lineHeight: 32,
    },
    h3: {
        fontSize: 20,
        fontWeight: '600' as const,
        lineHeight: 28,
    },
    body: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 24,
    },
    bodySmall: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 20,
    },
    caption: {
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 16,
    },
};

export const shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 4,
    },
    lg: {
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.44,
        shadowRadius: 10.32,
        elevation: 8,
    },
};

export const categoryColors: Record<string, string> = {
    Chest: '#EF4444',
    Back: '#3B82F6',
    Shoulders: '#F59E0B',
    Arms: '#8B5CF6',
    Legs: '#10B981',
    Core: '#EC4899',
    Cardio: '#06B6D4',
    Other: '#6B7280',
};

export const categoryEmojis: Record<string, string> = {
    Chest: '💪',
    Back: '🔙',
    Shoulders: '🎯',
    Arms: '💪',
    Legs: '🦵',
    Core: '🔥',
    Cardio: '🏃',
    Other: '🏋️',
};
