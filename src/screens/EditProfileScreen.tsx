import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { Camera, Trash2 } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import ImagePicker from 'react-native-image-crop-picker';

import { errorMessage } from '../api/client';
import { removeAvatar, updateAvatar, updateProfile } from '../api/endpoints';
import { queryClient } from '../api/queries';
import { updateSessionUser, useSessionUser } from '../api/session';
import type { UserProfile } from '../api/types';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { GuestPrompt } from '../components/GuestPrompt';
import { Text } from '../components/Text';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { showToast } from '../store/toast';
import { nameRules } from '../utils/form-rules';

const AVATAR_SIZE = 256;

const applyProfile = (profile: UserProfile) => {
  updateSessionUser({ full_name: profile.full_name, avatar: profile.avatar });
  // Names and pictures are part of the leaderboards
  queryClient.invalidateQueries({ queryKey: ['attempts'] });
  queryClient.invalidateQueries({ queryKey: ['overall'] });
};

/** Square JPEG as a data URL, which is what the API stores; null when cancelled. */
const pickAvatar = async () => {
  try {
    const image = await ImagePicker.openPicker({
      mediaType: 'photo',
      cropping: true,
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      includeBase64: true,
      forceJpg: true,
      compressImageQuality: 0.85,
    });
    return image.data ? `data:image/jpeg;base64,${image.data}` : null;
  } catch (error) {
    if ((error as { code?: string }).code === 'E_PICKER_CANCELLED') return null;
    throw error;
  }
};

export function EditProfileScreen({
  navigation,
}: NativeStackScreenProps<RootParams, 'EditProfile'>) {
  const { t } = useTranslation();
  const user = useSessionUser();
  const { control, handleSubmit } = useForm({
    defaultValues: { full_name: user?.full_name ?? '' },
  });
  const fail = (fallback: string) => (error: unknown) =>
    showToast(errorMessage(error, t(fallback), t('common.networkError')), 'error');

  const rename = useMutation({
    mutationFn: (name: string) => updateProfile(name.trim()),
    onSuccess: profile => {
      applyProfile(profile);
      showToast(t('profile.nameSaved'), 'success');
      navigation.goBack();
    },
    onError: fail('profile.nameFailed'),
  });

  const changePicture = useMutation({
    mutationFn: async () => {
      const picture = await pickAvatar();
      return picture ? updateAvatar(picture) : null;
    },
    onSuccess: profile => {
      if (!profile) return;
      applyProfile(profile);
      showToast(t('profile.pictureUpdated'), 'success');
    },
    onError: fail('profile.pictureFailed'),
  });

  const deletePicture = useMutation({
    mutationFn: removeAvatar,
    onSuccess: profile => {
      applyProfile(profile);
      showToast(t('profile.pictureRemoved'), 'success');
    },
    onError: fail('profile.pictureFailed'),
  });

  if (!user) return <GuestPrompt />;
  return (
    <FormScreen>
      <View className="items-center gap-4">
        <Avatar name={user.full_name} uri={user.avatar} size={112} />
        <View className="flex-row flex-wrap justify-center gap-3">
          <Button
            testID="avatar-change"
            title={t(user.avatar ? 'profile.change' : 'profile.upload')}
            icon={Camera}
            variant="outline"
            busy={changePicture.isPending}
            disabled={deletePicture.isPending}
            onPress={() => changePicture.mutate()}
          />
          {user.avatar && (
            <Button
              title={t('profile.remove')}
              icon={Trash2}
              variant="danger"
              busy={deletePicture.isPending}
              disabled={changePicture.isPending}
              onPress={() => deletePicture.mutate()}
            />
          )}
        </View>
      </View>
      <Field
        control={control}
        name="full_name"
        label={t('profile.fullName')}
        hint={t('profile.infoSubtitle')}
        rules={nameRules(t)}
        autoCapitalize="words"
      />
      <View className="gap-1">
        <Text weight="medium" className="text-sm text-brand">
          {t('profile.email')}
        </Text>
        <Text>{user.email}</Text>
        <Text className="text-sm text-muted">{t('profile.emailHint')}</Text>
      </View>
      <Button
        testID="profile-save"
        title={t(rename.isPending ? 'common.saving' : 'profile.saveChanges')}
        busy={rename.isPending}
        onPress={handleSubmit(form => rename.mutate(form.full_name))}
      />
    </FormScreen>
  );
}
