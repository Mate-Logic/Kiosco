import { useRef } from 'react';
import { Platform } from 'react-native';

/**
 * En iOS no se puede presentar un Modal mientras otro se está cerrando.
 * `programar` difiere la acción hasta el `onDismiss` del modal que se cierra;
 * en Android y web la ejecuta de inmediato.
 */
export function useAccionTrasCerrarModal() {
  const pendiente = useRef<(() => void) | null>(null);

  const programar = (accion: () => void) => {
    if (Platform.OS === 'ios') {
      pendiente.current = accion;
    } else {
      accion();
    }
  };

  const ejecutarPendiente = () => {
    const accion = pendiente.current;
    pendiente.current = null;
    accion?.();
  };

  return { programar, ejecutarPendiente };
}
