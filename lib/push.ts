import webpush, { type PushSubscription, type SendResult } from 'web-push';

let configured = false;

function configureVapid() {
  if (configured) return;
  const subject = process.env.VAPID_SUBJECT;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!subject || !publicKey || !privateKey)
    throw new Error('Falta configurar VAPID_SUBJECT, VAPID_PUBLIC_KEY y VAPID_PRIVATE_KEY');
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

export async function sendPushNotification(
  subscription: PushSubscription,
  payload: Record<string, unknown>,
): Promise<SendResult> {
  configureVapid();
  return webpush.sendNotification(subscription, JSON.stringify(payload));
}
