import React, { useRef } from 'react';
import { Image, View, type TextInputInstance } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { errorMessage } from '../api/client';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { Text } from '../components/Text';
import { signIn } from '../features/auth';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { emailRules } from '../utils/form-rules';

const LOGO = require('../assets/logo.png');

export function LoginScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Login'>) {
  const { t } = useTranslation();
  const next = route.params?.next;
  const passwordInput = useRef<TextInputInstance>(null);
  const { control, handleSubmit } = useForm({
    defaultValues: { email: route.params?.email ?? '', password: '' },
  });

  const login = useMutation({
    mutationFn: (form: { email: string; password: string }) =>
      signIn(form.email.trim(), form.password),
    onSuccess: () => {
      if (next) navigation.replace('Quiz', next);
      else navigation.popToTop();
    },
  });
  const submit = handleSubmit(form => login.mutate(form));

  return (
    <FormScreen>
      <View className="items-center gap-2">
        <Image source={LOGO} style={{ width: 72, height: 72 }} />
        <Text weight="bold" className="text-2xl text-brand">
          {t('auth.loginTitle')}
        </Text>
        <Text className="text-center text-muted">
          {t('auth.loginSubtitle')}
        </Text>
      </View>
      <Field
        control={control}
        name="email"
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        rules={emailRules(t)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() => passwordInput.current?.focus()}
      />
      <Field
        control={control}
        name="password"
        label={t('auth.password')}
        placeholder={t('auth.passwordPlaceholder')}
        rules={{ required: t('auth.passwordRequired') }}
        password
        inputRef={passwordInput}
        autoComplete="current-password"
        returnKeyType="done"
        onSubmitEditing={() => submit()}
      />
      {login.error && (
        <Text
          testID="login-error"
          className="text-danger"
          accessibilityLiveRegion="assertive"
        >
          {errorMessage(
            login.error,
            t('auth.signInFailed'),
            t('common.networkError'),
          )}
        </Text>
      )}
      <Button
        testID="login-submit"
        title={t(login.isPending ? 'auth.signingIn' : 'auth.signIn')}
        busy={login.isPending}
        onPress={submit}
      />
      <View className="flex-row items-center justify-center">
        <Text className="text-muted">{t('auth.noAccount')}</Text>
        <Button
          title={t('auth.createOne')}
          variant="ghost"
          onPress={() => navigation.replace('Register', { next })}
        />
      </View>
    </FormScreen>
  );
}
