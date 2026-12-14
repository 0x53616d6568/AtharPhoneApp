/**
 * The same typefaces as the web register, loaded as native TTF files:
 *   Reem Kufi  — display, drawn from the Kufic inscriptions of Kairouan
 *   Readex Pro — Arabic + Latin text, designed for long reading
 *   Aref Ruqaa — Ruqaa hand, for the epigraph
 *
 * React Native has no CSS font stacks, so each weight is its own family and
 * `resolveFont` maps a variant + weight to the right loaded face.
 */

import {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  ReadexPro_700Bold,
} from '@expo-google-fonts/readex-pro';
import { ReemKufi_500Medium, ReemKufi_700Bold } from '@expo-google-fonts/reem-kufi';
import { ArefRuqaa_400Regular } from '@expo-google-fonts/aref-ruqaa';
import AtharWordmark from '../assets/fonts/athar-wordmark.ttf';
import Cinzel600 from '../assets/fonts/cinzel-600.ttf';

export const FONT_ASSETS = {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  ReadexPro_700Bold,
  ReemKufi_500Medium,
  ReemKufi_700Bold,
  ArefRuqaa_400Regular,
  AtharWordmark,
  Cinzel_600SemiBold: Cinzel600,
};

export const FONTS = {
  sans: 'ReadexPro_400Regular',
  sansMedium: 'ReadexPro_500Medium',
  sansSemiBold: 'ReadexPro_600SemiBold',
  sansBold: 'ReadexPro_700Bold',
  displayMedium: 'ReemKufi_500Medium',
  display: 'ReemKufi_700Bold',
  hand: 'ArefRuqaa_400Regular',
  wordmark: 'AtharWordmark',
  cinzel: 'Cinzel_600SemiBold',
} as const;

export function resolveFont(display: boolean, weight?: string | number): string {
  const value = Number(weight) || 400;
  if (display) return value >= 600 ? FONTS.display : FONTS.displayMedium;
  if (value >= 700) return FONTS.sansBold;
  if (value >= 600) return FONTS.sansSemiBold;
  if (value >= 500) return FONTS.sansMedium;
  return FONTS.sans;
}
