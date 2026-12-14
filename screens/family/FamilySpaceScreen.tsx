/**
 * The private room itself: one internal navigation with four destinations.
 * The public bottom tabs stay outside; leaving is an explicit "back to More".
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { OfflineBanner, Screen } from '../../components/ui';
import { spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { useAppNavigation } from '../../navigation/types';
import { useRoute, type RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../../navigation/types';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  PrivateGuard,
  PrivateHeader,
  PrivateNav,
} from '../../features/family-community/components/primitives';
import type { FamilyTab } from '../../features/family-community/types';
import { CommunityPanel } from './panels/CommunityPanel';
import { GroupsPanel } from './panels/GroupsPanel';
import { MessagesPanel } from './panels/MessagesPanel';
import { MySpacePanel } from './panels/MySpacePanel';

type SpaceRoute = RouteProp<RootStackParamList, 'FamilySpace'>;

const TITLES: Record<FamilyTab, string> = {
  community: 'مجتمع العائلات',
  groups: 'المجموعات',
  messages: 'الرسائل',
  space: 'مساحتي',
};

export default function FamilySpaceScreen() {
  const route = useRoute<SpaceRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot } = useFamily();
  const [tab, setTab] = useState<FamilyTab>(route.params?.tab ?? 'community');

  useEffect(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);

  const offline = snapshot?.network === 'offline';

  return (
    <Screen
      key={tab}
      header={
        <>
          <PrivateHeader
            title={TITLES[tab]}
            eyebrow="مساحة العائلات"
            subtitle="خاص — للأعضاء الموثّقين"
            onBack={() => navigation.navigate('Tabs', { screen: 'More' })}
          />
          <PrivateNav active={tab} onChange={setTab} />
        </>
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
        {tab === 'community' ? <CommunityPanel /> : null}
        {tab === 'groups' ? <GroupsPanel /> : null}
        {tab === 'messages' ? <MessagesPanel /> : null}
        {tab === 'space' ? <MySpacePanel /> : null}
      </PrivateGuard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { marginBottom: spacing.sm },
});
