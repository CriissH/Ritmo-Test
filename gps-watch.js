/*
 * Observador de GPS para las salidas.
 *
 * - En la app de Android usa un servicio en primer plano (@capacitor-community/background-geolocation):
 *   Android mantiene viva la app con la pantalla apagada o en segundo plano y muestra una notificación
 *   persistente que avisa que se está registrando el recorrido.
 * - En el navegador / PWA usa navigator.geolocation. Ahí ningún sitio web puede garantizar el segundo plano.
 *
 * Los dos caminos le entregan a la app lecturas con el mismo formato que navigator.geolocation.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  getDistanceFilterMeters,
  getTrackingNotificationText,
  toWebError,
  toWebPosition,
} from './gps-position.js';

const BackgroundGeolocation = registerPlugin('BackgroundGeolocation');

/** Solo Android tiene servicio en primer plano configurado en este proyecto. */
export function canTrackInBackground() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

// Android 13+ exige el permiso de notificaciones para mostrar el aviso. Sin él el servicio igual funciona,
// pero el aviso no se ve; por eso se pide antes de empezar y solo se informa si el usuario lo rechaza.
async function ensureNotificationPermission() {
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return true;
    if (current.display === 'denied') return false;
    return (await LocalNotifications.requestPermissions()).display === 'granted';
  } catch {
    return false;
  }
}

function startNativeWatch(activity, onPosition, onError, onNotificationsDenied) {
  const handle = { kind: 'native', watcherId: null, stopped: false };
  const notification = getTrackingNotificationText(activity);

  (async () => {
    const notificationsAllowed = await ensureNotificationPermission();
    if (handle.stopped) return;
    if (!notificationsAllowed) onNotificationsDenied?.();
    try {
      const watcherId = await BackgroundGeolocation.addWatcher({
        backgroundTitle: notification.title,
        backgroundMessage: notification.message,
        requestPermissions: true,
        stale: false,
        distanceFilter: getDistanceFilterMeters(activity),
      }, (location, error) => {
        if (handle.stopped) return;
        if (error) onError(toWebError(error));
        else if (location) onPosition(toWebPosition(location));
      });
      // Si se pausó o canceló mientras el plugin todavía arrancaba, se apaga apenas esté listo.
      if (handle.stopped) await BackgroundGeolocation.removeWatcher({ id: watcherId });
      else handle.watcherId = watcherId;
    } catch (error) {
      if (!handle.stopped) onError(toWebError(error));
    }
  })();

  return handle;
}

/**
 * Empieza a escuchar la ubicación. Devuelve un identificador para pasarle a stopGpsWatch.
 * @param {string} activity walking | running | cycling
 * @param {(position: GeolocationPosition) => void} onPosition
 * @param {(error: {code: number, message: string}) => void} onError  code 1 = sin permiso; otros = temporales
 * @param {{ onNotificationsDenied?: () => void }} [options]
 */
export function startGpsWatch(activity, onPosition, onError, { onNotificationsDenied } = {}) {
  if (canTrackInBackground()) return startNativeWatch(activity, onPosition, onError, onNotificationsDenied);
  const id = navigator.geolocation.watchPosition(onPosition, onError, {
    enableHighAccuracy: true,
    maximumAge: 1000,
    timeout: 30000,
  });
  return { kind: 'web', id };
}

/** Apaga el GPS (y, en Android, el servicio y su notificación). Es seguro llamarla con null o más de una vez. */
export function stopGpsWatch(handle) {
  if (!handle) return;
  handle.stopped = true;
  if (handle.kind === 'web') {
    navigator.geolocation?.clearWatch(handle.id);
  } else if (handle.watcherId != null) {
    const id = handle.watcherId;
    handle.watcherId = null;
    BackgroundGeolocation.removeWatcher({ id }).catch(() => {});
  }
}
