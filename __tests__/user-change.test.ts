import { QueryObserver } from '@tanstack/react-query';

import { queryClient, resetOnUserChange } from '../src/api/queries';
import {
  clearSession,
  getSession,
  startSession,
  updateSessionUser,
} from '../src/api/session';

const user = {
  id: 'u1',
  full_name: 'Test',
  email: 'test@example.com',
  role: 'user' as const,
  avatar: null,
};
const flush = () => jest.advanceTimersByTimeAsync(10);

beforeEach(() => jest.useFakeTimers());

test('open screens load again when the user changes, and only then', async () => {
  const load = jest.fn(async () => getSession()?.user.id ?? 'guest');
  const screen = new QueryObserver(queryClient, {
    queryKey: ['categories'],
    queryFn: load,
  });
  const close = screen.subscribe(() => undefined);
  queryClient.setQueryData(['category', 'web'], 'seen as a guest');
  const stop = resetOnUserChange();
  await flush();
  expect(screen.getCurrentResult().data).toBe('guest');

  await startSession(user, { accessToken: 'a', refreshToken: 'r' });
  await flush();
  expect(screen.getCurrentResult().data).toBe('u1');
  expect(queryClient.getQueryData(['category', 'web'])).toBeUndefined();

  updateSessionUser({ full_name: 'New name' });
  await flush();
  expect(load).toHaveBeenCalledTimes(2);

  await clearSession();
  await flush();
  expect(screen.getCurrentResult().data).toBe('guest');
  stop();
  close();
  queryClient.clear();
});
