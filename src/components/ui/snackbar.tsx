import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Paleta, Sombra } from '@/constants/theme';

const DURACION_MS = 3000;

/** Estado de un snackbar de Material: `avisar` muestra el mensaje y lo oculta solo. */
export function useSnackbar() {
  const [aviso, setAviso] = useState<{ texto: string; id: number } | null>(null);

  useEffect(() => {
    if (!aviso) {
      return;
    }
    const temporizador = setTimeout(() => setAviso(null), DURACION_MS);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  const avisar = useCallback((texto: string) => setAviso({ texto, id: Date.now() }), []);

  return { mensaje: aviso?.texto ?? null, avisar };
}

interface SnackbarProps {
  mensaje: string | null;
  /** Acompaña el mensaje con un indicador mientras dura una tarea. */
  cargando?: boolean;
  /** Distancia desde el borde inferior (por ejemplo, sobre la barra de navegación). */
  inferior?: number;
}

/** Confirmación breve y no bloqueante (superficie inversa, sin acciones). */
export function Snackbar({ mensaje, cargando = false, inferior = 16 }: SnackbarProps) {
  if (!mensaje) {
    return null;
  }
  return (
    <View pointerEvents="none" className="absolute left-4 right-4" style={{ bottom: inferior }}>
      <View
        style={Sombra.suave}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        className="min-h-[48px] flex-row items-center gap-3 rounded-xl bg-inversa px-4 py-3">
        {cargando ? <ActivityIndicator size="small" color={Paleta.sobrePrimario} /> : null}
        <Text className="shrink text-[15px] text-white">{mensaje}</Text>
      </View>
    </View>
  );
}
