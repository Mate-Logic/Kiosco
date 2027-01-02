import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const DURACION_MS = 1200;

/** Bloque gris con una franja clara que lo recorre. Con "reducir movimiento" queda quieto. */
export function Brillo({ className }: { className?: string }) {
  const avance = useSharedValue(-100);

  useEffect(() => {
    avance.set(withRepeat(withTiming(100, { duration: DURACION_MS, easing: Easing.inOut(Easing.ease) }), -1));
  }, [avance]);

  const recorrido = useAnimatedStyle(() => ({ transform: [{ translateX: `${avance.get()}%` }] }));

  return (
    <View pointerEvents="none" className={`overflow-hidden rounded-md bg-contorno/25 ${className ?? ''}`}>
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }, recorrido]}>
        <View className="h-full w-2/5 self-center bg-superficie/60" />
      </Animated.View>
    </View>
  );
}

interface EsqueletoProps {
  cargando: boolean;
  /** Contenido real; mientras carga se le pasan datos de muestra, que solo definen el tamaño. */
  children: ReactNode;
}

/** Tapa el contenido con un brillo de su mismo tamaño, sin duplicar el diseño de la pantalla. */
export function Esqueleto({ cargando, children }: EsqueletoProps) {
  if (!cargando) {
    return children;
  }
  return (
    <View
      className="max-w-full self-start"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden>
      <View className="opacity-0">{children}</View>
      <Brillo className="absolute inset-x-0 inset-y-0.5" />
    </View>
  );
}
