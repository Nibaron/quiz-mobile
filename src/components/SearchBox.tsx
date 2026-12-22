import React from 'react';
import { TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { IconButton } from './IconButton';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function SearchBox({ value, onChange, placeholder }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View className="h-12 flex-row items-center rounded-xl border border-line bg-surface pl-3">
      <Search size={18} color={colors.muted} />
      <TextInput
        testID="search"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        returnKeyType="search"
        className="h-12 flex-1 px-2 py-0 text-base text-foreground"
        style={{ fontFamily: 'HindSiliguri-Regular' }}
      />
      {value ? (
        <IconButton
          icon={X}
          label={t('common.clearSearch')}
          color={colors.muted}
          onPress={() => onChange('')}
        />
      ) : null}
    </View>
  );
}
