import { Request, Response, NextFunction } from 'express';
// Reads a secret while loading, so it has to wait for secrets.ts to settle it. Being
// imported earlier by index.ts is not enough: a sibling import does not wait on a
// top-level await, and a first boot with no key died here.
import '../config/secrets.js';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { prisma } from '../db.js';

// Fail fast on a missing/weak JWT secret. A signing key is what stands between
// an anonymous request and a forged identity — booting with a hardcoded fallback
// would let anyone mint a valid token, so refuse to start without a real one.
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 16) {
  throw new Error(
    'JWT_SECRET must be set to a strong value (>= 16 chars). Refusing to start with a missing or weak secret.'
  );
}
const JWT_SECRET: string = secret;

/**
 * How long an issued token lives. Defaults to `24h`, so nothing changes for a
 * browser session unless someone deliberately sets this.
 *
 * It exists because the product could not issue the credential its own shipped
 * integration requires. `expiresIn` was hardcoded to `24h`, and the MCP server is
 * a long-lived stdio client that cannot re-authenticate — so the documented path
 * in MCP_Server_Guide.md told users to run `jsonwebtoken.sign(..., '30d')` by
 * hand, with `JWT_SECRET` in scope and a `userId` read out of the database. That
 * is not a workaround someone invented; it was the answer, and it required
 * forging a credential to use a feature we ship. This makes the long-lived token
 * a *supported* thing.
 *
 * **It is deliberately one value for all tokens, and that is the known limit.**
 * Raising it to `30d` for the MCP server also gives the browser a 30-day session
 * in `localStorage` — on a phone, if you use remote access. There is no way to
 * separate them without an issuing surface that can mint a token distinct from a
 * login, which is roadmap item (b): named tokens, listed and revocable, stored as
 * hashes. Until then the trade is explicit rather than hidden.
 */
const rawExpiresIn = (process.env.JWT_EXPIRES_IN ?? '24h').trim();

/**
 * An all-digits value means SECONDS, matching the JWT `exp` claim and every
 * reader's intuition.
 *
 * This conversion is load-bearing, not tidiness. `jsonwebtoken` hands a *string*
 * to the `ms` package, which reads a unitless string as **milliseconds** — so
 * `JWT_EXPIRES_IN=3600`, meaning "an hour" to anyone who writes it, would issue
 * tokens lasting 3.6 seconds. Every login would appear to succeed and every
 * subsequent request would 403. Passing a `number` instead makes jsonwebtoken
 * treat it as seconds, which is what the spec means and what the author meant.
 */
const JWT_EXPIRES_IN: string | number = /^\d+$/.test(rawExpiresIn)
  ? Number(rawExpiresIn)
  : rawExpiresIn;

