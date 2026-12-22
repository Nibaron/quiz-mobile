import * as endpoints from '../api/endpoints';
import { clearSession, startSession } from '../api/session';

export const signIn = async (email: string, password: string) => {
  const { user, tokens } = await endpoints.login(email, password);
  await startSession(user, tokens);
};

export const signOut = () => clearSession();
