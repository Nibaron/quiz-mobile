import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParams = {
  Home: undefined;
  Saved: undefined;
  Progress: undefined;
  Profile: undefined;
};

/** quizId is the quiz's id (not its slug), so drafts and caches share one key. */
export type RootParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Category: { slug: string; name: string };
  Quiz: { quizId: string; title: string };
  Result: { quizId: string; title: string };
  Leaderboard: { quizId: string; title: string };
  OverallLeaderboard: undefined;
  Practice: { quizId: string; title: string } | { mistakes: true };
  /** next: the quiz to open once signed in. */
  Login: { next?: RootParams['Quiz']; email?: string } | undefined;
  Register: { next?: RootParams['Quiz'] } | undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
};

declare global {
  // Lets useNavigation() know every screen without passing types around
  namespace ReactNavigation {
    interface RootParamList extends RootParams {}
  }
}
