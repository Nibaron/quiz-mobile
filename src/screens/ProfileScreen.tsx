import React, { useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  ChevronRight,
  KeyRound,
  LogOut,
  Minus,
  Plus,
  UserPen,
  type LucideIcon,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { version } from '../../package.json';
import { useSessionUser } from '../api/session';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chips } from '../components/Chips';
import { IconButton } from '../components/IconButton';
import { Sheet } from '../components/Sheet';
import { Text } from '../components/Text';
import { signOut } from '../features/auth';
import {
  changeReminderTime,
  disableReminder,
  enableReminder,
  refreshReminderLanguage,
} from '../features/reminder';
import { LANGUAGES, translate } from '../i18n/translate';
import { useTranslation } from '../i18n/useTranslation';
import { useTabBarSpace } from '../navigation/TabBar';
import { useSettings, type ThemePreference } from '../store/settings';
import { showToast } from '../store/toast';
import { useTheme } from '../theme/ThemeProvider';

const THEMES: { key: ThemePreference; label: string }[] = [
  { key: 'system', label: 'profile.themeSystem' },
  { key: 'light', label: 'profile.themeLight' },
  { key: 'dark', label: 'profile.themeDark' },
];
const STEP_MINUTES = 30;
const DAY_MINUTES = 24 * 60;

function Row({
  icon: Icon,
  title,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  onPress: () => void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-12 flex-row items-center gap-3 active:opacity-70"
    >
      <Icon size={20} color={colors['accent-text']} />
      <Text weight="medium" className="flex-1 text-brand">
        {title}
      </Text>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
  );
}

function ReminderCard() {
  const { t, n } = useTranslation();
  const { colors } = useTheme();
  const reminder = useSettings(state => state.reminder);
  const time = n(
    `${String(reminder.hour).padStart(2, '0')}:${String(
      reminder.minute,
    ).padStart(2, '0')}`,
  );

  const toggle = async (enabled: boolean) => {
    if (!enabled) await disableReminder();
    else if (!(await enableReminder())) {
      showToast(t('profile.reminderDenied'), 'error');
    }
  };
  const move = (minutes: number) => {
    const total =
      (reminder.hour * 60 + reminder.minute + minutes + DAY_MINUTES) %
      DAY_MINUTES;
    changeReminderTime(Math.floor(total / 60), total % 60);
  };

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-3">
        <Bell size={20} color={colors['accent-text']} />
        <View className="flex-1">
          <Text weight="medium" className="text-brand">
            {t('profile.reminder')}
          </Text>
          <Text className="text-sm text-muted">
            {reminder.enabled
              ? t('profile.reminderText', { time })
              : t('profile.reminderOff')}
          </Text>
        </View>
        <Switch
          testID="reminder"
          accessibilityLabel={t('profile.reminder')}
          value={reminder.enabled}
          onValueChange={toggle}
          trackColor={{ true: colors.accent, false: colors.line }}
          thumbColor="#FFFFFF"
        />
      </View>
      {reminder.enabled && (
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-muted">
            {t('profile.reminderTime')}
          </Text>
          <View className="flex-row items-center gap-2">
            <IconButton
              icon={Minus}
              label={t('profile.earlier')}
              onPress={() => move(-STEP_MINUTES)}
              className="bg-soft"
            />
            <Text
              weight="bold"
              accessibilityLiveRegion="polite"
              className="w-16 text-center text-lg text-brand"
            >
              {time}
            </Text>
            <IconButton
              icon={Plus}
              label={t('profile.later')}
              onPress={() => move(STEP_MINUTES)}
              className="bg-soft"
            />
          </View>
        </View>
      )}
    </Card>
  );
}

export function ProfileScreen() {
  const bottomSpace = useTabBarSpace();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const user = useSessionUser();
  const { lang, theme, setLang, setTheme } = useSettings();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: bottomSpace, gap: 16 }}
      >
        <Text
          weight="bold"
          accessibilityRole="header"
          className="text-2xl text-brand"
        >
          {t('tabs.profile')}
        </Text>

        {user ? (
          <Card className="gap-2">
            <View className="mb-2 flex-row items-center gap-4">
              <Avatar name={user.full_name} uri={user.avatar} size={64} />
              <View className="flex-1">
                <Text
                  weight="bold"
                  className="text-xl text-brand"
                  numberOfLines={1}
                >
                  {user.full_name}
                </Text>
                <Text className="text-sm text-muted" numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>
            <Row
              testID="edit-profile"
              icon={UserPen}
              title={t('profile.edit')}
              onPress={() => navigation.navigate('EditProfile')}
            />
            <Row
              testID="change-password"
              icon={KeyRound}
              title={t('profile.passwordTitle')}
              onPress={() => navigation.navigate('ChangePassword')}
            />
          </Card>
        ) : (
          <Card className="gap-3">
            <Text weight="semibold" className="text-lg text-brand">
              {t('profile.guestTitle')}
            </Text>
            <Text className="text-muted">{t('guest.text')}</Text>
            <Button
              testID="profile-sign-in"
              title={t('auth.signIn')}
              onPress={() => navigation.navigate('Login')}
            />
          </Card>
        )}

        <Text weight="bold" className="text-xl text-brand">
          {t('profile.settings')}
        </Text>
        <Card className="gap-4">
          <View className="gap-2">
            <Text weight="medium" className="text-brand">
              {t('profile.language')}
            </Text>
            <Chips
              label={t('profile.language')}
              value={lang}
              onChange={next => {
                setLang(next);
                refreshReminderLanguage();
              }}
              options={LANGUAGES.map(key => ({
                key,
                label: translate(key, 'meta.languageName'),
              }))}
            />
          </View>
          <View className="gap-2">
            <Text weight="medium" className="text-brand">
              {t('profile.theme')}
            </Text>
            <Chips
              label={t('profile.theme')}
              value={theme}
              onChange={setTheme}
              options={THEMES.map(item => ({
                key: item.key,
                label: t(item.label),
              }))}
            />
          </View>
        </Card>
        <ReminderCard />

        {user && (
          <Button
            testID="sign-out"
            title={t('profile.logout')}
            icon={LogOut}
            variant="danger"
            onPress={() => setConfirmOpen(true)}
          />
        )}
        <Text className="text-center text-sm text-muted">
          {t('profile.version', { version })}
        </Text>
      </ScrollView>

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('profile.logoutTitle')}
      >
        <Text className="text-muted">{t('profile.logoutText')}</Text>
        <View className="mt-5 flex-row gap-3">
          <Button
            title={t('common.cancel')}
            variant="outline"
            onPress={() => setConfirmOpen(false)}
            className="flex-1"
          />
          <Button
            testID="sign-out-confirm"
            title={t('profile.logout')}
            variant="danger"
            onPress={() => {
              setConfirmOpen(false);
              signOut();
            }}
            className="flex-1"
          />
        </View>
      </Sheet>
    </SafeAreaView>
  );
}
