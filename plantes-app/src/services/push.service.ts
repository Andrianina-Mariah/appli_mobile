import { Preferences } from '@capacitor/preferences';
import { PushNotifications } from '@capacitor/push-notifications';

import { deleteDoc, doc, setDoc } from 'firebase/firestore';

import { db } from '../firebase/config';

export const pushService = {
  async register(uid: string): Promise<void> {
    const permission = await PushNotifications.requestPermissions();
    if (permission.receive !== 'granted') return;

    await PushNotifications.removeAllListeners();
    await PushNotifications.addListener('registration', async (token) => {
      await Preferences.set({ key: 'fcmToken', value: token.value });
      await setDoc(doc(db, 'users', uid, 'devices', token.value), {
        token: token.value,
        registeredAt: Date.now(),
      });
    });
    await PushNotifications.register();
  },
  async removeCurrentToken(uid: string): Promise<void> {
    const result = await Preferences.get({ key: 'fcmToken' });
    if (!result.value) return;
    await deleteDoc(doc(db, 'users', uid, 'devices', result.value));
    await Preferences.remove({ key: 'fcmToken' });
  },
};
