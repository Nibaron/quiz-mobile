import notifications, {
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
} from 'react-native-notify-kit';

import { translate } from '../i18n/translate';
import { useSettings } from '../store/settings';

const REMINDER_ID = 'daily-reminder';

/** Next time the clock shows hour:minute. */
export const nextOccurrence = (hour: number, minute: number, now = new Date()) => {
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
};

const schedule = async () => {
  const { lang, reminder } = useSettings.getState();
  const channelId = await notifications.createChannel({
    id: REMINDER_ID,
    name: translate(lang, 'profile.reminderChannel'),
  });
  await notifications.createTriggerNotification(
    {
      id: REMINDER_ID,
      title: translate(lang, 'profile.reminderTitle'),
      body: translate(lang, 'profile.reminderBody'),
      android: {
        channelId,
        smallIcon: 'ic_notification',
        color: '#7C3AED',
        pressAction: { id: 'default' },
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: nextOccurrence(reminder.hour, reminder.minute).getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
};

/** Turns the reminder on. False when the user does not allow notifications. */
export const enableReminder = async () => {
  const { authorizationStatus } = await notifications.requestPermission();
  if (authorizationStatus < AuthorizationStatus.AUTHORIZED) return false;
  useSettings.getState().setReminder({ enabled: true });
  await schedule();
  return true;
};

export const disableReminder = async () => {
  useSettings.getState().setReminder({ enabled: false });
  await notifications.cancelTriggerNotification(REMINDER_ID);
};

export const changeReminderTime = async (hour: number, minute: number) => {
  useSettings.getState().setReminder({ hour, minute });
  if (useSettings.getState().reminder.enabled) await schedule();
};

/** The text of a scheduled notification is fixed, so a new language needs a new one. */
export const refreshReminderLanguage = async () => {
  if (useSettings.getState().reminder.enabled) await schedule();
};
