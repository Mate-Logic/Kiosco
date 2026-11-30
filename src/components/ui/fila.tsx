import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Paleta } from '@/constants/theme';

import { Icono, icono, type NombreIcono } from './icono';

interface FilaDatoProps {
  etiqueta: string;
  valor?: string;
  children?: ReactNode;
  primera?: boolean;
}

/** Fila etiqueta/valor dentro de una superficie; las siguientes llevan divisor fino. */
export function FilaDato({ etiqueta, valor, children, primera = false }: FilaDatoProps) {
  return (
    <View
      className={`min-h-[52px] flex-row items-center justify-between gap-4 px-4 py-3 ${
        primera ? '' : 'border-t border-linea'
      }`}>
      <Text className="text-[15px] text-tinta-2">{etiqueta}</Text>
      {children ?? (
        <Text numberOfLines={1} className="shrink text-right text-[15px] font-semibold text-tinta">
          {valor}
        </Text>
      )}
    </View>
  );
}

interface FilaAccionProps {
  texto: string;
  icono: NombreIcono;
  colorIcono?: string;
  onPress: () => void;
  primera?: boolean;
}

/** Fila navegable con ícono a la izquierda y chevron a la derecha. */
export function FilaAccion({ texto, icono: nombreIcono, colorIcono, onPress, primera = false }: FilaAccionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={`min-h-[56px] flex-row items-center gap-3.5 px-4 active:bg-campo ${
        primera ? '' : 'border-t border-linea'
      }`}>
      <Icono nombre={nombreIcono} color={colorIcono ?? Paleta.tinta2} tamano={22} />
      <Text className="flex-1 text-base font-medium text-tinta">{texto}</Text>
      <Icono nombre={icono('chevron.right', 'chevron_right')} color={Paleta.tinta3} tamano={20} />
    </Pressable>
  );
}
