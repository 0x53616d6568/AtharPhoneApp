/**
 * The private room itself — modelled on Messenger, which most Tunisian
 * families already know: the chat list is home, search and three simple
 * filters sit on top, composing is always at hand, and the community
 * feed and your own space are one tap away instead of a tab bar to learn.
 *
 * Views: chats (default) · community · my space. Leaving the space goes
 * back to Home, never to the More tab.
 */

import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OfflineBanner, Screen } from '../../components/ui';
import { colors, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useAppNavigation } from '../../navigation/types';
import { useRoute, type RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../../navigation/types';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  Monogram,
  PrivateGuard,
  PrivateHeader,
} from '../../features/family-community/components/primitives';
import type { FamilyTab } from '../../features/family-community/types';
import { CommunityPanel } from './panels/CommunityPanel';
import { MessagesPanel } from './panels/MessagesPanel';
import { MySpacePanel } from './panels/MySpacePanel';

type SpaceRoute = RouteProp<RootStackParamList, 'FamilySpace'>;
type SpaceView = 'chats' | 'community' | 'myspace';

function tabToView(tab?: FamilyTab): SpaceView {
  if (tab === 'community') return 'community';
  if (tab === 'space') return 'myspace';
  return 'chats';
}

const TITLES: Record<SpaceView, string> = {
  chats: 'المحادثات',
  community: 'مجتمع العائلات',
  myspace: 'مساحتي',
};

export default function FamilySpaceScreen() {
  const route = useRoute<SpaceRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot } = useFamily();
  const [view, setView] = useState<SpaceView>(() => tabToView(route.params?.tab));

  // Another screen can ask for a tab while this one is already open.
  const [asked, setAsked] = useState(route.params);
  if (asked !== route.params) {
    setAsked(route.params);
    if (route.params?.tab) setView(tabToView(route.params.tab));
  }

  const offline = snapshot?.network === 'offline';
  const memberName = snapshot?.access.member?.displayName;

  return (
    <Screen
      key={view}
      scroll={view !== 'chats'}
      contentStyle={view === 'chats' ? styles.chatsBody : undefined}
      header={
        <PrivateHeader
          title={TITLES[view]}
          eyebrow="مساحة العائلات"
          onBack={
            view === 'chats'
              ? () => navigation.navigate('Tabs', { screen: 'Home' })
              : () => setView('chats')
          }
          right={
            view === 'chats' && memberName ? (
              <Pressable
                onPress={() => setView('myspace')}
                accessibilityRole="button"
                accessibilityLabel={translate('مساحتي', locale)}
                hitSlop={8}
                style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
              >
                <Monogram name={memberName} size={40} tone="soft" />
              </Pressable>
            ) : undefined
          }
        />
      }
    >
      {offline ? (
        <View style={styles.banner}>
          <OfflineBanner
            text={
              locale === 'ar'
                ? 'أنت غير متصل. يمكنك القراءة، لكن الإرسال والطلبات تحتاج اتصالاً. لا تُحفظ المساحة في ذاكرة تخزين عامة.'
                : undefined
            }
          />
        </View>
      ) : null}

      <PrivateGuard>
        {view === 'chats' ? (
          <MessagesPanel onOpenCommunity={() => setView('community')} />
        ) : view === 'community' ? (
          <CommunityPanel />
        ) : (
          <MySpacePanel />
        )}
      </PrivateGuard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chatsBody: { flex: 1 },
  banner: { marginBottom: spacing.sm },
  avatarButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 2,
  },
  pressed: { opacity: 0.78 },
});
