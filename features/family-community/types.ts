/**
 * Private family community — domain types.
 *
 * These types mirror README_FAMILY_COMMUNITY.md. They describe the server's
 * access state and the objects the UI is allowed to render; they never grant
 * access on their own. The mobile client is a thin view over a typed API
 * adapter (see `client.ts`), and the demo adapter is the only implementation
 * shipped in this build.
 */

/** The access state is always decided by the server, never by the client. */
export type FamilyAccessStatus =
  | 'not_authenticated'
  | 'not_started'
  | 'pending_review'
  | 'needs_information'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'revoked';

export type FamilyAudienceType = 'verified_community' | 'group';

export type FamilyContentStatus = 'published' | 'pending_review' | 'removed';

export type FamilyJoinStatus = 'none' | 'pending' | 'joined';

export type FamilyNetworkState = 'online' | 'offline';

export type FamilyTab = 'community' | 'groups' | 'messages' | 'space';

export type FamilyReportTargetType = 'post' | 'comment' | 'message' | 'member' | 'group';

export type FamilyReasonCode =
  | 'harassment'
  | 'privacy'
  | 'impersonation'
  | 'partisan'
  | 'spam'
  | 'other';

export type FamilyMember = {
  id: string;
  displayName: string;
  /** Free-text relationship shown only inside the private area. */
  relationship?: string;
  verifiedAt?: string | null;
};

export type FamilyAccessRequest = {
  id: string;
  status: Exclude<FamilyAccessStatus, 'not_authenticated' | 'approved' | 'not_started'>;
  relationshipType: string;
  submittedAt: string;
  reference: string;
  note?: string;
  reviewerNote?: string;
};

export type FamilyAccessState = {
  status: FamilyAccessStatus;
  member: FamilyMember | null;
  request: FamilyAccessRequest | null;
};

export type FamilyComment = {
  id: string;
  author: FamilyMember;
  body: string;
  createdAt: string;
};

export type FamilyPost = {
  id: string;
  author: FamilyMember;
  body: string;
  title?: string;
  audience: {
    type: FamilyAudienceType;
    groupId?: string;
    groupName?: string;
  };
  contentNote?: string;
  createdAt: string;
  status: FamilyContentStatus;
  commentsCount: number;
  /** True when the signed-in member wrote it; used only for author controls. */
  mine?: boolean;
};

export type FamilyGroup = {
  id: string;
  name: string;
  description: string;
  rules: string[];
  joinPolicy: 'approval_required' | 'open_to_verified';
  memberCount: number;
  members: FamilyMember[];
  joinStatus: FamilyJoinStatus;
  postCount: number;
};

export type FamilyConversation = {
  id: string;
  kind: 'direct' | 'group';
  title: string;
  participants: FamilyMember[];
  lastMessage: string;
  updatedAt: string;
  unread: number;
  muted: boolean;
  archived: boolean;
  groupId?: string;
};

export type FamilyConversationRequest = {
  id: string;
  direction: 'incoming' | 'outgoing';
  from: FamilyMember;
  to?: FamilyMember;
  note?: string;
  createdAt: string;
};

export type FamilyMessageStatus = 'sending' | 'sent' | 'failed';

export type FamilyMessage = {
  id: string;
  clientMessageId: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
  status: FamilyMessageStatus;
};

export type FamilyPreferences = {
  notificationPreview: 'generic' | 'full';
  discoverable: boolean;
  push: boolean;
  groupNotifications: boolean;
};

export type FamilyBlockedMember = {
  id: string;
  displayName: string;
  blockedAt: string;
};

export type FamilyReportInput = {
  targetType: FamilyReportTargetType;
  targetId: string;
  reasonCode: FamilyReasonCode;
  details?: string;
};

export type CreateFamilyPostInput = {
  body: string;
  title?: string;
  audienceType: FamilyAudienceType;
  groupId?: string;
  contentNote?: string;
  clientRequestId: string;
};

export type FamilySnapshot = {
  access: FamilyAccessState;
  posts: FamilyPost[];
  comments: Record<string, FamilyComment[]>;
  groups: FamilyGroup[];
  conversations: FamilyConversation[];
  conversationRequests: FamilyConversationRequest[];
  messages: Record<string, FamilyMessage[]>;
  blocked: FamilyBlockedMember[];
  preferences: FamilyPreferences;
  network: FamilyNetworkState;
  /** Members the signed-in member may start a conversation with. */
  directory: FamilyMember[];
};

export type FamilyRequestInput = {
  relationshipType: string;
  note?: string;
};

/**
 * Typed adapter aligned with the backend route contract. The real
 * implementation will replace the demo client without changing the screens.
 */
export interface FamilyCommunityClient {
  init(): Promise<FamilySnapshot>;
  subscribe(listener: () => void): () => void;
  getSnapshot(): FamilySnapshot;
  signIn(): Promise<FamilyAccessState>;
  signOut(): Promise<FamilyAccessState>;
  requestAccess(input: FamilyRequestInput): Promise<FamilyAccessState>;
  respondToInformation(input: FamilyRequestInput): Promise<FamilyAccessState>;
  setDemoAccess(status: FamilyAccessStatus): Promise<FamilyAccessState>;
  createPost(input: CreateFamilyPostInput): Promise<FamilyPost>;
  deletePost(postId: string): Promise<void>;
  addComment(postId: string, body: string): Promise<FamilyComment>;
  deleteComment(postId: string, commentId: string): Promise<void>;
  requestToJoinGroup(groupId: string): Promise<void>;
  leaveGroup(groupId: string): Promise<void>;
  acceptConversationRequest(requestId: string): Promise<FamilyConversation>;
  declineConversationRequest(requestId: string): Promise<void>;
  createConversationRequest(memberId: string, note?: string): Promise<void>;
  sendMessage(
    conversationId: string,
    input: { body: string; clientMessageId: string },
  ): Promise<FamilyMessage>;
  setConversationFlags(
    conversationId: string,
    patch: { muted?: boolean; archived?: boolean },
  ): Promise<void>;
  leaveConversation(conversationId: string): Promise<void>;
  report(input: FamilyReportInput): Promise<void>;
  blockMember(memberId: string): Promise<void>;
  unblockMember(memberId: string): Promise<void>;
  setPreferences(patch: Partial<FamilyPreferences>): Promise<FamilyPreferences>;
  setNetwork(network: FamilyNetworkState): Promise<void>;
  resetDemo(): Promise<FamilySnapshot>;
}