// Fail fast on a value that cannot produce a usable token, for the same reason
// the secret does: the alternative is a process that boots fine and breaks at
// the first login, where the symptom (403 on every request) points at the token
// rather than at the config that produced it.
//
// Probe-sign rather than pattern-match. `ms` accepts a wide, undocumented range
// of spellings ('2 days', '10h', '1y'), so any regex here would reject valid
// values or admit invalid ones — asking the library the real question is both
// simpler and correct by construction.
try {
  const probe = jwt.sign({ probe: true }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
  const { exp } = jwt.decode(probe) as { exp?: number };
  if (!exp || exp * 1000 <= Date.now()) {
    // Catches values that parse but are nonsense — `0`, or a negative — which
    // would mint tokens that are already expired when they are handed out.
    throw new Error('it produces a token that is already expired');
  }
} catch (err) {
  throw new Error(
    `JWT_EXPIRES_IN is invalid ("${rawExpiresIn}"): ${(err as Error).message}. ` +
    'Use a duration like "24h", "30d", or a plain number of seconds. Refusing to start.'
  );
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

/**
 * Selectable lifetimes for an issued API token. `never` is only offered because
 * these tokens are **revocable** — see `ApiToken`. A permanent credential that
 * cannot be withdrawn short of rotating `JWT_SECRET` (which signs out every
 * client at once) would not be a feature.
 */
export const API_TOKEN_LIFETIMES = {
  '30d': 30 * 24 * 60 * 60,
  '60d': 60 * 24 * 60 * 60,
  '90d': 90 * 24 * 60 * 60,
  never: null
} as const;

export type ApiTokenLifetime = keyof typeof API_TOKEN_LIFETIMES;

export const isApiTokenLifetime = (v: unknown): v is ApiTokenLifetime =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(API_TOKEN_LIFETIMES, v);

/**
 * How stale `ApiToken.lastUsedAt` may get. Without a floor, an active MCP client
 * turns every read into a write — the field is for "when did I last see this
 * credential", where a minute's precision is plenty and per-request accuracy
 * would cost more than the answer is worth.
 */
const LAST_USED_THROTTLE_MS = 60_000;

/**
 * Issue a long-lived API token for a non-browser client, and record it so it can
 * be revoked.
 *
 * The `jti` is what makes revocation possible: the database stores that claim and
 * nothing else about the token. The signature already proves authenticity, so the
 * only question the row has to answer is *"has this been withdrawn?"* — storing
 * the token, or even a hash of it, would be a second copy of a credential with no
 * use for it.
 */
export async function issueApiToken(
  user: { id: string; email: string },
  opts: { name: string; lifetime: ApiTokenLifetime; runTaskId?: string }
): Promise<{ token: string; record: { id: string; name: string; expiresAt: Date | null; createdAt: Date; runTaskId: string | null } }> {
  const seconds = API_TOKEN_LIFETIMES[opts.lifetime];
  const jti = randomUUID();
  const expiresAt = seconds === null ? null : new Date(Date.now() + seconds * 1000);

  const token = jwt.sign(
    { id: user.id, email: user.email, jti },
    JWT_SECRET,
    // No `expiresIn` at all for `never`. Deliberately not a date far in the
    // future: "this token has no expiry" and "this token expires in 2099" are
    // different facts, and only one of them stays true.
    (seconds === null ? {} : { expiresIn: seconds }) as jwt.SignOptions
  );

  const record = await prisma.apiToken.create({
    // The scope lives on the row, not in the claims: the row is already read on
    // every request (revocation), and a claim could not be narrowed after issue.
    data: { userId: user.id, name: opts.name, jti, expiresAt, runTaskId: opts.runTaskId ?? null },
    select: { id: true, name: true, expiresAt: true, createdAt: true, runTaskId: true }
  });

  return { token, record };
}

/**
 * Middleware to verify a JWT.
 *
 * Two kinds of token reach here and the *revocation* check differs. A **browser
 * session** carries no `jti`: the signature and `exp` are the whole story of
 * whether it was withdrawn. An **API token** carries a `jti` and is looked up,
 * because the point of issuing it was to be able to take it back.
 *
 * **Who the token belongs to is resolved from the database in both cases.** The
 * claims say who *was* signed for; only the `User` row says who exists now.
 */
export type TokenCheck =
  | { ok: true; user: { id: string; email: string } }
  | { ok: false; status: number; error: string };

/**
 * The single definition of "is this token good right now", shared by the REST
 * middleware and the Socket.IO handshake.
 *
 * It is one function on purpose. Revocation that the API honours and the live-update
 * socket ignores is not revocation — a withdrawn token would keep an open channel
 * streaming task updates, which is the half nobody would think to test.
 */
/**
 * The one request a run-only (phone shortcut) token may make. Exact match, so a
 * trailing slash or an encoded id is refused rather than reasoned about.
 */
export const runScopeAllows = (runTaskId: string, request?: { method: string; path: string }): boolean =>
  !!request && request.method === 'POST' && request.path === `/api/tasks/${runTaskId}/run`;

/**
 * `request` is what the token is being used FOR. Omitted (the Socket.IO
 * handshake) means "not a REST call", which a run-only token is never allowed.
 */
export async function checkToken(token: string, request?: { method: string; path: string }): Promise<TokenCheck> {
  let payload: { id?: unknown; jti?: unknown; iat?: unknown };
  try {
    // Pinned to what generateToken signs with, so no other algorithm is ever accepted.
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as typeof payload;
  } catch {
    return { ok: false, status: 403, error: 'Invalid or expired token' };
  }

  // A correctly-signed token whose `id` is not a string cannot name a row, and
  // handing `undefined` to `findUnique` would throw rather than refuse. Checked
  // here so the refusal is a 403 like every other unusable token.
  if (typeof payload.id !== 'string' || payload.id.length === 0) {
    return { ok: false, status: 403, error: 'Invalid or expired token' };
  }

  if (typeof payload.jti === 'string') {
    let record;
    try {
      record = await prisma.apiToken.findUnique({
        where: { jti: payload.jti },
        select: { id: true, revokedAt: true, expiresAt: true, lastUsedAt: true, runTaskId: true }
      });
    } catch {
      // The database is the only thing that can answer "was this revoked?", so
      // being unable to ask is not permission to assume "no". Fail closed.
      return { ok: false, status: 503, error: 'Cannot verify token right now' };
    }

    // A missing row means the token was signed by this secret but is unknown to
    // this database — treat it as withdrawn, not as unrecognised-but-fine.
    if (!record || record.revokedAt) {
      return { ok: false, status: 403, error: 'This API token has been revoked' };
    }

    // `never` tokens carry no `exp`, so for anything WITH an expiry the stored
    // date is a second check that does not depend on the claim inside the token.
    if (record.expiresAt && record.expiresAt.getTime() <= Date.now()) {
      return { ok: false, status: 403, error: 'Invalid or expired token' };
    }

    // A phone-shortcut token sits on a device that can be lost, so it can do one
    // thing. Enforced here, in the one door, rather than in the run route: every
    // other route (including the token routes — it must not mint a broader one)
    // and the live-update socket then refuse it without having to remember to.
    if (record.runTaskId && !runScopeAllows(record.runTaskId, request)) {
      return { ok: false, status: 403, error: 'This token can only run one task' };
    }

    const stale = !record.lastUsedAt || Date.now() - record.lastUsedAt.getTime() > LAST_USED_THROTTLE_MS;
    if (stale) {
      // Observing a request must never fail it — the rule `recordCapability`
      // follows. This is bookkeeping, not a precondition.
      prisma.apiToken
        .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
        .catch(() => {});
    }
  }

  // Resolve the identity from the database rather than from the claims.
  //
  // A signature proves the token was issued by this install; it says nothing
  // about whether the account still exists, and nothing at all about whether the
  // `email` beside the `id` is still that account's address. Trusting the claim
  // made both of those unknowable: a token for a deleted user stayed good for its
  // full life (up to `never`, for an API token), and `req.user.email` was
  // whatever was true on the day the token was signed. Only `id` is read today,
  // which is exactly the kind of thing that stays harmless until it isn't.
  //
  // This costs one primary-key read per authenticated request, which the browser
  // session deliberately used to avoid. That trade is now explicit: an identity
  // nobody re-checks is not an identity, and the row is the only thing that can
  // answer "does this user exist right now".
  let user;
  try {
    user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, passwordChangedAt: true }
    });
  } catch {
    // Same rule as the revocation lookup above: being unable to ask is not
    // permission to assume yes. Fail closed.
    return { ok: false, status: 503, error: 'Cannot verify token right now' };
  }

  // Said as its own fact rather than folded into "invalid or expired". The token
  // is neither — the account it names is gone, and a caller told "expired" would
  // reasonably try to log in again with credentials that no longer exist.
  if (!user) {
    return { ok: false, status: 403, error: 'This account no longer exists' };
  }

  // A browser session (no `jti`) has no row to revoke, so a password change ends
  // them all by date: anything issued before it is refused. An API token is
  // untouched here; it has its own row and its own revocation.
  if (typeof payload.jti !== 'string' && user.passwordChangedAt) {
    const issuedMs = typeof payload.iat === 'number' ? payload.iat * 1000 : 0;
    if (issuedMs < user.passwordChangedAt.getTime()) {
      return { ok: false, status: 403, error: 'Your password was changed. Sign in again.' };
    }
  }

  return { ok: true, user: { id: user.id, email: user.email } };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // `originalUrl`, not `path`: behind `app.use('/api/tasks', …)` `req.path` is
  // relative to the mount, and the scope names the full route.
  const result = await checkToken(token, { method: req.method, path: req.originalUrl.split('?')[0] });
  if (!result.ok) {
    return res.status(result.status).json({ error: result.error });
  }

  req.user = result.user;
  next();
};

/*
 * `verifyToken` used to live here — a synchronous "verify the signature and hand
 * back the payload" helper. It was removed on 2026-08-28 with the `req.user`
 * fix. Its doc comment said the Socket.IO UI channel used it; that channel moved
 * to `checkToken` when revocation shipped, so by then only its own test called
 * it. Left in place it would have been a second, *trusting* definition of the
 * exact thing this file now refuses to do — the next caller who wanted an
 * identity would have found the cheap one first. `checkToken` is the only door.
 */

/**
 * Generate a JWT for a user. Lifetime comes from `JWT_EXPIRES_IN` (default `24h`).
 */
export const generateToken = (user: { id: string; email: string }) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );
};

/**
 * The configured token lifetime, as written. Exported so a route can *tell* the
 * caller how long the credential it just handed them will last.
 *
 * That reporting is the point. The failure this whole item exists to fix is a
 * credential lapsing silently — an expired `CRONSOLE_TOKEN` makes the MCP server
 * refuse to start, so the tools go *missing* rather than erroring, which reads as
 * "the integration is broken" instead of "your token expired" (troubleshooting
 * #8). A token you were never told the lifetime of can only be discovered to have
 * expired.
 */
export const tokenLifetime = (): string => String(rawExpiresIn);
