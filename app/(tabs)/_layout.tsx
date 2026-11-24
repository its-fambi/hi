import React, { useState } from 'react';
import { Tabs } from 'expo-router';
import { Home, Shirt, Sparkles, User, Users, Settings, Home as HomeFilled, Shirt as ShirtFilled, Sparkles as SparklesFilled, User as UserFilled, Users as UsersFilled, Settings as SettingsFilled } from 'lucide-react-native';
import { colors } from '../../constants/colors';
import { MotionTabBar } from '../../components/motion/MotionTabBar';

export default function TabLayout() {
  const [activeTab, setActiveTab] = useState('index');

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
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.key}
          name={tab.key}
          options={{
            tabBarButton: () => (
              <MotionTabBar
                tabs={tabs}
                activeTab={activeTab}
                onTabPress={(key) => setActiveTab(key)}
                variant="floating"
                style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}
              />
            )
          }}
        />
      ))}
    </Tabs>
  );
}
