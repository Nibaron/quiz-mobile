import React from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useTranslation } from '../i18n/useTranslation';
import { CategoryScreen } from '../screens/CategoryScreen';
import { ChangePasswordScreen } from '../screens/ChangePasswordScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { OverallLeaderboardScreen } from '../screens/OverallLeaderboardScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { useTheme } from '../theme/ThemeProvider';
import { TabBar } from './TabBar';
import type { RootParams, TabParams } from './types';

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabParams>();

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;

function Tabs() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator tabBar={renderTabBar} screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t('tabs.home') }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{ title: t('tabs.saved') }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ title: t('tabs.progress') }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: t('tabs.profile') }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { t } = useTranslation();
  const { scheme, colors } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme: Theme = {
    ...base,
    colors: {
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.brand,
      border: colors.line,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerTitleStyle: { fontFamily: 'HindSiliguri-SemiBold' },
          headerShadowVisible: false,
          headerTintColor: colors.brand,
          headerStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="Tabs"
          component={Tabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Category"
          component={CategoryScreen}
          options={({ route }) => ({ title: route.params.name })}
        />
        <Stack.Screen
          name="Quiz"
          component={QuizScreen}
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ title: t('result.crumb') }}
        />
        <Stack.Screen
          name="Leaderboard"
          component={LeaderboardScreen}
          options={{ title: t('leaderboard.label') }}
        />
        <Stack.Screen
          name="OverallLeaderboard"
          component={OverallLeaderboardScreen}
          options={{ title: t('progress.overall') }}
        />
        <Stack.Screen
          name="Practice"
          component={PracticeScreen}
          options={({ route }) => ({
            title:
              'mistakes' in route.params
                ? t('practice.mistakesTitle')
                : t('practice.title'),
          })}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{ title: t('profile.edit') }}
        />
        <Stack.Screen
          name="ChangePassword"
          component={ChangePasswordScreen}
          options={{ title: t('profile.passwordTitle') }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
