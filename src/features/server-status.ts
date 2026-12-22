import { AppState } from 'react-native';
import axios from 'axios';
import { create } from 'zustand';

import { queryClient } from '../api/queries';
import { API_URL } from '../config/env';

const SLOW_AFTER_MS = 2_500;
const GIVE_UP_AFTER_MS = 120_000;
const PING_TIMEOUT_MS = 65_000;
const PING_INTERVAL_MS = 3_000;
// The host puts the API to sleep after about 15 idle minutes
const CHECK_AGAIN_AFTER_MS = 10 * 60_000;

type Status = 'checking' | 'waking' | 'ready' | 'offline';

export const useServerStatus = create<{ status: Status; startedAt: number }>(
  () => ({ status: 'checking', startedAt: Date.now() }),
);

let run = 0;
let lastReady = 0;

const wait = (ms: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, ms);
  });

/** Pings the API so a sleeping server starts waking up right away. */
export const checkServer = async () => {
  run += 1;
  const current = run;
  const startedAt = Date.now();
  const isCurrent = () => current === run;
  // After a failure the banner stays until there is an answer
  useServerStatus.setState(({ status }) => ({
    status: status === 'offline' ? 'waking' : 'checking',
    startedAt,
  }));

  const slowTimer = setTimeout(() => {
    if (isCurrent()) useServerStatus.setState({ status: 'waking' });
  }, SLOW_AFTER_MS);

  try {
    while (isCurrent()) {
      try {
        await axios.get(`${API_URL}/health`, { timeout: PING_TIMEOUT_MS });
        if (isCurrent()) {
          lastReady = Date.now();
          useServerStatus.setState({ status: 'ready' });
        }
        return;
      } catch {
        if (Date.now() - startedAt > GIVE_UP_AFTER_MS) {
          if (isCurrent()) useServerStatus.setState({ status: 'offline' });
          return;
        }
        await wait(PING_INTERVAL_MS);
      }
    }
  } finally {
    clearTimeout(slowTimer);
  }
};

/**
 * Checks at start, and again when the user returns after a long break.
 * Once a server that kept the user waiting answers, open screens load again.
 */
export const watchServer = () => {
  const unsubscribe = useServerStatus.subscribe((now, before) => {
    if (
      now.status === 'ready' &&
      (before.status === 'waking' || before.status === 'offline')
    ) {
      queryClient.invalidateQueries();
    }
  });
  checkServer();
  const subscription = AppState.addEventListener('change', state => {
    if (state === 'active' && Date.now() - lastReady > CHECK_AGAIN_AFTER_MS) {
      checkServer();
    }
  });
  return () => {
    unsubscribe();
    subscription.remove();
  };
};
