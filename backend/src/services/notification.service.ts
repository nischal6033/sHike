import cron from 'node-cron';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { User } from '../models/User.model';
import { Hike } from '../models/Hike.model';
import { Participant } from '../models/Participant.model';

/** Lazily initialised Firebase Admin app */
let firebaseApp: import('firebase-admin').app.App | null = null;

function getFirebaseApp() {
  if (firebaseApp) return firebaseApp;
  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_PRIVATE_KEY || !env.FIREBASE_CLIENT_EMAIL) {
    return null;
  }
  // Dynamic import to avoid crashing when Firebase is not configured
  const admin = require('firebase-admin') as typeof import('firebase-admin');
  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
    }),
  });
  return firebaseApp;
}

export type NotificationType =
  | 'new_message'
  | 'join_request'
  | 'join_approved'
  | 'join_declined'
  | 'hike_cancelled'
  | 'hike_reminder';

export async function sendPushNotification(
  userId: string,
  type: NotificationType,
  data: Record<string, string>,
): Promise<void> {
  const app = getFirebaseApp();
  if (!app) {
    logger.debug({ userId, type }, '[DEV] Push notification (Firebase not configured)');
    return;
  }

  try {
    const user = await User.findById(userId).select('pushTokens');
    if (!user || !user.pushTokens.length) return;

    const admin = require('firebase-admin') as typeof import('firebase-admin');
    const messaging = admin.messaging(app);

    const notificationContent = getNotificationContent(type, data);

    await messaging.sendEachForMulticast({
      tokens: user.pushTokens,
      notification: notificationContent,
      data: { type, ...data },
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    });

    logger.info({ userId, type }, 'Push notification sent');
  } catch (err) {
    logger.error({ err, userId, type }, 'Failed to send push notification');
  }
}

function getNotificationContent(
  type: NotificationType,
  data: Record<string, string>,
): { title: string; body: string } {
  switch (type) {
    case 'new_message':
      return { title: `New message from ${data.senderName ?? 'someone'}`, body: 'You have a new message' };
    case 'join_request':
      return { title: 'New join request', body: `${data.userName ?? 'Someone'} wants to join "${data.hikeTitle ?? 'your hike'}"` };
    case 'join_approved':
      return { title: 'Join request approved! 🥾', body: `You\'re going on "${data.hikeTitle ?? 'a hike'}"` };
    case 'join_declined':
      return { title: 'Join request declined', body: `Your request for "${data.hikeTitle ?? 'a hike'}" was not approved` };
    case 'hike_cancelled':
      return { title: 'Hike cancelled', body: `"${data.hikeTitle ?? 'A hike'}" has been cancelled` };
    case 'hike_reminder':
      return { title: 'Hike tomorrow! 🥾', body: `Don\'t forget "${data.hikeTitle ?? 'your hike'}" is tomorrow` };
    default:
      return { title: 'Hiking Buddy', body: 'You have a new notification' };
  }
}

/** Schedule background cron jobs */
export function scheduleCronJobs(): void {
  // Send hike reminders daily at 9am
  cron.schedule('0 9 * * *', async () => {
    logger.info('Running hike reminder cron job');
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayStart = new Date(tomorrow.setHours(0, 0, 0, 0));
      const dayEnd = new Date(tomorrow.setHours(23, 59, 59, 999));

      const hikes = await Hike.find({
        date: { $gte: dayStart, $lte: dayEnd },
        status: { $in: ['open', 'full'] },
      }).lean();

      for (const hike of hikes) {
        const participants = await Participant.find({
          hikeId: hike._id,
          status: 'joined',
        }).lean();

        for (const p of participants) {
          await sendPushNotification(p.userId.toString(), 'hike_reminder', {
            hikeTitle: hike.title,
            hikeId: hike._id.toString(),
          });
        }
        // Also notify organizer
        await sendPushNotification(hike.organizerId.toString(), 'hike_reminder', {
          hikeTitle: hike.title,
          hikeId: hike._id.toString(),
        });
      }
    } catch (err) {
      logger.error({ err }, 'Hike reminder cron job failed');
    }
  });

  // Mark past hikes as completed daily at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      await Hike.updateMany(
        { date: { $lt: yesterday }, status: { $in: ['open', 'full'] } },
        { $set: { status: 'completed' } },
      );
      logger.info('Past hikes marked as completed');
    } catch (err) {
      logger.error({ err }, 'Hike completion cron failed');
    }
  });

  logger.info('Cron jobs scheduled');
}
