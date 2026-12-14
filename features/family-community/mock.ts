/**
 * Demo adapter for the private family community (UI-only task).
 *
 * Everything in this file is synthetic. It is the only implementation in the
 * build and is deliberately isolated: when the real API lands, a second
 * `FamilyCommunityClient` implementation replaces `createFamilyClient()` and no
 * screen changes. No access decision is ever made here for production — the
 * demo control that walks through access states exists only to review the UI.
 */

import { storage } from '../../lib/storage';
import type {
  CreateFamilyPostInput,
  FamilyAccessState,
  FamilyAccessStatus,
  FamilyBlockedMember,
  FamilyComment,
  FamilyCommunityClient,
  FamilyConversation,
  FamilyConversationRequest,
  FamilyGroup,
  FamilyMember,
  FamilyMessage,
  FamilyNetworkState,
  FamilyPost,
  FamilyPreferences,
  FamilyReportInput,
  FamilyRequestInput,
  FamilySnapshot,
} from './types';

export const DEMO_MODE = true;
export const ME_ID = 'm-salma';

/** Typed error the screens switch on; never shows a raw server message. */
export class FamilyApiError extends Error {
  constructor(
    public code: 'ACCESS_REQUIRED' | 'OFFLINE' | 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT',
    message: string,
  ) {
    super(message);
    this.name = 'FamilyApiError';
  }
}

export function isFamilyApiError(error: unknown, code?: FamilyApiError['code']): boolean {
  return error instanceof FamilyApiError && (!code || error.code === code);
}

const STORAGE_KEY = 'family-community-demo-v2';
const delay = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms));

