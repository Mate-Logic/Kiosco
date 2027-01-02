import { ActivityIndicator, Text, View } from 'react-native';

import { Paleta } from '@/constants/theme';

interface CargandoProps {
  texto: string;
  /** Sobre la cámara, el indicador y el texto van en blanco. */
  sobreOscuro?: boolean;
  className?: string;
}

/** Espera sin contenido que anticipar. Si se conoce la forma de lo que llega, usar `Esqueleto`. */
export function Cargando({ texto, sobreOscuro = false, className }: CargandoProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={texto}
      accessibilityLiveRegion="polite"
      className={`items-center justify-center gap-3 ${className ?? ''}`}>
      <ActivityIndicator size="large" color={sobreOscuro ? Paleta.sobrePrimario : Paleta.primario} />
      <Text className={`text-center text-base font-medium ${sobreOscuro ? 'text-white' : 'text-tinta-2'}`}>
        {texto}
      </Text>
    </View>
  );
}
