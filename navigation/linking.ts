/**
 * Deep links: `athar://m/ATH-0001`, `athar://monuments/{slug}` and
 * `athar://q/{code}` open the matching screen, over the home tabs so that
 * "back" always leads somewhere. Register addresses use the same paths.
 */

import type { LinkingOptions } from '@react-navigation/native';
import { createURL } from 'expo-linking';
import { SITE_BASE } from '../lib/api';
import { parsePath, type AtharLink } from '../lib/links';
import type { RootStackParamList } from './types';

const screenOf = (link: AtharLink) =>
  link.kind === 'martyr'
    ? { name: 'Martyr', params: { id: link.id } }
    : link.kind === 'monument'
      ? { name: 'Monument', params: { slug: link.slug } }
      : { name: 'Scan', params: { code: link.code } };

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [createURL('/'), 'athar://', SITE_BASE],
  getStateFromPath: (path) => {
    const link = parsePath(path);
    return link ? { index: 1, routes: [{ name: 'Tabs' }, screenOf(link)] } : undefined;
  },
};
