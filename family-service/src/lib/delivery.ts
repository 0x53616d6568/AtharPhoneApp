import { and, asc, eq, gt, inArray, lte } from 'drizzle-orm';
import nodemailer from 'nodemailer';
import type { Database } from '../db/client.js';
import { familyActivations, familyDeliveries } from '../db/schema.js';
import { hashToken } from './auth.js';
import { groupCode } from './codes.js';
import { openField } from './private-fields.js';

export type Channel = 'email' | 'sms';
export type Transports = Partial<Record<Channel, (to: string, text: string) => Promise<void>>>;

const MAX_ATTEMPTS = 5;

const messageText = (channel: Channel, code: string) => channel === 'sms'
  ? 'أثر - مؤسسة فداء: رمز تفعيل حساب عائلتك ' + code + ' أدخله في تطبيق أثر، ولا تشاركه مع أحد.'
  : ['السلام عليكم،', '', 'أنشأت لكم مؤسسة فداء حساباً في مساحة العائلات على منصّة أثر.',
    'افتحوا التطبيق، ثم مساحة العائلات، ثم «لديّ رمز تفعيل»، وأدخلوا الرمز التالي لاختيار كلمة المرور:', '', code, '',
    'الرمز شخصي ويصلح مرة واحدة خلال 14 يوماً، فلا تشاركوه مع أحد.',
    'لن تطلب منكم المؤسسة كلمة المرور أبداً.'].join('\n');

/** Handles one due message. Returns false when nothing is waiting. */
export async function deliverNext(db: Database, authKey: string, transports: Transports): Promise<boolean> {
  const channels = (Object.keys(transports) as Channel[]).filter(channel => transports[channel]);
  if (!channels.length) return false;
  return db.transaction(async tx => {
    const [row] = await tx.select().from(familyDeliveries).where(and(eq(familyDeliveries.status, 'queued'),
      inArray(familyDeliveries.channel, channels), lte(familyDeliveries.dueAt, new Date())))
      .orderBy(asc(familyDeliveries.dueAt)).limit(1).for('update', { skipLocked: true });
    if (!row) return false;
    const channel = row.channel as Channel;
    const { to, code } = JSON.parse(openField(row.payload, authKey, 'delivery:' + row.id)) as { to: string; code: string };
    const [live] = await tx.select({ id: familyActivations.memberId }).from(familyActivations).where(and(
      eq(familyActivations.memberId, row.memberId), eq(familyActivations.tokenHash, hashToken(code)),
      gt(familyActivations.expiresAt, new Date())));
    const attempts = row.attempts + 1;
    let status = 'expired';
    if (live) {
      try {
        await transports[channel]?.(to, messageText(channel, groupCode(code)));
        status = 'sent';
      } catch {
        status = attempts >= MAX_ATTEMPTS ? 'failed' : 'queued';
      }
    }
    await tx.update(familyDeliveries).set({ status, attempts, ...(status === 'queued' ? {} : { payload: '' }),
      dueAt: new Date(Date.now() + 30_000 * 4 ** (attempts - 1)) }).where(eq(familyDeliveries.id, row.id));
    return true;
  });
}

/** Messages for a channel without configuration stay queued until it is set up. */
export function transportsFromEnv(env: NodeJS.ProcessEnv): Transports {
  const transports: Transports = {};
  const { FAMILY_SMTP_URL: smtp, FAMILY_MAIL_FROM: from, FAMILY_SMS_URL: smsUrl, FAMILY_SMS_TOKEN: smsToken } = env;
  if (smtp && from) {
    const mailer = nodemailer.createTransport(smtp);
    transports.email = async (to, text) => {
      await mailer.sendMail({ from, to, subject: 'أثر | تفعيل حساب العائلة', text, disableFileAccess: true, disableUrlAccess: true });
    };
  }
  if (smsUrl && smsToken) {
    transports.sms = async (to, text) => {
      const response = await fetch(smsUrl, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
        headers: { Authorization: 'Bearer ' + smsToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ to, text }) });
      if (!response.ok) throw new Error('SMS gateway refused the message');
    };
  }
  return transports;
}

export function startDeliveries(db: Database, authKey: string, transports: Transports, onError: () => void) {
  let stopped = false;
  let timer: NodeJS.Timeout | undefined;
  const run = async () => {
    try {
      while (!stopped && await deliverNext(db, authKey, transports));
    } catch { onError(); }
    if (!stopped) timer = setTimeout(() => void run(), 5000);
  };
  void run();
  return () => { stopped = true; clearTimeout(timer); };
}
