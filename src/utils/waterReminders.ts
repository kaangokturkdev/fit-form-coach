import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { WaterReminderSettings } from '../types';

// Uygulama açıkken de bildirim gösterilsin
if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Expo Go ortamında handler hatası olursa yoksay
  }
}

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export function getReminderTimes(
  settings: WaterReminderSettings
): Array<{ hour: number; minute: number }> {
  const times: Array<{ hour: number; minute: number }> = [];
  const stepMin = Math.round(settings.intervalHours * 60);
  const startMin = settings.startHour * 60;
  const endMin = settings.endHour * 60;

  for (let m = startMin; m <= endMin; m += stepMin) {
    times.push({ hour: Math.floor(m / 60), minute: m % 60 });
  }
  return times;
}

async function cancelExistingWaterReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content?.data?.kind === 'water-reminder') {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }
  } catch {
    // Sessizce yoksay
  }
}

export async function syncWaterReminders(
  settings: WaterReminderSettings
): Promise<{ ok: boolean; count: number; message: string }> {
  if (Platform.OS === 'web') {
    return {
      ok: true,
      count: getReminderTimes(settings).length,
      message:
        'Ayar kaydedildi. Yerel telefon bildirimleri Expo Go (iOS/Android) üzerinde çalışır.',
    };
  }

  try {
    await cancelExistingWaterReminders();

    if (!settings.enabled) {
      return { ok: true, count: 0, message: 'Su hatırlatıcıları kapatıldı.' };
    }

    const granted = await ensurePermission();
    if (!granted) {
      return {
        ok: false,
        count: 0,
        message:
          'Bildirim izni verilmedi. Telefon ayarlarından Expo Go bildirimlerine izin verin.',
      };
    }

    const times = getReminderTimes(settings);
    const messages = [
      'Cilt elastikiyeti ve kas onarımı için 1 bardak su iç!',
      'Su molası! Günlük 3 L hedefine bir adım daha yaklaş.',
      'Hidrasyon zamanı! Bir büyük bardak (250–300 ml) su içmeyi unutma.',
    ];

    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Su İçme Zamanı',
          body: messages[i % messages.length],
          sound: true,
          data: { kind: 'water-reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: t.hour,
          minute: t.minute,
        },
      });
    }

    return {
      ok: true,
      count: times.length,
      message: `Her ${settings.intervalHours} saatte bir (0${settings.startHour}:00–${settings.endHour}:00) günde ${times.length} hatırlatıcı kuruldu.`,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      count: 0,
      message: `Bildirim planlanamadı: ${detail}`,
    };
  }
}

export async function sendTestWaterReminder(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      message: 'Test bildirimi telefonunuzda Expo Go üzerinden çalışır.',
    };
  }

  try {
    const granted = await ensurePermission();
    if (!granted) {
      return {
        ok: false,
        message: 'Bildirim izni gerekli. Lütfen bildirimlere izin verin.',
      };
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💧 Su İçme Zamanı (Test)',
        body: 'Harika! Su hatırlatıcın sorunsuz çalışıyor. Şimdi bir bardak su içebilirsin.',
        sound: true,
        data: { kind: 'water-reminder-test' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
      },
    });

    return {
      ok: true,
      message: 'Test bildirimi 5 saniye sonra telefonuna gelecek!',
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      message: `Test bildirimi gönderilemedi: ${detail}`,
    };
  }
}
