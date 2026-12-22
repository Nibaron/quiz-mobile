import React, { useState } from 'react';
import {
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
} from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react-native';

import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface Props<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  rules?: Omit<
    RegisterOptions<T, FieldPath<T>>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >;
  hint?: string;
  /** Hides the text and adds a button to show it. */
  password?: boolean;
  inputRef?: React.Ref<TextInputInstance>;
}

export function Field<T extends FieldValues>({
  control,
  name,
  label,
  rules,
  hint,
  password,
  inputRef,
  ...input
}: Props<T>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const { field, fieldState } = useController({ control, name, rules });
  const error = fieldState.error?.message;

  return (
    <View className="gap-1">
      <Text weight="medium" className="text-sm text-brand">
        {label}
      </Text>
      <View
        className={`flex-row items-center rounded-xl border bg-surface ${
          error ? 'border-danger' : 'border-line'
        }`}
      >
        <TextInput
          ref={inputRef}
          testID={`field-${name}`}
          accessibilityLabel={label}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          placeholderTextColor={colors.muted}
          secureTextEntry={password && !visible}
          autoCapitalize={password ? 'none' : undefined}
          className="h-12 flex-1 px-3 py-0 text-base text-foreground"
          style={{ fontFamily: 'HindSiliguri-Regular' }}
          {...input}
        />
        {password && (
          <IconButton
            icon={visible ? EyeOff : Eye}
            label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
            color={colors.muted}
            onPress={() => setVisible(value => !value)}
          />
        )}
      </View>
      {error ? (
        <Text className="text-sm text-danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text className="text-sm text-muted">{hint}</Text>
      ) : null}
    </View>
  );
}
