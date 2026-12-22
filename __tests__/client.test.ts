import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { AxiosError } from 'axios';

import { api } from '../src/api/client';
import { clearSession, getSession, startSession } from '../src/api/session';
import { fakeToken } from '../test-utils/fake-token';

const token = (name: string, expiresInSeconds: number) =>
  fakeToken(
    { exp: Math.floor(Date.now() / 1000) + expiresInSeconds },
    name,
  );

const user = {
  id: 'u1',
  full_name: 'Test',
  email: 'test@example.com',
  role: 'user' as const,
  avatar: null,
};

type Reply = { status: number; data?: unknown } | 'network-error';

/** A fake server: records the requests and answers with what `handle` returns. */
const serve = (handle: (config: InternalAxiosRequestConfig) => Reply) => {
  const requests: { url?: string; auth?: string }[] = [];
  const adapter: AxiosAdapter = async config => {
    requests.push({
      url: config.url,
      auth: config.headers.get('Authorization') as string | undefined,
    });
    await Promise.resolve();
    const reply = handle(config);
    if (reply === 'network-error') {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    }
    const response = {
      status: reply.status,
      statusText: '',
      data: reply.data ?? {},
      headers: {},
      config,
    };
    if (reply.status >= 400) {
      throw new AxiosError('Failed', undefined, config, null, response);
    }
    return response;
  };
  api.defaults.adapter = adapter;
  return requests;
};

const signIn = (accessToken: string) =>
  startSession(user, { accessToken, refreshToken: 'refresh-1' });

afterEach(async () => {
  jest.useRealTimers();
  await clearSession();
});

test('parallel requests share one refresh and all use the new token', async () => {
  await signIn(token('old', -60));
  const fresh = token('new', 900);
  const requests = serve(config =>
    config.url === '/auth/refresh-token'
      ? {
          status: 200,
          data: { data: { accessToken: fresh, refreshToken: 'refresh-2' } },
        }
      : { status: 200 },
  );

  await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')]);

  expect(requests.filter(r => r.url === '/auth/refresh-token')).toHaveLength(1);
  expect(
    requests.filter(r => r.url !== '/auth/refresh-token').map(r => r.auth),
  ).toEqual(Array(3).fill(`Bearer ${fresh}`));
  // The old refresh token no longer works, so the new one must be kept
  expect(getSession()?.refreshToken).toBe('refresh-2');
});

test('a 401 refreshes once and repeats the request', async () => {
  const old = token('old', 900);
  await signIn(old);
  const fresh = token('new', 900);
  const requests = serve(config => {
    if (config.url === '/auth/refresh-token') {
      return {
        status: 200,
        data: { data: { accessToken: fresh, refreshToken: 'refresh-2' } },
      };
    }
    return {
      status: config.headers.get('Authorization') === `Bearer ${fresh}` ? 200 : 401,
    };
  });

  await expect(api.post('/submit', {})).resolves.toMatchObject({ status: 200 });
  expect(requests.map(r => r.url)).toEqual([
    '/submit',
    '/auth/refresh-token',
    '/submit',
  ]);
});

test('a refused refresh signs out; public pages still load as a guest', async () => {
  await signIn(token('old', -60));
  const requests = serve(config =>
    config.url === '/auth/refresh-token' ? { status: 401 } : { status: 200 },
  );
  await expect(api.get('/categories')).resolves.toMatchObject({ status: 200 });
  expect(getSession()).toBeNull();
  expect(requests.at(-1)).toEqual({ url: '/categories', auth: undefined });
});

test('a network problem during refresh keeps the user signed in', async () => {
  await signIn(token('old', -60));
  serve(config =>
    config.url === '/auth/refresh-token' ? 'network-error' : { status: 401 },
  );
  await expect(api.get('/quizzes/attempts')).rejects.toThrow();
  expect(getSession()?.refreshToken).toBe('refresh-1');
});

test('retries a sleeping server, but never repeats a submit without an answer', async () => {
  jest.useFakeTimers();
  let calls = 0;
  let requests = serve(() => {
    calls += 1;
    return { status: calls < 3 ? 503 : 200 };
  });
  const waking = api.post('/submit', {});
  await jest.advanceTimersByTimeAsync(10_000);
  await expect(waking).resolves.toMatchObject({ status: 200 });
  expect(requests).toHaveLength(3);

  requests = serve(() => 'network-error');
  const lost = api.post('/submit', {}).catch(error => error);
  await jest.advanceTimersByTimeAsync(60_000);
  expect(await lost).toBeInstanceOf(AxiosError);
  expect(requests).toHaveLength(1);
});
