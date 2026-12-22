import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { LockKeyhole } from 'lucide-react-native';

import { useTranslation } from '../i18n/useTranslation';
import { EmptyState } from './EmptyState';

/** Shown on tabs that need an account. */
export function GuestPrompt() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  return (
    <EmptyState
      icon={LockKeyhole}
      title={t('guest.title')}
      text={t('guest.text')}
      action={{
        title: t('auth.signIn'),
        onPress: () => navigation.navigate('Login'),
      }}
    />
  );
}
