import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import { API_URL } from '../config/env';
import { isTokenExpired } from './jwt';
import { clearSession, getSession, updateTokens } from './session';
import type { Tokens } from './types';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Send without a token (login, register, token refresh). */
    skipAuth?: boolean;
    /** false: never repeat this request while the server is waking up. */
    retry?: boolean;
    retryCount?: number;
    authRetried?: boolean;
    anonymous?: boolean;
  }
}

// The API sleeps when idle. Waking it up can take close to a minute, so
// requests get a long timeout and are retried.
const REQUEST_TIMEOUT_MS = 70_000;
const RETRY_DELAYS_MS = [2_000, 4_000, 8_000, 15_000];
const GATEWAY_ERRORS = [502, 503, 504];
const SAFE_METHODS = ['get', 'head', 'options'];
const AUTH_REJECTED_STATUSES = [400, 401, 403];

export const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
});

const isSafe = (config: AxiosRequestConfig) =>
  SAFE_METHODS.includes((config.method ?? 'get').toLowerCase());

// Only for matching log lines, so Math.random is good enough
const createRequestId = () =>
  'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16),
  );

api.interceptors.request.use(config => {
  // One id per request, kept across retries: the backend log shows it too
  if (!config.headers.has('X-Request-Id')) {
    config.headers.set('X-Request-Id', createRequestId());
  }
  return config;
});

/**
 * Retry when the server is probably still starting:
 * - 502/503/504 from the host: the request never reached the app, safe for any method.
 * - No response at all: only for read requests, so a quiz is never submitted twice.
 */
const shouldRetry = (error: AxiosError) => {
  const { config } = error;
  if (!config || config.retry === false || axios.isCancel(error)) return false;
  if ((config.retryCount ?? 0) >= RETRY_DELAYS_MS.length) return false;
  if (error.response) return GATEWAY_ERRORS.includes(error.response.status);
  return isSafe(config);
};

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  if (!shouldRetry(error)) throw error;
  const config = error.config!;
  const count = config.retryCount ?? 0;
  config.retryCount = count + 1;
  await new Promise<void>(resolve => {
    setTimeout(resolve, RETRY_DELAYS_MS[count]);
  });
  return api(config);
});

/** The refresh token was refused: the user has to sign in again. */
class SessionExpiredError extends Error {}

const requestNewTokens = async () => {
  const refreshToken = getSession()?.refreshToken;
  if (!refreshToken) throw new SessionExpiredError();
  try {
    const response = await api.post<{ data: Tokens }>(
      '/auth/refresh-token',
      { refreshToken },
      { skipAuth: true },
    );
    // The server issues a new refresh token every time; the old one stops
    // working, so the new one is saved before anything else happens
    await updateTokens(response.data.data);
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : null;
    if (status && AUTH_REJECTED_STATUSES.includes(status)) {
      await clearSession();
      throw new SessionExpiredError();
    }
    // Network or server error: keep the session, the user can try again
    throw error;
  }
};

let refreshing: Promise<void> | null = null;

/** One refresh at a time: other requests wait for the same result. */
export const refreshSession = () => {
  refreshing ??= requestNewTokens().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const sentToken = (config: InternalAxiosRequestConfig) =>
  /^Bearer (.+)$/.exec(String(config.headers.get('Authorization') ?? ''))?.[1];

/*
 * Access tokens live 15 minutes, so after a break the token has nearly always
 * expired. It is refreshed before the request, and again after a 401 in case
 * the phone's clock is wrong.
 */
api.interceptors.request.use(async config => {
  if (config.skipAuth) return config;

  const token = getSession()?.authToken;
  if (token && !config.anonymous && isTokenExpired(token)) {
    // Failed: continue as a guest (session gone) or with the old token
    // (network error), and let the response handler below deal with it
    await refreshSession().catch(() => undefined);
  }

  const current = getSession()?.authToken;
  if (current && !config.anonymous) {
    config.headers.set('Authorization', `Bearer ${current}`);
  } else {
    config.headers.delete('Authorization');
  }
  return config;
});

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const { config } = error;
  const token = config && sentToken(config);
  if (
    error.response?.status !== 401 ||
    !config ||
    !token ||
    config.skipAuth ||
    config.authRetried
  ) {
    throw error;
  }
  config.authRetried = true;

  try {
    // Refresh unless another request already did while this one was on its way
    if (getSession()?.authToken === token) await refreshSession();
  } catch (refreshError) {
    // Signed out now: public pages can still load as a guest
    if (refreshError instanceof SessionExpiredError && isSafe(config)) {
      config.anonymous = true;
      return api(config);
    }
    throw error;
  }
  return api(config);
});

export const statusOf = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

/** Readable message from an API error. */
export const errorMessage = (
  error: unknown,
  fallback: string,
  networkMessage: string,
) => {
  if (!axios.isAxiosError(error)) return fallback;
  if (!error.response) return networkMessage;
  const message = (error.response.data as { message?: unknown } | undefined)
    ?.message;
  return typeof message === 'string' ? message : fallback;
};
