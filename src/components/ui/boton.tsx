import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Paleta, Sombra } from '@/constants/theme';

import { Icono, type NombreIcono } from './icono';

type VarianteBoton = 'primario' | 'tonal' | 'texto' | 'peligro';

const FONDOS: Record<VarianteBoton, string> = {
  primario: 'bg-primario active:bg-primario-presionado',
  tonal: 'bg-primario-suave active:bg-primario-suave-presionado',
  texto: 'bg-transparent active:bg-campo',
  peligro: 'bg-transparent active:bg-peligro-suave',
};

const TEXTOS: Record<VarianteBoton, string> = {
  primario: 'text-white',
  tonal: 'text-primario-tinta',
  texto: 'text-primario',
  peligro: 'text-peligro-tinta',
};

const COLORES_ICONO: Record<VarianteBoton, string> = {
  primario: Paleta.sobrePrimario,
  tonal: Paleta.primarioTinta,
  texto: Paleta.primario,
  peligro: Paleta.peligroTinta,
};

interface BotonProps {
  texto: string;
  onPress: () => void;
  variante?: VarianteBoton;
  icono?: NombreIcono;
  deshabilitado?: boolean;
  cargando?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

/** Botón de Material 3 en versión plana: relleno, tonal, de texto o destructivo. */
export function Boton({
  texto,
  onPress,
  variante = 'primario',
  icono,
  deshabilitado = false,
  cargando = false,
  className,
  accessibilityLabel,
}: BotonProps) {
  const inactivo = deshabilitado || cargando;
  const fondo = deshabilitado && variante !== 'texto' && variante !== 'peligro' ? 'bg-campo' : FONDOS[variante];
  const colorTexto = deshabilitado ? 'text-tinta-3' : TEXTOS[variante];

  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? texto}
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-xl px-5 ${fondo} ${className ?? ''}`}>
      {/* El contenido sigue ocupando su lugar para que el botón no cambie de ancho al cargar. */}
      <View className={`flex-row items-center gap-2 ${cargando ? 'opacity-0' : ''}`}>
        {icono ? (
          <Icono nombre={icono} color={deshabilitado ? Paleta.tinta3 : COLORES_ICONO[variante]} tamano={20} />
        ) : null}
        <Text className={`text-base font-semibold ${colorTexto}`}>{texto}</Text>
      </View>
      {cargando ? (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={COLORES_ICONO[variante]} />
        </View>
      ) : null}
    </Pressable>
  );
}

type VarianteIcono = 'plano' | 'tonal' | 'superficie';

interface BotonIconoProps {
  icono: NombreIcono;
  etiqueta: string;
  onPress: () => void;
  variante?: VarianteIcono;
  color?: string;
  deshabilitado?: boolean;
  cargando?: boolean;
}

/** Botón de solo ícono, objetivo táctil de 48 dp. */
export function BotonIcono({
  icono,
  etiqueta,
  onPress,
  variante = 'plano',
  color,
  deshabilitado = false,
  cargando = false,
}: BotonIconoProps) {
  const fondo = {
    plano: 'bg-transparent active:bg-campo',
    tonal: 'bg-primario-suave active:bg-primario-suave-presionado',
    superficie: 'bg-superficie active:bg-campo',
  }[variante];
  const colorIcono = color ?? (variante === 'tonal' ? Paleta.primarioTinta : Paleta.tinta);
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado || cargando}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: deshabilitado || cargando, busy: cargando }}
      style={variante === 'superficie' ? Sombra.suave : undefined}
      className={`h-12 w-12 items-center justify-center rounded-full ${fondo} ${deshabilitado ? 'opacity-40' : ''}`}>
      {cargando ? (
        <ActivityIndicator color={colorIcono} />
      ) : (
        <Icono nombre={icono} color={colorIcono} tamano={22} />
      )}
    </Pressable>
  );
}

interface BotonFlotanteProps {
  icono: NombreIcono;
  texto: string;
  onPress: () => void;
  accessibilityLabel?: string;
}

/** FAB extendido de Material: la única acción principal de la pantalla. */
export function BotonFlotante({ icono, texto, onPress, accessibilityLabel }: BotonFlotanteProps) {
  return (
    <View style={Sombra.flotante} className="rounded-2xl">
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? texto}
        className="h-14 flex-row items-center gap-2 rounded-2xl bg-primario pl-4 pr-5 active:bg-primario-presionado">
        <Icono nombre={icono} color={Paleta.sobrePrimario} tamano={24} />
        <Text className="text-base font-semibold text-white">{texto}</Text>
      </Pressable>
    </View>
  );
}
