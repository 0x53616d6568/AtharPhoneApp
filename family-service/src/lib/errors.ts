/**
 * One error type for the whole API, serialised with the same envelope as the
 * public site: { error: { code, message } }. Messages are developer-facing
 * English; the app maps codes to its own translated copy.
 */

export type ErrorCode =
  | 'invalid_parameter'
  | 'unauthorized'
  | 'ACCESS_REQUIRED'
  | 'MEMBERSHIP_SUSPENDED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION'
  | 'rate_limited'
  | 'daily_upload_limit'
  | 'service_unavailable'
  | 'server_error';

const STATUS: Record<ErrorCode, number> = {
  invalid_parameter: 400,
  unauthorized: 401,
  ACCESS_REQUIRED: 403,
  MEMBERSHIP_SUSPENDED: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION: 422,
  rate_limited: 429,
  daily_upload_limit: 429,
  service_unavailable: 503,
  server_error: 500,
};

export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }

  get status(): number {
    return STATUS[this.code];
  }

  toBody(): { error: { code: ErrorCode; message: string } } {
    return { error: { code: this.code, message: this.message } };
  }
}
