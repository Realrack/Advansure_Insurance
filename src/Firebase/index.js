import {Platform} from 'react-native';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  EventType,
} from '@notifee/react-native';

export const NOTIFICATION_CHANNEL_ID = 'TDICRMSOFTWARE';
export const SUMMARY_ID = 26;

export const RegisterNotificationHandler = async () => {
  notifee.onBackgroundEvent(async ({type, detail}) => {
    if (type === EventType.PRESS) {
    }
  });

  Platform.OS === 'android' &&
    notifee.createChannel(
      {
        id: NOTIFICATION_CHANNEL_ID, // (required)
        name: 'Primary Notification Channel', // (required)
        description:
          'Primary notification channel to deliver mostly required notifications', // (optional) default: undefined.
        sound: 'notification', // (optional) See `soundName` parameter of `localNotification` function
        importance: AndroidImportance.HIGH, // (optional) default: 4. Int value of the Android notification importance
        vibration: true, // (optional) default: true. Creates the default vibration patten if true.
      },
      // created => {}, // (optional) callback returns whether the channel was created, false means it already existed.
    );
};

export const displayNotification = async remoteMessage => {
  const message = remoteMessage.notification;
  const notification = {
    title: message.title || 'TDI CRM Software',
    body: message.body,
    android: {
      style: {type: AndroidStyle.BIGTEXT, text: message?.body || '-'},
      group: message.context,
      tag: message.context,
      channelId: NOTIFICATION_CHANNEL_ID,
      smallIcon: 'ic_launcher',
      importance: AndroidImportance.HIGH,
      // pressAction is needed if you want the notification to open the app when pressed
      pressAction: {
        id: NOTIFICATION_CHANNEL_ID,
      },
    },
  };
  sendIt(notification);
};

export const sendIt = notification => {
  notifee.displayNotification(notification);
};
