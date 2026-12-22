import React from 'react';
import { View } from 'react-native';
import { CircleAlert } from 'lucide-react-native';

import { useTranslation } from '../i18n/useTranslation';
import { EmptyState } from './EmptyState';

function CrashScreen({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState
        icon={CircleAlert}
        title={t('common.genericError')}
        action={{ title: t('common.tryAgain'), onPress: onRetry }}
      />
    </View>
  );
}

/** Shows a message instead of a blank screen when a screen crashes. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <CrashScreen onRetry={() => this.setState({ failed: false })} />;
  }
}
