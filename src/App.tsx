import React, { useEffect, useState } from 'react';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';

import {
  connectQueryClient,
  persistOptions,
  queryClient,
  resetOnUserChange,
} from './api/queries';
import { restoreSession } from './api/session';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ServerBanner } from './components/ServerBanner';
import { Toast } from './components/Toast';
import { watchServer } from './features/server-status';
import { RootNavigator } from './navigation/RootNavigator';
import { ThemeProvider } from './theme/ThemeProvider';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const disconnect = connectQueryClient();
    const unwatch = watchServer();
    restoreSession().finally(() => setReady(true));
    return () => {
      disconnect();
      unwatch();
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    BootSplash.hide({ fade: true });
    return resetOnUserChange();
  }, [ready]);

  // The splash screen stays up until the saved session is known
  if (!ready) return null;

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={persistOptions}
      >
        <ThemeProvider>
          <ErrorBoundary>
            <ServerBanner />
            {/* Measures its own insets, so screens fit below the banner */}
            <SafeAreaProvider>
              <RootNavigator />
            </SafeAreaProvider>
            <Toast />
          </ErrorBoundary>
        </ThemeProvider>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}
