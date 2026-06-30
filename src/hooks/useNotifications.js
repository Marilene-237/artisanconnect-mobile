import { useEffect, useRef } from 'react'
import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
})

export function useNotifications(navigation) {
  const notifListener = useRef()
  const responseListener = useRef()

  useEffect(() => {
    // Push token désactivé temporairement (nécessite config Firebase)
    // registerForPushNotifications()

    notifListener.current = Notifications.addNotificationReceivedListener(notif => {
      console.log('Notification reçue:', notif)
    })

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data
      if (data?.screen && navigation) {
        navigation.navigate(data.screen, data.params || {})
      }
    })

    return () => {
      Notifications.removeNotificationSubscription(notifListener.current)
      Notifications.removeNotificationSubscription(responseListener.current)
    }
  }, [])
}

// Fonction conservée pour réactivation future une fois Firebase configuré
async function registerForPushNotifications() {
  if (!Device.isDevice) return
  try {
    const { status: existing } = await Notifications.getPermissionsAsync()
    let finalStatus = existing
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }
    if (finalStatus !== 'granted') return

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'ArtisanConnect',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D4AF37',
      })
    }
  } catch (e) {
    console.warn('Erreur notifications:', e)
  }
}