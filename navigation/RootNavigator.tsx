/**
 * Root navigator — bottom tabs for the five primary destinations, with a
 * native stack for detail and utility screens.
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNavigationContainerRef, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/ui';
import { colors } from '../lib/design-tokens';
import { navT } from '../lib/strings';
import { FONTS } from '../lib/fonts';
import { useLocale } from '../lib/locale';
import { useA11y } from '../lib/a11y';
import type { RootStackParamList, TabParamList } from './types';

import HomeScreen from '../screens/HomeScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MapScreen from '../screens/MapScreen';
import CandleScreen from '../screens/CandleScreen';
import MoreScreen from '../screens/MoreScreen';
import MartyrScreen from '../screens/MartyrScreen';
import MonumentsScreen from '../screens/MonumentsScreen';
import MonumentScreen from '../screens/MonumentScreen';
import WalkScreen from '../screens/WalkScreen';
import ScanScreen from '../screens/ScanScreen';
import TimelineScreen from '../screens/TimelineScreen';
import TestifyScreen from '../screens/TestifyScreen';
import TrackScreen from '../screens/TrackScreen';
import AskScreen from '../screens/AskScreen';
import StatsScreen from '../screens/StatsScreen';
import DevelopersScreen from '../screens/DevelopersScreen';
import ContributeScreen from '../screens/ContributeScreen';
import PrivacyScreen from '../screens/PrivacyScreen';
import SettingsScreen from '../screens/SettingsScreen';
import FamilyGateScreen from '../screens/family/FamilyGateScreen';
import FamilyAccessScreen from '../screens/family/FamilyAccessScreen';
import FamilySpaceScreen from '../screens/family/FamilySpaceScreen';
import FamilyComposerScreen from '../screens/family/FamilyComposerScreen';
import FamilyStoryScreen from '../screens/family/FamilyStoryScreen';
import FamilyGroupScreen from '../screens/family/FamilyGroupScreen';
import FamilyChatScreen from '../screens/family/FamilyChatScreen';
import FamilyRequestsScreen from '../screens/family/FamilyRequestsScreen';
import FamilyNewConversationScreen from '../screens/family/FamilyNewConversationScreen';
import FamilyReportScreen from '../screens/family/FamilyReportScreen';
import FamilyBlockedScreen from '../screens/family/FamilyBlockedScreen';
import FamilySettingsScreen from '../screens/family/FamilySettingsScreen';
import FamilyGuidelinesScreen from '../screens/family/FamilyGuidelinesScreen';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Home: 'home',
  Register: 'register',
  Map: 'map',
  Candle: 'candle',
  More: 'more',
};

function TabsNavigator() {
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();
  const navLabels = navT(locale);
  const TAB_LABELS: Record<keyof TabParamList, string> = {
    Home: navLabels('home'),
    Register: navLabels('register'),
    Map: navLabels('map'),
    Candle: navLabels('candle'),
    More: navLabels('more'),
  };

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.flame,
        tabBarInactiveTintColor: colors.mute,
        tabBarStyle: {
          backgroundColor: colors.panel,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: 68 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          lineHeight: 15,
          fontFamily: FONTS.sansSemiBold,
        },
        tabBarAccessibilityLabel: TAB_LABELS[route.name],
        tabBarIcon: ({ color }) => (
          <Icon name={TAB_ICONS[route.name]} size={22} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: TAB_LABELS.Home }} />
      <Tabs.Screen name="Register" component={RegisterScreen} options={{ title: TAB_LABELS.Register }} />
      <Tabs.Screen name="Map" component={MapScreen} options={{ title: TAB_LABELS.Map }} />
      <Tabs.Screen name="Candle" component={CandleScreen} options={{ title: TAB_LABELS.Candle }} />
      <Tabs.Screen name="More" component={MoreScreen} options={{ title: TAB_LABELS.More }} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { reduceMotion } = useA11y();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: reduceMotion ? 'none' : 'slide_from_left',
      }}
    >
      <Stack.Screen name="Tabs" component={TabsNavigator} />
      <Stack.Screen name="Martyr" component={MartyrScreen} />
      <Stack.Screen name="Monuments" component={MonumentsScreen} />
      <Stack.Screen name="Monument" component={MonumentScreen} />
      <Stack.Screen name="Walk" component={WalkScreen} />
      <Stack.Screen name="Scan" component={ScanScreen} />
      <Stack.Screen name="Timeline" component={TimelineScreen} />
      <Stack.Screen name="Testify" component={TestifyScreen} />
      <Stack.Screen name="Track" component={TrackScreen} />
      <Stack.Screen name="Ask" component={AskScreen} />
      <Stack.Screen name="Stats" component={StatsScreen} />
      <Stack.Screen name="Developers" component={DevelopersScreen} />
      <Stack.Screen name="Contribute" component={ContributeScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="FamilyGate" component={FamilyGateScreen} />
      <Stack.Screen name="FamilyAccess" component={FamilyAccessScreen} />
      <Stack.Screen name="FamilySpace" component={FamilySpaceScreen} />
      <Stack.Screen name="FamilyComposer" component={FamilyComposerScreen} />
      <Stack.Screen name="FamilyStory" component={FamilyStoryScreen} />
      <Stack.Screen name="FamilyGroup" component={FamilyGroupScreen} />
      <Stack.Screen name="FamilyChat" component={FamilyChatScreen} />
      <Stack.Screen name="FamilyRequests" component={FamilyRequestsScreen} />
      <Stack.Screen
        name="FamilyNewConversation"
        component={FamilyNewConversationScreen}
      />
      <Stack.Screen name="FamilyReport" component={FamilyReportScreen} />
      <Stack.Screen name="FamilyBlocked" component={FamilyBlockedScreen} />
      <Stack.Screen name="FamilySettings" component={FamilySettingsScreen} />
      <Stack.Screen name="FamilyGuidelines" component={FamilyGuidelinesScreen} />
    </Stack.Navigator>
  );
}

/** Navigation theme derived from the design tokens. */
export const appTheme: Theme = {
  dark: false,
  colors: {
    primary: colors.flame,
    background: colors.bg,
    card: colors.panel,
    text: colors.ink,
    border: colors.line,
    notification: colors.err,
  },
  fonts: {
    regular: { fontFamily: FONTS.sans, fontWeight: '400' },
    medium: { fontFamily: FONTS.sansMedium, fontWeight: '500' },
    bold: { fontFamily: FONTS.sansSemiBold, fontWeight: '600' },
    heavy: { fontFamily: FONTS.sansBold, fontWeight: '700' },
  },
};