let sequence = 0;
function newId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}`;
}

function iso(daysAgo: number, hour: number, minute: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

const member = (
  id: string,
  displayName: string,
  relationship?: string,
  verifiedAt = iso(40, 10, 0),
): FamilyMember => ({ id, displayName, relationship, verifiedAt });

const SALMA = member(ME_ID, 'سلمى بن عمر', 'أخت الشهيد');
const MOUNIA = member('m-mounia', 'منية العياري', 'أمّ الشهيد');
const HEDI = member('m-hedi', 'Hédi Trabelsi', 'أخ');
const FATMA = member('m-fatma', 'فاطمة الزهراء بن صالح', 'ابنة العم');
const KARIM = member('m-karim', 'Karim Jelassi', 'ابن الأخ');
const NOUR = member('m-nour', 'Nour Ben Romdhane', 'أخت');
const LEILA = member('m-leila', 'أ. ليلى الماجري', 'مشرفة المجتمع');
const ZIED = member('m-zied', 'Zied Ben Amor', 'عضو سابق');

const GROUPS: FamilyGroup[] = [
  {
    id: 'g-tunis',
    name: 'عائلات تونس الكبرى',
    description:
      'مساحة هادئة لعائلات العاصمة والضواحي: مواعيد اللقاء، تنظيم أيام الذكرى، وتنسيق الزيارات إلى النصب القريبة.',
    rules: [
      'لا تُنشر تفاصيل خاصة بعائلة أخرى دون إذنها.',
      'لا نقاش حزبي أو دعوة سياسية داخل المجموعة.',
      'الإشراف مشترك، ويمكن الإبلاغ عن أيّ مشاركة بسرّية تامّة.',
    ],
    joinPolicy: 'approval_required',
    memberCount: 12,
    members: [SALMA, MOUNIA, HEDI, FATMA, KARIM, LEILA],
    joinStatus: 'joined',
    postCount: 9,
  },
  {
    id: 'g-women',
    name: 'ذاكرة النساء',
    description:
      'مجموعة للنساء في العائلات: الذاكرة اليومية، الصور العائلية، والحكايات التي لا تجد مكاناً في السجل الرسمي.',
    rules: [
      'المجموعة للنساء فقط، والانضمام بموافقة المشرفة.',
      'لا تُشارك صورة شخص آخر دون موافقته.',
      'الاستماع قبل الردّ: لكلّ عائلة روايتها.',
    ],
    joinPolicy: 'approval_required',
    memberCount: 8,
    members: [SALMA, MOUNIA, FATMA, NOUR, LEILA],
    joinStatus: 'joined',
    postCount: 5,
  },
  {
    id: 'g-interior',
    name: 'عائلات الجهات الداخلية',
    description:
      'تنسيق السفر المشترك إلى المحطات التذكارية في القصرين وسيدي بوزيد والجهات المجاورة، ومشاركة أخبار المواعيد.',
    rules: [
      'لا تُنشر أرقام الهواتف أو العناوين في المشاركات.',
      'التنسيق للسفر عبر مشرفي المجموعة فقط.',
      'تُحترم خصوصية كلّ عائلة في ما تختار مشاركته.',
    ],
    joinPolicy: 'approval_required',
    memberCount: 21,
    members: [HEDI, KARIM, LEILA, NOUR],
    joinStatus: 'none',
    postCount: 14,
  },
];

const POSTS: FamilyPost[] = [
  {
    id: 'p-garden',
    author: SALMA,
    title: 'حديقة صغيرة بجانب البيت',
    body:
      'زرعنا في الحديقة الصغيرة شجرة زيتون في ذكرى أخي. لم تكن هناك كلمات كثيرة، فقط نحن وأمّي والماء. صارت الشجرة الآن بحجم الطفل الذي كان. أحبّ أن أجلس تحتها في المساء.',
    audience: { type: 'verified_community' },
    contentNote: 'حديث عن الفقد قد يكون صعباً على بعض العائلات.',
    createdAt: iso(0, 9, 20),
    status: 'pending_review',
    commentsCount: 0,
    mine: true,
  },
  {
    id: 'p-mounia',
    author: MOUNIA,
    body:
      'صباح الخير للجميع. وجدت اليوم في دفتر قديم قصاصة بخطّ ابني، كتب فيها أسماء أصدقائه. لم أعرف أن أرميها. تركتها في العلبة مع الصور. هل يحتفظ أحدكم بأشياء صغيرة كهذه؟',
    audience: { type: 'verified_community' },
    createdAt: iso(1, 8, 45),
    status: 'published',
    commentsCount: 2,
  },
  {
    id: 'p-hedi',
    author: HEDI,
    body:
      'Merci à celles et ceux qui sont venus dimanche. La visite était simple, sans discours. C’est exactement ce dont nous avions besoin. Si d’autres familles veulent se joindre la prochaine fois, écrivez-moi ici.',
    audience: { type: 'group', groupId: 'g-tunis', groupName: 'عائلات تونس الكبرى' },
    createdAt: iso(2, 19, 10),
    status: 'published',
    commentsCount: 3,
  },
  {
    id: 'p-fatma',
    author: FATMA,
    body:
      'أراجع صور العائلة لأختار ما يمكن أن يبقى. بعض الصور فيها وجوه أخرى لا أعرف إن كانت توافق على الظهور. سألت واحدة منهنّ هذا الأسبوع، وقالت إنّها تفضّل ألّا تُنشر. احترمت ذلك، ووضعت الصورة جانباً.',
    audience: { type: 'group', groupId: 'g-women', groupName: 'ذاكرة النساء' },
    contentNote: 'يتضمّن حديثاً عن الصور والموافقة.',
    createdAt: iso(3, 16, 30),
    status: 'published',
    commentsCount: 1,
  },
  {
    id: 'p-karim',
    author: KARIM,
    body:
      'سؤال عملي: هل ينظّم أحد منكم زيارة مشتركة إلى النصب في الذكرى القادمة؟ يمكنني التنسيق مع الجهة، لكن أفضّل أن نتفق أولاً على يوم يناسب أكبر عدد من العائلات.',
    audience: { type: 'verified_community' },
    createdAt: iso(4, 11, 5),
    status: 'published',
    commentsCount: 0,
  },
  {
    id: 'p-nour',
    author: NOUR,
    body:
      'أمّي تحفظ أغنية كانت تغنّيها لها جدّتي. سجّلتها بصوتها، ولا أريد نشرها خارج العائلة. أشاركها هنا لأنّني أعرف أنّكنّ ستفهمن لماذا هي مهمّة.',
    audience: { type: 'group', groupId: 'g-women', groupName: 'ذاكرة النساء' },
    createdAt: iso(6, 21, 0),
    status: 'published',
    commentsCount: 2,
  },
  {
    id: 'p-older',
    author: LEILA,
    body:
      'تذكير: يوم الأحد القادم لقاء مفتوح في مقرّ المؤسسة من العاشرة صباحاً إلى الواحدة. لا حاجة لتسجيل مسبق. من تفضّل الحضور عن بُعد يمكنها أن تطلب الرابط من إحدى المشرفات.',
    audience: { type: 'verified_community' },
    createdAt: iso(9, 12, 15),
    status: 'published',
    commentsCount: 1,
  },
];

const COMMENTS: Record<string, FamilyComment[]> = {
  'p-mounia': [
    {
      id: 'c-1',
      author: FATMA,
      body: 'أحتفظ أنا أيضاً بورقة صغيرة في محفظتي. لا أعرف لماذا، لكنّها تطمئنني.',
      createdAt: iso(1, 10, 5),
    },
    {
      id: 'c-2',
      author: MOUNIA,
      body: 'شكراً فاطمة. سأتركها إذاً كما هي، من دون أن أحاول ترتيبها.',
      createdAt: iso(1, 10, 40),
    },
  ],
  'p-hedi': [
    {
      id: 'c-3',
      author: KARIM,
      body: 'Merci Hédi. Je viendrai la prochaine fois avec ma mère.',
      createdAt: iso(2, 20, 0),
    },
    {
      id: 'c-4',
      author: SALMA,
      body: 'كانت زيارة هادئة فعلاً. شكراً على التنظيم.',
      createdAt: iso(2, 21, 15),
    },
    {
      id: 'c-5',
      author: LEILA,
      body: 'أترك رابط المواعيد في مجموعة تونس الكبرى كلّ شهر.',
      createdAt: iso(2, 22, 0),
    },
  ],
  'p-fatma': [
    {
      id: 'c-6',
      author: NOUR,
      body: 'قرار صحيح. الموافقة أهمّ من الصورة.',
      createdAt: iso(3, 18, 0),
    },
  ],
  'p-nour': [
    {
      id: 'c-7',
      author: MOUNIA,
      body: 'حفظ الله والدتك. الصوت يبقى أقرب من الصورة أحياناً.',
      createdAt: iso(6, 21, 30),
    },
    {
      id: 'c-8',
      author: FATMA,
      body: 'شكراً لأنّك شاركتنا الثقة، لا التسجيل.',
      createdAt: iso(6, 22, 10),
    },
  ],
  'p-older': [
    {
      id: 'c-9',
      author: MOUNIA,
      body: 'سأحضر إن شاء الله.',
      createdAt: iso(8, 9, 0),
    },
  ],
};

const CONVERSATIONS: FamilyConversation[] = [
  {
    id: 'cv-mounia',
    kind: 'direct',
    title: 'منية العياري',
    participants: [SALMA, MOUNIA],
    lastMessage: 'نلتقي يوم الأحد إذاً. خذي وقتك.',
    updatedAt: iso(1, 18, 25),
    unread: 1,
    muted: false,
    archived: false,
  },
  {
    id: 'cv-tunis',
    kind: 'group',
    title: 'عائلات تونس الكبرى',
    participants: [SALMA, MOUNIA, HEDI, FATMA, KARIM, LEILA],
    lastMessage: 'Hédi: La prochaine visite sera le 21, à 10h.',
    updatedAt: iso(2, 20, 45),
    unread: 0,
    muted: true,
    archived: false,
    groupId: 'g-tunis',
  },
];

const MESSAGES: Record<string, FamilyMessage[]> = {
  'cv-mounia': [
    {
      id: 'msg-1',
      clientMessageId: 'seed-1',
      conversationId: 'cv-mounia',
      senderId: MOUNIA.id,
      senderName: MOUNIA.displayName,
      body: 'مساء الخير يا سلمى. هل أنت بخير؟',
      createdAt: iso(3, 17, 10),
      status: 'sent',
    },
    {
      id: 'msg-2',
      clientMessageId: 'seed-2',
      conversationId: 'cv-mounia',
      senderId: SALMA.id,
      senderName: SALMA.displayName,
      body: 'مساء النور. نعم، الحمد لله. كنت أراجع الصور.',
      createdAt: iso(3, 17, 18),
      status: 'sent',
    },
    {
      id: 'msg-3',
      clientMessageId: 'seed-3',
      conversationId: 'cv-mounia',
      senderId: MOUNIA.id,
      senderName: MOUNIA.displayName,
      body: 'وجدت صورة له في يوم عيد. أرسلها لك إن أردت، لكن ليس الآن. أحتاج أن أنظر إليها وحدي قليلاً.',
      createdAt: iso(1, 18, 2),
      status: 'sent',
    },
    {
      id: 'msg-4',
      clientMessageId: 'seed-4',
      conversationId: 'cv-mounia',
      senderId: SALMA.id,
      senderName: SALMA.displayName,
      body: 'خذي وقتك. لا شيء يستعجل. أنا هنا متى أردت.',
      createdAt: iso(1, 18, 12),
      status: 'sent',
    },
    {
      id: 'msg-5',
      clientMessageId: 'seed-5',
      conversationId: 'cv-mounia',
      senderId: MOUNIA.id,
      senderName: MOUNIA.displayName,
      body: 'نلتقي يوم الأحد إذاً. خذي وقتك.',
      createdAt: iso(1, 18, 25),
      status: 'sent',
    },
  ],
  'cv-tunis': [
    {
      id: 'msg-6',
      clientMessageId: 'seed-6',
      conversationId: 'cv-tunis',
      senderId: LEILA.id,
      senderName: LEILA.displayName,
      body: 'تذكير: اللقاء الشهري يوم الأحد في العاشرة. من يحتاج مواصلات يراسلني.',
      createdAt: iso(3, 9, 0),
      status: 'sent',
    },
    {
      id: 'msg-7',
      clientMessageId: 'seed-7',
      conversationId: 'cv-tunis',
      senderId: HEDI.id,
      senderName: HEDI.displayName,
      body: 'Je peux passer prendre deux personnes à Bab Saadoun.',
      createdAt: iso(2, 20, 30),
      status: 'sent',
    },
    {
      id: 'msg-8',
      clientMessageId: 'seed-8',
      conversationId: 'cv-tunis',
      senderId: HEDI.id,
      senderName: HEDI.displayName,
      body: 'La prochaine visite sera le 21, à 10h.',
      createdAt: iso(2, 20, 45),
      status: 'sent',
    },
  ],
};

const CONVERSATION_REQUESTS: FamilyConversationRequest[] = [
  {
    id: 'cr-hedi',
    direction: 'incoming',
    from: HEDI,
    note: 'أودّ أن أتحدّث معك عن ترتيب الزيارة القادمة، إن كان ذلك مناسباً.',
    createdAt: iso(0, 8, 10),
  },
];

const BLOCKED: FamilyBlockedMember[] = [
  {
    id: ZIED.id,
    displayName: ZIED.displayName,
    blockedAt: iso(12, 14, 0),
  },
];

const PREFERENCES: FamilyPreferences = {
  notificationPreview: 'generic',
  discoverable: false,
  push: true,
  groupNotifications: true,
};

const DIRECTORY: FamilyMember[] = [MOUNIA, HEDI, FATMA, KARIM, NOUR, LEILA];

function signedOut(): FamilyAccessState {
  return { status: 'not_authenticated', member: null, request: null };
}

function demoAccess(status: FamilyAccessStatus): FamilyAccessState {
  if (status === 'approved') {
    return { status, member: SALMA, request: null };
  }
  if (status === 'suspended' || status === 'revoked') {
    return {
      status,
      member: SALMA,
      request: {
        id: 'req-demo',
        status: status === 'revoked' ? 'revoked' : 'suspended',
        relationshipType: 'أخت الشهيد',
        submittedAt: iso(30, 9, 0),
        reference: 'ATH-FAM-2401',
        reviewerNote:
          status === 'revoked'
            ? 'انتهت العضوية بناءً على طلب العائلة. لا يمكن استعمال المساحة.'
            : 'العضوية موقوفة مؤقتاً. تواصل مع المؤسسة إن كان ذلك خطأ.',
      },
    };
  }
  if (status === 'rejected') {
    return {
      status,
      member: null,
      request: {
        id: 'req-demo',
        status: 'rejected',
        relationshipType: 'قريب',
        submittedAt: iso(30, 9, 0),
        reference: 'ATH-FAM-2401',
        reviewerNote: 'لم نتمكّن من التحقّق من الصلة بالوثائق المتوفّرة. يمكنك التواصل مع المؤسسة.',
      },
    };
  }
  if (status === 'needs_information') {
    return {
      status,
      member: null,
      request: {
        id: 'req-demo',
        status: 'needs_information',
        relationshipType: 'أخت الشهيد',
        submittedAt: iso(4, 9, 0),
        reference: 'ATH-FAM-2401',
        reviewerNote: 'نحتاج إلى توضيح الصلة بالشهيد، أو اسم الشخص الذي يمكن للمؤسسة التواصل معه.',
      },
    };
  }
  if (status === 'pending_review') {
    return {
      status,
      member: null,
      request: {
        id: 'req-demo',
        status: 'pending_review',
        relationshipType: 'أخت الشهيد',
        submittedAt: iso(1, 9, 0),
        reference: 'ATH-FAM-2401',
      },
    };
  }
  return { status: 'not_started', member: null, request: null };
}

function seedSnapshot(): FamilySnapshot {
  return {
    access: signedOut(),
    posts: POSTS,
    comments: COMMENTS,
    groups: GROUPS,
    conversations: CONVERSATIONS,
    conversationRequests: CONVERSATION_REQUESTS,
    messages: MESSAGES,
    blocked: BLOCKED,
    preferences: PREFERENCES,
    network: 'online',
    directory: DIRECTORY,
  };
}

function clone(snapshot: FamilySnapshot): FamilySnapshot {
  return JSON.parse(JSON.stringify(snapshot)) as FamilySnapshot;
}

/**
 * In-memory + AsyncStorage adapter. The snapshot is the demo's server: screens
 * never mutate it directly, and every mutation goes through a method that will
 * have a real HTTP counterpart later.
 */
export class DemoFamilyCommunityClient implements FamilyCommunityClient {
  private snapshot: FamilySnapshot = seedSnapshot();
  private listeners = new Set<() => void>();
  private ready: Promise<void> | null = null;

  getSnapshot(): FamilySnapshot {
    return this.snapshot;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async init(): Promise<FamilySnapshot> {
    if (!this.ready) {
      this.ready = storage.get<FamilySnapshot>(STORAGE_KEY).then((saved) => {
        if (saved && saved.access && Array.isArray(saved.posts)) {
          this.snapshot = { ...seedSnapshot(), ...saved };
        }
      });
    }
    await this.ready;
    return this.snapshot;
  }

  private commit(next: FamilySnapshot): FamilySnapshot {
    this.snapshot = next;
    void storage.set(STORAGE_KEY, next);
    this.listeners.forEach((listener) => listener());
    return next;
  }

  private verified(): FamilyAccessState {
    if (this.snapshot.access.status !== 'approved') {
      throw new FamilyApiError('ACCESS_REQUIRED', 'Family access is required');
    }
    return this.snapshot.access;
  }

  private online(): void {
    if (this.snapshot.network === 'offline') {
      throw new FamilyApiError('OFFLINE', 'The device is offline');
    }
  }

  async signIn(): Promise<FamilyAccessState> {
    await delay(320);
    const access = demoAccess('not_started');
    this.commit({ ...this.snapshot, access });
    return access;
  }

  async signOut(): Promise<FamilyAccessState> {
    await delay(180);
    const access = signedOut();
    this.commit({ ...this.snapshot, access });
    return access;
  }

  async requestAccess(input: FamilyRequestInput): Promise<FamilyAccessState> {
    await delay(620);
    if (input.relationshipType.trim().length < 2) {
      throw new FamilyApiError('VALIDATION', 'Relationship is required');
    }
    const request = {
      id: newId('req'),
      status: 'pending_review' as const,
      relationshipType: input.relationshipType.trim(),
      submittedAt: new Date().toISOString(),
      reference: `ATH-FAM-${Math.floor(1000 + Math.random() * 9000)}`,
      note: input.note?.trim() || undefined,
    };
    const access: FamilyAccessState = { status: 'pending_review', member: null, request };
    this.commit({ ...this.snapshot, access });
    return access;
  }

  async respondToInformation(input: FamilyRequestInput): Promise<FamilyAccessState> {
    await delay(620);
    const current = this.snapshot.access.request;
    if (!current) throw new FamilyApiError('CONFLICT', 'No request to update');
    const request = {
      ...current,
      status: 'pending_review' as const,
      relationshipType: input.relationshipType.trim() || current.relationshipType,
      note: input.note?.trim() || current.note,
      reviewerNote: undefined,
    };
    const access: FamilyAccessState = { status: 'pending_review', member: null, request };
    this.commit({ ...this.snapshot, access });
    return access;
  }

  /** Demo only: walks the UI through server-side states. Never shipped. */
  async setDemoAccess(status: FamilyAccessStatus): Promise<FamilyAccessState> {
    await delay(120);
    const access = demoAccess(status);
    this.commit({ ...this.snapshot, access });
    return access;
  }

  async createPost(input: CreateFamilyPostInput): Promise<FamilyPost> {
    const access = this.verified();
    this.online();
    await delay(700);
    const body = input.body.trim();
    if (body.length < 10) throw new FamilyApiError('VALIDATION', 'Story is too short');
    if (input.audienceType === 'group') {
      const group = this.snapshot.groups.find((item) => item.id === input.groupId);
      if (!group || group.joinStatus !== 'joined') {
        throw new FamilyApiError('ACCESS_REQUIRED', 'Group membership required');
      }
    }
    const post: FamilyPost = {
      id: newId('p'),
      author: access.member ?? SALMA,
      title: input.title?.trim() || undefined,
      body,
      audience:
        input.audienceType === 'group'
          ? {
              type: 'group',
              groupId: input.groupId,
              groupName: this.snapshot.groups.find((item) => item.id === input.groupId)?.name,
            }
          : { type: 'verified_community' },
      contentNote: input.contentNote?.trim() || undefined,
      createdAt: new Date().toISOString(),
      status: 'pending_review',
      commentsCount: 0,
      mine: true,
    };
    this.commit({ ...this.snapshot, posts: [post, ...this.snapshot.posts] });
    return post;
  }

  async deletePost(postId: string): Promise<void> {
    this.verified();
    await delay(280);
    const post = this.snapshot.posts.find((item) => item.id === postId);
    if (!post || !post.mine) throw new FamilyApiError('ACCESS_REQUIRED', 'Not your story');
    this.commit({
      ...this.snapshot,
      posts: this.snapshot.posts.filter((item) => item.id !== postId),
    });
  }

  async addComment(postId: string, body: string): Promise<FamilyComment> {
    const access = this.verified();
    this.online();
    await delay(380);
    const text = body.trim();
    if (!text) throw new FamilyApiError('VALIDATION', 'Empty comment');
    const comment: FamilyComment = {
      id: newId('c'),
      author: access.member ?? SALMA,
      body: text,
      createdAt: new Date().toISOString(),
    };
    const comments = {
      ...this.snapshot.comments,
      [postId]: [...(this.snapshot.comments[postId] ?? []), comment],
    };
    this.commit({
      ...this.snapshot,
      comments,
      posts: this.snapshot.posts.map((post) =>
        post.id === postId ? { ...post, commentsCount: post.commentsCount + 1 } : post,
      ),
    });
    return comment;
  }

  async deleteComment(postId: string, commentId: string): Promise<void> {
    this.verified();
    await delay(220);
    const list = this.snapshot.comments[postId] ?? [];
    const target = list.find((item) => item.id === commentId);
    if (!target || target.author.id !== ME_ID) {
      throw new FamilyApiError('ACCESS_REQUIRED', 'Not your comment');
    }
    this.commit({
      ...this.snapshot,
      comments: { ...this.snapshot.comments, [postId]: list.filter((item) => item.id !== commentId) },
      posts: this.snapshot.posts.map((post) =>
        post.id === postId
          ? { ...post, commentsCount: Math.max(0, post.commentsCount - 1) }
          : post,
      ),
    });
  }

  async requestToJoinGroup(groupId: string): Promise<void> {
    this.verified();
    this.online();
    await delay(520);
    this.commit({
      ...this.snapshot,
      groups: this.snapshot.groups.map((group) =>
        group.id === groupId ? { ...group, joinStatus: 'pending' } : group,
      ),
    });
  }

  async leaveGroup(groupId: string): Promise<void> {
    this.verified();
    await delay(320);
    this.commit({
      ...this.snapshot,
      groups: this.snapshot.groups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              joinStatus: 'none',
              memberCount: Math.max(0, group.memberCount - 1),
            }
          : group,
      ),
    });
  }

  async acceptConversationRequest(requestId: string): Promise<FamilyConversation> {
    const access = this.verified();
    await delay(360);
    const request = this.snapshot.conversationRequests.find((item) => item.id === requestId);
    if (!request) throw new FamilyApiError('NOT_FOUND', 'Request not found');
    if (request.direction !== 'incoming') {
      throw new FamilyApiError('ACCESS_REQUIRED', 'Only the recipient can accept');
    }
    const conversation: FamilyConversation = {
      id: newId('cv'),
      kind: 'direct',
      title: request.from.displayName,
      participants: [access.member ?? SALMA, request.from],
      lastMessage: '',
      updatedAt: new Date().toISOString(),
      unread: 0,
      muted: false,
      archived: false,
    };
    this.commit({
      ...this.snapshot,
      conversations: [conversation, ...this.snapshot.conversations],
      conversationRequests: this.snapshot.conversationRequests.filter(
        (item) => item.id !== requestId,
      ),
      messages: { ...this.snapshot.messages, [conversation.id]: [] },
    });
    return conversation;
  }

  async declineConversationRequest(requestId: string): Promise<void> {
    this.verified();
    await delay(260);
    this.commit({
      ...this.snapshot,
      conversationRequests: this.snapshot.conversationRequests.filter(
        (item) => item.id !== requestId,
      ),
    });
  }

  async createConversationRequest(memberId: string, note?: string): Promise<void> {
    this.verified();
    this.online();
    await delay(420);
    const person = this.snapshot.directory.find((item) => item.id === memberId);
    if (!person) throw new FamilyApiError('NOT_FOUND', 'Member not found');
    if (this.snapshot.blocked.some((item) => item.id === memberId)) {
      throw new FamilyApiError('CONFLICT', 'Member is blocked');
    }
    if (this.snapshot.conversationRequests.some((item) => item.from.id === memberId)) {
      throw new FamilyApiError('CONFLICT', 'Request already pending');
    }
    if (this.snapshot.conversations.some((item) => item.kind === 'direct' && item.title === person.displayName)) {
      throw new FamilyApiError('CONFLICT', 'Conversation already exists');
    }
    const request: FamilyConversationRequest = {
      id: newId('cr'),
      direction: 'outgoing',
      from: SALMA,
      to: person,
      note: note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    this.commit({
      ...this.snapshot,
      conversationRequests: [request, ...this.snapshot.conversationRequests],
    });
  }

  async sendMessage(
    conversationId: string,
    input: { body: string; clientMessageId: string },
  ): Promise<FamilyMessage> {
    this.verified();
    const body = input.body.trim();
    if (!body) throw new FamilyApiError('VALIDATION', 'Empty message');
    const conversation = this.snapshot.conversations.find((item) => item.id === conversationId);
    if (!conversation) throw new FamilyApiError('NOT_FOUND', 'Conversation not found');
    if (conversation.archived) throw new FamilyApiError('CONFLICT', 'Conversation is archived');

    const existing = (this.snapshot.messages[conversationId] ?? []).find(
      (item) => item.clientMessageId === input.clientMessageId,
    );
    if (existing?.status === 'sent') return existing;

    const optimistic: FamilyMessage = existing ?? {
      id: newId('msg'),
      clientMessageId: input.clientMessageId,
      conversationId,
      senderId: ME_ID,
      senderName: SALMA.displayName,
      body,
      createdAt: new Date().toISOString(),
      status: 'sending',
    };

    const withSending = existing
      ? { ...optimistic, status: 'sending' as const }
      : optimistic;
    const list = this.snapshot.messages[conversationId] ?? [];
    const nextList = existing
      ? list.map((item) => (item.id === existing.id ? withSending : item))
      : [...list, withSending];
    this.commit({
      ...this.snapshot,
      messages: { ...this.snapshot.messages, [conversationId]: nextList },
    });

    await delay(620);

    if (this.snapshot.network === 'offline') {
      this.commit({
        ...this.snapshot,
        messages: {
          ...this.snapshot.messages,
          [conversationId]: nextList.map((item) =>
            item.id === withSending.id ? { ...item, status: 'failed' } : item,
          ),
        },
      });
      throw new FamilyApiError('OFFLINE', 'The device is offline');
    }

    const sent: FamilyMessage = { ...withSending, status: 'sent' };
    this.commit({
      ...this.snapshot,
      messages: {
        ...this.snapshot.messages,
        [conversationId]: nextList.map((item) => (item.id === sent.id ? sent : item)),
      },
      conversations: this.snapshot.conversations.map((item) =>
        item.id === conversationId
          ? { ...item, lastMessage: body, updatedAt: sent.createdAt, unread: 0 }
          : item,
      ),
    });
    return sent;
  }

  async setConversationFlags(
    conversationId: string,
    patch: { muted?: boolean; archived?: boolean },
  ): Promise<void> {
    this.verified();
    await delay(180);
    this.commit({
      ...this.snapshot,
      conversations: this.snapshot.conversations.map((item) =>
        item.id === conversationId ? { ...item, ...patch } : item,
      ),
    });
  }

  async leaveConversation(conversationId: string): Promise<void> {
    this.verified();
    await delay(300);
    this.commit({
      ...this.snapshot,
      conversations: this.snapshot.conversations.filter((item) => item.id !== conversationId),
      messages: Object.fromEntries(
        Object.entries(this.snapshot.messages).filter(([id]) => id !== conversationId),
      ),
    });
  }

  async report(input: FamilyReportInput): Promise<void> {
    this.verified();
    this.online();
    await delay(520);
    if (!input.reasonCode) throw new FamilyApiError('VALIDATION', 'A reason is required');
    // A report does not remove content on its own; moderation decides.
  }

  async blockMember(memberId: string): Promise<void> {
    this.verified();
    await delay(380);
    if (memberId === ME_ID) throw new FamilyApiError('VALIDATION', 'Cannot block yourself');
    const person = this.snapshot.directory.find((item) => item.id === memberId);
    if (!person) throw new FamilyApiError('NOT_FOUND', 'Member not found');
    if (this.snapshot.blocked.some((item) => item.id === memberId)) return;
    const blocked: FamilyBlockedMember = {
      id: person.id,
      displayName: person.displayName,
      blockedAt: new Date().toISOString(),
    };
    this.commit({
      ...this.snapshot,
      blocked: [blocked, ...this.snapshot.blocked],
      conversationRequests: this.snapshot.conversationRequests.filter(
        (item) => item.from.id !== memberId,
      ),
      directory: this.snapshot.directory.filter((item) => item.id !== memberId),
    });
  }

  async unblockMember(memberId: string): Promise<void> {
    this.verified();
    await delay(260);
    const blocked = this.snapshot.blocked.find((item) => item.id === memberId);
    this.commit({
      ...this.snapshot,
      blocked: this.snapshot.blocked.filter((item) => item.id !== memberId),
      directory: blocked
        ? [
            ...this.snapshot.directory,
            {
              id: blocked.id,
              displayName: blocked.displayName,
              relationship: undefined,
              verifiedAt: null,
            },
          ]
        : this.snapshot.directory,
    });
  }

  async setPreferences(patch: Partial<FamilyPreferences>): Promise<FamilyPreferences> {
    this.verified();
    await delay(180);
    const preferences = { ...this.snapshot.preferences, ...patch };
    this.commit({ ...this.snapshot, preferences });
    return preferences;
  }

  async setNetwork(network: FamilyNetworkState): Promise<void> {
    await delay(120);
    this.commit({ ...this.snapshot, network });
  }

  async resetDemo(): Promise<FamilySnapshot> {
    await storage.remove(STORAGE_KEY);
    this.snapshot = seedSnapshot();
    this.listeners.forEach((listener) => listener());
    return this.snapshot;
  }
}

export function seedDemoSnapshot(): FamilySnapshot {
  return clone(seedSnapshot());
}
