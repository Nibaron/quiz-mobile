import axios from 'axios';

import { queryClient } from '../src/api/queries';
import { useServerStatus, watchServer } from '../src/features/server-status';

const status = () => useServerStatus.getState().status;
let stop: () => void;

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  stop();
  jest.restoreAllMocks();
});

test('screens load again once a sleeping server answers', async () => {
  const reload = jest.spyOn(queryClient, 'invalidateQueries');
  const ping = jest
    .spyOn(axios, 'get')
    .mockRejectedValueOnce(new Error('502'))
    .mockRejectedValueOnce(new Error('502'))
    .mockResolvedValue({ status: 200 });
  stop = watchServer();
  await jest.advanceTimersByTimeAsync(3_000);
  expect(status()).toBe('waking');
  expect(reload).not.toHaveBeenCalled();

  await jest.advanceTimersByTimeAsync(4_000);
  expect(status()).toBe('ready');
  expect(ping).toHaveBeenCalledTimes(3);
  expect(reload).toHaveBeenCalledTimes(1);
});

test('a server that is awake causes no banner and no extra loading', async () => {
  const reload = jest.spyOn(queryClient, 'invalidateQueries');
  jest.spyOn(axios, 'get').mockResolvedValue({ status: 200 });
  stop = watchServer();
  await jest.advanceTimersByTimeAsync(5_000);
  expect(status()).toBe('ready');
  expect(reload).not.toHaveBeenCalled();
});
