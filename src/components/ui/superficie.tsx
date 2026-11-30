import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { Sombra } from '@/constants/theme';

interface SuperficieProps extends PropsWithChildren {
  className?: string;
}

/** Contenedor blanco plano con una sola sombra suave. Nunca se anida dentro de otra superficie. */
export function Superficie({ className, children }: SuperficieProps) {
  return (
    <View style={Sombra.suave} className={`rounded-2xl bg-superficie ${className ?? ''}`}>
      {children}
    </View>
  );
}
