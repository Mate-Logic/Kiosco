import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** Margen para que Android termine de destruir el diálogo anterior antes de abrir el siguiente. */
const DEMORA_ANDROID_MS = 150;
/** Respaldo en iOS/web por si `onDismiss` no se dispara (ej. animaciones desactivadas). */
const RESPALDO_DISMISS_MS = 400;

/**
 * Evita superponer un Modal nuevo mientras otro se está cerrando.
 * En iOS y web espera a `onDismiss` (con respaldo por tiempo); en Android
 * espera un margen breve porque `Modal` no emite `onDismiss`.
 */
export function useAccionTrasCerrarModal() {
  const pendiente = useRef<(() => void) | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const limpiarTemporizador = useCallback(() => {
    if (temporizador.current !== null) {
      clearTimeout(temporizador.current);
      temporizador.current = null;
    }
  }, []);

  const ejecutarPendiente = useCallback(() => {
    limpiarTemporizador();
    const accion = pendiente.current;
    pendiente.current = null;
    accion?.();
  }, [limpiarTemporizador]);

  const programar = useCallback(
    (accion: () => void) => {
      limpiarTemporizador();
      pendiente.current = accion;
      const demora = Platform.OS === 'android' ? DEMORA_ANDROID_MS : RESPALDO_DISMISS_MS;
      temporizador.current = setTimeout(ejecutarPendiente, demora);
    },
    [ejecutarPendiente, limpiarTemporizador]
  );

  useEffect(() => {
    return () => {
      limpiarTemporizador();
      pendiente.current = null;
    };
  }, [limpiarTemporizador]);

  return { programar, ejecutarPendiente };
}
