import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '../i18n/useTranslation';
import { ThemeScope } from '../theme/ThemeProvider';
import { Text } from './Text';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/** Panel that slides up from the bottom. */
export function Sheet({ open, onClose, title, children }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <ThemeScope>
        <View className="flex-1 justify-end">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('quiz.close')}
            onPress={onClose}
            className="absolute inset-0 bg-black/50"
          />
          <View
            className="max-h-[85%] rounded-t-3xl bg-surface px-5 pt-5"
            style={{ paddingBottom: insets.bottom + 20 }}
          >
            <Text
              weight="bold"
              accessibilityRole="header"
              className="mb-2 text-xl text-brand"
            >
              {title}
            </Text>
            {children}
          </View>
        </View>
      </ThemeScope>
    </Modal>
  );
}
