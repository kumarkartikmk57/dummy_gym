// Navigation configuration
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { HomeScreen, LogWorkoutScreen, HistoryScreen } from './screens';
import { colors, spacing, typography } from './theme';

const Tab = createBottomTabNavigator();

interface TabIconProps {
    focused: boolean;
    icon: string;
    label: string;
}

const TabIcon: React.FC<TabIconProps> = ({ focused, icon, label }) => (
    <View style={styles.tabItem}>
        <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{icon}</Text>
        <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
);

export const Navigation: React.FC = () => {
    return (
        <NavigationContainer>
            <Tab.Navigator
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: styles.tabBar,
                    tabBarShowLabel: false,
                }}
            >
                <Tab.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon focused={focused} icon="🏠" label="Home" />
                        ),
                    }}
                />
                <Tab.Screen
                    name="Log"
                    component={LogWorkoutScreen}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon focused={focused} icon="📝" label="Log" />
                        ),
                    }}
                />
                <Tab.Screen
                    name="History"
                    component={HistoryScreen}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon focused={focused} icon="📊" label="History" />
                        ),
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: colors.backgroundLight,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        height: Platform.OS === 'ios' ? 85 : 65,
        paddingTop: spacing.sm,
        paddingBottom: Platform.OS === 'ios' ? spacing.lg : spacing.sm,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabIcon: {
        fontSize: 24,
        marginBottom: 2,
    },
    tabIconActive: {
        transform: [{ scale: 1.1 }],
    },
    tabLabel: {
        ...typography.caption,
        color: colors.textMuted,
    },
    tabLabelActive: {
        color: colors.primary,
        fontWeight: '600',
    },
});
