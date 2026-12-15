/**
 * Navigation types — one place that describes every route and its params.
 */

import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type {
  FamilyReportTargetType,
  FamilyTab,
} from '../features/family-community/types';

export type TabParamList = {
  Home: undefined;
  Register: { region?: string; q?: string; from?: string; to?: string } | undefined;
  Map: undefined;
  Candle: { martyrId?: string; martyrName?: string } | undefined;
  More: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Martyr: { id: string; name?: string };
  Monuments: { region?: string } | undefined;
  Monument: { slug: string; name?: string };
  Walk: { fromSlug?: string } | undefined;
  Scan: { code?: string } | undefined;
  Timeline: undefined;
  Testify: { martyrId?: string; martyrName?: string } | undefined;
  Track: undefined;
  Ask: undefined;
  Stats: undefined;
  Developers: undefined;
  Contribute: undefined;
  Privacy: undefined;
  Settings: undefined;

  /* ------------------------------------------- private family community */
  FamilyGate: undefined;
  FamilyAccess: undefined;
  FamilySpace: { tab?: FamilyTab } | undefined;
  FamilyComposer: { groupId?: string } | undefined;
  FamilyStory: { postId: string };
  FamilyGroup: { groupId: string };
  FamilyChat: { conversationId: string; title?: string };
  FamilyRequests: undefined;
  FamilyNewConversation: { memberId?: string } | undefined;
  FamilyReport: { targetType: FamilyReportTargetType; targetId: string };
  FamilyBlocked: undefined;
  FamilySettings: undefined;
  FamilyGuidelines: undefined;
};

export type AppNavigation = NativeStackNavigationProp<RootStackParamList>;

/** Typed navigation for stack screens; also bubbles up from tab screens. */
export function useAppNavigation(): AppNavigation {
  return useNavigation<AppNavigation>();
}
