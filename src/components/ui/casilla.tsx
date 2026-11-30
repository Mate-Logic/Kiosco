import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Paleta } from '@/constants/theme';

import { Icono, icono } from './icono';

interface CasillaProps {
  marcada: boolean;
  onCambiar: (marcada: boolean) => void;
  children: ReactNode;
}

/** Casilla de verificación de Material con su texto; toda la fila es tocable. */
export function Casilla({ marcada, onCambiar, children }: CasillaProps) {
  return (
    <Pressable
      onPress={() => onCambiar(!marcada)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marcada }}
      className="min-h-[48px] flex-row items-start gap-3 rounded-xl py-2 active:bg-campo">
      <View
        className={`mt-0.5 h-6 w-6 items-center justify-center rounded-md ${
          marcada ? 'bg-primario' : 'border-2 border-contorno bg-superficie'
        }`}>
        {marcada ? <Icono nombre={icono('checkmark', 'check')} color={Paleta.sobrePrimario} tamano={18} /> : null}
      </View>
      <Text className="flex-1 text-[15px] leading-[22px] text-tinta">{children}</Text>
    </Pressable>
  );
}
