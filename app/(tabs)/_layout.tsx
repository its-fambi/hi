import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Home, Shirt, Sparkles, User, Users, Settings, Home as HomeFilled, Shirt as ShirtFilled, Sparkles as SparklesFilled, User as UserFilled, Users as UsersFilled, Settings as SettingsFilled } from 'lucide-react-native';
import { colors } from '../../constants/colors';

export default function TabLayout() {
  const [activeTab, setActiveTab] = useState('index');
  const router = useRouter();
  const { route } = useRouter();

  // Sync activeTab with current route
  useEffect(() => {
    const currentRoute = route.name;
    setActiveTab(currentRoute.replace('/', ''));
  }, [route.name]);

  const tabs = [
    { key: 'index', label: 'Home', icon: <Home color={colors.text.tertiary} size={24} />, activeIcon: <HomeFilled color={colors.interactive.primary} size={24} /> },
    { key: 'closet', label: 'Closet', icon: <Shirt color={colors.text.tertiary} size={24} />, activeIcon: <ShirtFilled color={colors.interactive.primary} size={24} /> },
    { key: 'roulette', label: 'Roulette', icon: <Sparkles color={colors.text.tertiary} size={24} />, activeIcon: <SparklesFilled color={colors.interactive.primary} size={24} /> },
    { key: 'friends', label: 'Friends', icon: <Users color={colors.text.tertiary} size={24} />, activeIcon: <UsersFilled color={colors.interactive.primary} size={24} /> },
    { key: 'profile', label: 'Profile', icon: <User color={colors.text.tertiary} size={24} />, activeIcon: <UserFilled color={colors.interactive.primary} size={24} /> },
    { key: 'settings', label: 'Settings', icon: <Settings color={colors.text.tertiary} size={24} />, activeIcon: <SettingsFilled color={colors.interactive.primary} size={24} /> },
  ];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: 'transparent' },
        tabBarShowLabel: false,
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.key}
          name={tab.key}
          options={{
            tabBarButton: (props: any) => (
              <TouchableOpacity
                style={styles.tabButton}
                activeOpacity={0.7}
                onPress={() => {
                  setActiveTab(tab.key);
                  router.push(`/(tabs)/${tab.key}`);
                }}
              >
                {props.focused ? tab.activeIcon : tab.icon}
              </TouchableOpacity>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabButton: {
    width: 60,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
});