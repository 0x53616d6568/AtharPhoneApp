/**
 * Family community state — the single React boundary over the typed adapter.
 * Screens read the snapshot and call actions; no screen talks to storage or to
 * a fetch URL directly.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { familyClient } from './client';
import type {
  CreateFamilyPostInput,
  FamilyAccessStatus,
  FamilyCommunityClient,
  FamilyNetworkState,
  FamilyPreferences,
  FamilyReportInput,
  FamilyRequestInput,
  FamilySnapshot,
} from './types';

type FamilyValue = {
  snapshot: FamilySnapshot | null;
  loading: boolean;
  client: FamilyCommunityClient;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  requestAccess: (input: FamilyRequestInput) => Promise<void>;
  respondToInformation: (input: FamilyRequestInput) => Promise<void>;
  setDemoAccess: (status: FamilyAccessStatus) => Promise<void>;
  createPost: (input: CreateFamilyPostInput) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  addComment: (postId: string, body: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  joinGroup: (groupId: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  acceptRequest: (requestId: string) => Promise<string>;
  declineRequest: (requestId: string) => Promise<void>;
  requestConversation: (memberId: string, note?: string) => Promise<void>;
  sendMessage: (
    conversationId: string,
    input: { body: string; clientMessageId: string },
  ) => Promise<void>;
  setConversationFlags: (
    conversationId: string,
    patch: { muted?: boolean; archived?: boolean },
  ) => Promise<void>;
  leaveConversation: (conversationId: string) => Promise<void>;
  report: (input: FamilyReportInput) => Promise<void>;
  block: (memberId: string) => Promise<void>;
  unblock: (memberId: string) => Promise<void>;
  setPreferences: (patch: Partial<FamilyPreferences>) => Promise<void>;
  setNetwork: (network: FamilyNetworkState) => Promise<void>;
  resetDemo: () => Promise<void>;
};

const FamilyContext = createContext<FamilyValue | null>(null);

export function FamilyProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<FamilySnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const unsubscribe = familyClient.subscribe(() => {
      if (alive) setSnapshot(familyClient.getSnapshot());
    });
    void familyClient.init().then((next) => {
      if (!alive) return;
      setSnapshot(next);
      setLoading(false);
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const setDemoAccess = useCallback(async (status: FamilyAccessStatus) => {
    await familyClient.setDemoAccess(status);
  }, []);

  const acceptRequest = useCallback(async (requestId: string) => {
    const conversation = await familyClient.acceptConversationRequest(requestId);
    return conversation.id;
  }, []);

  const value = useMemo<FamilyValue>(
    () => ({
      snapshot,
      loading,
      client: familyClient,
      signIn: async () => {
        await familyClient.signIn();
      },
      signOut: async () => {
        await familyClient.signOut();
      },
      requestAccess: async (input) => {
        await familyClient.requestAccess(input);
      },
      respondToInformation: async (input) => {
        await familyClient.respondToInformation(input);
      },
      setDemoAccess,
      createPost: async (input) => {
        await familyClient.createPost(input);
      },
      deletePost: async (postId) => {
        await familyClient.deletePost(postId);
      },
      addComment: async (postId, body) => {
        await familyClient.addComment(postId, body);
      },
      deleteComment: async (postId, commentId) => {
        await familyClient.deleteComment(postId, commentId);
      },
      joinGroup: async (groupId) => {
        await familyClient.requestToJoinGroup(groupId);
      },
      leaveGroup: async (groupId) => {
        await familyClient.leaveGroup(groupId);
      },
      acceptRequest,
      declineRequest: async (requestId) => {
        await familyClient.declineConversationRequest(requestId);
      },
      requestConversation: async (memberId, note) => {
        await familyClient.createConversationRequest(memberId, note);
      },
      sendMessage: async (conversationId, input) => {
        await familyClient.sendMessage(conversationId, input);
      },
      setConversationFlags: async (conversationId, patch) => {
        await familyClient.setConversationFlags(conversationId, patch);
      },
      leaveConversation: async (conversationId) => {
        await familyClient.leaveConversation(conversationId);
      },
      report: async (input) => {
        await familyClient.report(input);
      },
      block: async (memberId) => {
        await familyClient.blockMember(memberId);
      },
      unblock: async (memberId) => {
        await familyClient.unblockMember(memberId);
      },
      setPreferences: async (patch) => {
        await familyClient.setPreferences(patch);
      },
      setNetwork: async (network) => {
        await familyClient.setNetwork(network);
      },
      resetDemo: async () => {
        await familyClient.resetDemo();
      },
    }),
    [snapshot, loading, setDemoAccess, acceptRequest],
  );

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily(): FamilyValue {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('useFamily must be used inside FamilyProvider');
  return value;
}
