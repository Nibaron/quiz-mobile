import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { errorMessage } from '../api/client';
import { changePassword } from '../api/endpoints';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { Text } from '../components/Text';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { showToast } from '../store/toast';
import { newPasswordRules } from '../utils/form-rules';

interface Form {
  current: string;
  password: string;
  confirm: string;
}

export function ChangePasswordScreen({
  navigation,
}: NativeStackScreenProps<RootParams, 'ChangePassword'>) {
  const { t } = useTranslation();
  const { control, handleSubmit, getValues } = useForm<Form>({
    defaultValues: { current: '', password: '', confirm: '' },
  });
  const change = useMutation({
    mutationFn: (form: Form) => changePassword(form.current, form.password),
    onSuccess: () => {
      showToast(t('profile.passwordUpdated'), 'success');
      navigation.goBack();
    },
  });
  const rules = newPasswordRules(t);

  return (
    <FormScreen>
      <Text className="text-muted">{t('profile.passwordSubtitle')}</Text>
      <Field
        control={control}
        name="current"
        label={t('profile.currentPassword')}
        rules={{ required: t('profile.currentRequired') }}
        password
        autoComplete="current-password"
      />
      <Field
        control={control}
        name="password"
        label={t('profile.newPassword')}
        rules={{
          ...rules,
          validate: value =>
            value !== getValues('current') || t('profile.samePassword'),
        }}
        password
        autoComplete="new-password"
      />
      <Field
        control={control}
        name="confirm"
        label={t('profile.confirmPassword')}
        rules={{
          required: t('auth.confirmRequired'),
          validate: value =>
            value === getValues('password') || t('auth.passwordMismatch'),
        }}
        password
        autoComplete="new-password"
      />
      {change.error && (
        <Text className="text-danger" accessibilityLiveRegion="assertive">
          {errorMessage(
            change.error,
            t('profile.passwordFailed'),
            t('common.networkError'),
          )}
        </Text>
      )}
      <Button
        testID="password-save"
        title={t(change.isPending ? 'common.saving' : 'profile.updatePassword')}
        busy={change.isPending}
        onPress={handleSubmit(form => change.mutate(form))}
      />
    </FormScreen>
  );
}
