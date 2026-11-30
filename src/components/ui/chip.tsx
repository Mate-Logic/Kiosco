import { Pressable, Text } from 'react-native';

import { Paleta } from '@/constants/theme';

import { Icono, type NombreIcono } from './icono';

interface ChipProps {
  texto: string;
  activo: boolean;
  onPress: () => void;
  tono?: 'primario' | 'alerta';
  icono?: NombreIcono;
}

/** Chip de filtro: blanco con línea fina en reposo, tonal cuando está seleccionado. */
export function Chip({ texto, activo, onPress, tono = 'primario', icono }: ChipProps) {
  const activoFondo = tono === 'alerta' ? 'border-alerta-suave bg-alerta-suave' : 'border-primario-suave bg-primario-suave';
  const activoTexto = tono === 'alerta' ? 'text-alerta-tinta' : 'text-primario-tinta';
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      className={`min-h-[40px] flex-row items-center gap-1.5 rounded-full border px-4 active:opacity-80 ${
        activo ? activoFondo : 'border-contorno bg-superficie'
      }`}>
      {icono ? (
        <Icono
          nombre={icono}
          tamano={18}
          color={activo ? (tono === 'alerta' ? Paleta.alertaTinta : Paleta.primarioTinta) : Paleta.tinta2}
        />
      ) : null}
      <Text className={`text-[15px] ${activo ? `font-semibold ${activoTexto}` : 'font-medium text-tinta-2'}`}>
        {texto}
      </Text>
    </Pressable>
  );
}
