import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import {
  QueryClient,
  focusManager,
  onlineManager,
  useMutation,
  useQuery,
  useQueryClient,
  type Query,
} from '@tanstack/react-query';

import { zustandStorage } from '../store/storage';
import * as endpoints from './endpoints';
import { getSession, subscribeSession, useSessionUser } from './session';
import type { CategoryWithQuizzes, QuizSummary } from './types';

const MINUTE = 60_000;
// Longer than 24 days would overflow the timers that clean the cache
const KEEP_FOR = 14 * 24 * 60 * MINUTE;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // api/client.ts already retries while the server wakes up
      retry: false,
      staleTime: MINUTE,
      gcTime: KEEP_FOR,
    },
    mutations: { retry: false, networkMode: 'always' },
  },
});

// Lists kept on the phone, so the app opens with content while the server wakes up
const PERSISTED = ['categories', 'category', 'quizzes', 'myAttempts'];

export const persistOptions = {
  persister: createSyncStoragePersister({
    storage: {
      getItem: (key: string) => zustandStorage.getItem(key) as string | null,
      setItem: zustandStorage.setItem,
      removeItem: zustandStorage.removeItem,
    },
    key: 'queries',
  }),
  maxAge: KEEP_FOR,
  buster: '1',
  dehydrateOptions: {
    shouldDehydrateQuery: (query: Query) =>
      query.state.status === 'success' &&
      PERSISTED.includes(String(query.queryKey[0])),
  },
};

/** Connects TanStack Query to the phone: refetch on return, pause when offline. */
export const connectQueryClient = () => {
  onlineManager.setEventListener(setOnline =>
    NetInfo.addEventListener(state => setOnline(state.isConnected !== false)),
  );
  const subscription = AppState.addEventListener('change', state =>
    focusManager.setFocused(state === 'active'),
  );
  return () => subscription.remove();
};

/**
 * Lists hold the user's own progress. When someone signs in or out, or the
 * session ends, they are dropped and the open screens load again.
 * Start this after the saved session is restored, so its lists are kept.
 */
export const resetOnUserChange = () => {
  let userId = getSession()?.user.id;
  return subscribeSession(() => {
    const nextId = getSession()?.user.id;
    if (nextId === userId) return;
    userId = nextId;
    queryClient.resetQueries();
  });
};

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: endpoints.fetchCategories });

export const useCategory = (slug: string) =>
  useQuery({
    queryKey: ['category', slug],
    queryFn: () => endpoints.fetchCategory(slug),
  });

export const useQuizzes = (enabled = true) =>
  useQuery({
    queryKey: ['quizzes'],
    queryFn: endpoints.fetchQuizzes,
    enabled,
  });

export const quizQuery = (quizId: string) => ({
  queryKey: ['quiz', quizId],
  queryFn: () => endpoints.fetchQuiz(quizId),
});

export const attemptsQuery = (quizId: string) => ({
  queryKey: ['attempts', quizId],
  queryFn: () => endpoints.fetchQuizAttempts(quizId),
  // Holds every player's picture, so it is not kept in memory for long
  gcTime: 5 * MINUTE,
});

export const useQuiz = (quizId: string) => useQuery(quizQuery(quizId));
export const useQuizAttempts = (quizId: string) =>
  useQuery(attemptsQuery(quizId));

export const useMyAttempts = () => {
  const user = useSessionUser();
  return useQuery({
    queryKey: ['myAttempts'],
    queryFn: endpoints.fetchMyAttempts,
    enabled: Boolean(user),
  });
};

export const useOverallLeaderboard = () => {
  const user = useSessionUser();
  return useQuery({
    queryKey: ['overall'],
    queryFn: () => endpoints.fetchOverallLeaderboard(),
    enabled: Boolean(user),
  });
};

/** After a quiz is submitted every list, count and ranking has changed. */
export const refreshAfterAttempt = (quizId: string) =>
  Promise.all(
    [
      ['categories'],
      ['category'],
      ['quizzes'],
      ['myAttempts'],
      ['overall'],
      ['quiz', quizId],
      ['attempts', quizId],
    ].map(queryKey => queryClient.invalidateQueries({ queryKey })),
  );

const markFavorite = (quizzes: QuizSummary[], id: string, saved: boolean) =>
  quizzes.map(quiz =>
    quiz.id === id ? { ...quiz, is_favorite: saved } : quiz,
  );

/** Heart button: shown right away, undone when the server refuses. */
export const useToggleFavorite = (onError: () => void) => {
  const client = useQueryClient();
  const apply = (id: string, saved: boolean) => {
    client.setQueryData<QuizSummary[]>(
      ['quizzes'],
      list => list && markFavorite(list, id, saved),
    );
    client.setQueriesData<CategoryWithQuizzes>(
      { queryKey: ['category'] },
      data =>
        data && { ...data, quizzes: markFavorite(data.quizzes, id, saved) },
    );
  };
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      endpoints.setFavorite(id, saved),
    onMutate: async ({ id, saved }) => {
      // A list still loading would bring the old value back
      await Promise.all([
        client.cancelQueries({ queryKey: ['quizzes'] }),
        client.cancelQueries({ queryKey: ['category'] }),
      ]);
      apply(id, saved);
    },
    onError: (_error, { id, saved }) => {
      apply(id, !saved);
      onError();
    },
  });
};
