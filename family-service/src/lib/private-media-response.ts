import type { FastifyReply } from 'fastify';

export function sendPrivateMedia(reply: FastifyReply, media: { mime: string; bytes: Buffer }, range?: string) {
  const length = media.bytes.length;
  reply.type(media.mime).header('accept-ranges', 'bytes');
  if (!range) return reply.header('content-length', length).send(media.bytes);
  const match = /^bytes=(\d{0,15})-(\d{0,15})$/.exec(range);
  if (!match || (!match[1] && !match[2])) {
    return reply.code(416).header('content-range', 'bytes */' + length).send();
  }
  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(length - 1, Number(match[2])) : length - 1;
  if (start >= length || start > end) return reply.code(416).header('content-range', 'bytes */' + length).send();
  const part = media.bytes.subarray(start, end + 1);
  return reply.code(206).header('content-range', `bytes ${start}-${end}/${length}`)
    .header('content-length', part.length).send(part);
}
