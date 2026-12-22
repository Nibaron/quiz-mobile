import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { errorMessage, statusOf } from '../api/client';
import { register } from '../api/endpoints';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { Text } from '../components/Text';
import { signIn } from '../features/auth';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { showToast } from '../store/toast';
import { emailRules, nameRules, newPasswordRules } from '../utils/form-rules';

interface Form {
  full_name: string;
  email: string;
  password: string;
  confirm: string;
}

export function RegisterScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Register'>) {
  const { t } = useTranslation();
  const next = route.params?.next;
  const { control, handleSubmit, getValues } = useForm<Form>({
    defaultValues: { full_name: '', email: '', password: '', confirm: '' },
  });

  const create = useMutation({
    mutationFn: async (form: Form) => {
      const email = form.email.trim();
      await register({
        full_name: form.full_name.trim(),
        email,
        password: form.password,
      });
      // The account exists now. If only signing in fails, the user continues
      // on the login screen instead of registering twice.
      return signIn(email, form.password).then(
        () => true,
        () => false,
      );
    },
    onSuccess: (signedIn, form) => {
      if (!signedIn) {
        showToast(t('auth.accountCreated'), 'success');
        navigation.replace('Login', { next, email: form.email.trim() });
      } else if (next) navigation.replace('Quiz', next);
      else navigation.popToTop();
    },
  });

  return (
    <FormScreen>
      <View className="gap-1">
        <Text weight="bold" className="text-2xl text-brand">
          {t('auth.registerTitle')}
        </Text>
        <Text className="text-muted">{t('auth.registerSubtitle')}</Text>
      </View>
      <Field
        control={control}
        name="full_name"
        label={t('auth.fullName')}
        placeholder={t('auth.fullNamePlaceholder')}
        rules={nameRules(t)}
        autoCapitalize="words"
        autoComplete="name"
      />
      <Field
        control={control}
        name="email"
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        rules={emailRules(t)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
        control={control}
        name="password"
        label={t('auth.password')}
        placeholder={t('auth.newPasswordPlaceholder')}
        rules={newPasswordRules(t)}
        password
        autoComplete="new-password"
      />
      <Field
        control={control}
        name="confirm"
        label={t('auth.confirmPassword')}
        placeholder={t('auth.confirmPasswordPlaceholder')}
        rules={{
          required: t('auth.confirmRequired'),
          validate: value =>
            value === getValues('password') || t('auth.passwordMismatch'),
        }}
        password
        autoComplete="new-password"
      />
      {create.error && (
        <Text className="text-danger" accessibilityLiveRegion="assertive">
          {statusOf(create.error) === 409
            ? t('auth.emailTaken')
            : errorMessage(
                create.error,
                t('auth.registerFailed'),
                t('common.networkError'),
              )}
        </Text>
      )}
      <Button
        testID="register-submit"
        title={t(
          create.isPending ? 'auth.creatingAccount' : 'auth.createAccount',
        )}
        busy={create.isPending}
        onPress={handleSubmit(form => create.mutate(form))}
      />
      <View className="flex-row items-center justify-center">
        <Text className="text-muted">{t('auth.haveAccount')}</Text>
        <Button
          title={t('auth.signIn')}
          variant="ghost"
          onPress={() => navigation.replace('Login', { next })}
        />
      </View>
    </FormScreen>
  );
}
