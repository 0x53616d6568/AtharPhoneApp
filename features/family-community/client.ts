/**
 * The one place that decides which family-community adapter is active.
 * The real API client will be added here; screens import only this factory.
 */

import { DemoFamilyCommunityClient } from './mock';
import type { FamilyCommunityClient } from './types';

let shared: FamilyCommunityClient | null = null;

export function createFamilyClient(): FamilyCommunityClient {
  if (!shared) shared = new DemoFamilyCommunityClient();
  return shared;
}

export const familyClient = createFamilyClient();
