import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, type ReactNode } from 'react';
import { Platform, Pressable, Text, TextInput, useColorScheme, View, type TextInputProps } from 'react-native';

export type NombreIcono = SymbolViewProps['name'];

export function usePaleta() {
  const isDark = useColorScheme() === 'dark';
  return {
    texto: isDark ? '#F3F6F8' : '#11161A',
    apagado: isDark ? '#A1A1AA' : '#64748B',
    placeholder: isDark ? '#71717A' : '#94A3B8',
    acento: isDark ? '#34D399' : '#047857',
    sobreAcento: isDark ? '#022C22' : '#FFFFFF',
    alerta: isDark ? '#FBBF24' : '#B45309',
    peligro: isDark ? '#F87171' : '#B91C1C',
  };
}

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

interface EncabezadoModalProps {
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
}

export function EncabezadoModal({ titulo, subtitulo, onCerrar }: EncabezadoModalProps) {
  const paleta = usePaleta();
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-zinc-800">
      <View className="flex-1 gap-0.5">
        <Text
          numberOfLines={1}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          {titulo}
        </Text>
        {subtitulo ? (
          <Text numberOfLines={1} className="text-xs text-slate-500 dark:text-zinc-400">
            {subtitulo}
          </Text>
        ) : null}
      </View>
      <Pressable
        onPress={onCerrar}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        hitSlop={10}
        className="h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
        <SymbolView
          name={{ ios: 'xmark', android: 'close', web: 'close' }}
          tintColor={paleta.texto}
          size={18}
        />
      </Pressable>
    </View>
  );
}

interface CampoProps extends TextInputProps {
  etiqueta: string;
  accesorio?: ReactNode;
}

export function Campo({ etiqueta, accesorio, className, ...props }: CampoProps) {
  const paleta = usePaleta();
  return (
    <View className={`gap-1 ${className ?? ''}`}>
      <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">{etiqueta}</Text>
      <View className="flex-row items-center gap-2">
        <TextInput
          placeholderTextColor={paleta.placeholder}
          className="min-h-[42px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          {...props}
        />
        {accesorio}
      </View>
    </View>
  );
}

interface BotonIconoProps {
  icono: NombreIcono;
  etiqueta: string;
  onPress: () => void;
  texto?: string;
  variante?: 'neutro' | 'acento';
}

export function BotonIcono({ icono, etiqueta, onPress, texto, variante = 'neutro' }: BotonIconoProps) {
  const paleta = usePaleta();
  const esAcento = variante === 'acento';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      className={`min-h-[42px] min-w-[42px] flex-row items-center justify-center gap-1.5 rounded-xl px-2.5 active:opacity-75 ${
        esAcento
          ? 'bg-emerald-700 dark:bg-emerald-500'
          : 'border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
      }`}>
      <SymbolView name={icono} tintColor={esAcento ? paleta.sobreAcento : paleta.texto} size={17} />
      {texto ? (
        <Text
          className={`text-sm font-bold ${
            esAcento ? 'text-white dark:text-emerald-950' : 'text-slate-900 dark:text-zinc-100'
          }`}>
          {texto}
        </Text>
      ) : null}
    </Pressable>
  );
}

interface ChipProps {
  texto: string;
  activo: boolean;
  onPress: () => void;
  tono?: 'acento' | 'alerta';
}

export function Chip({ texto, activo, onPress, tono = 'acento' }: ChipProps) {
  const activoClase =
    tono === 'alerta'
      ? 'border-amber-500 bg-amber-100 dark:border-amber-500 dark:bg-amber-950'
      : 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-500';
  const textoActivo =
    tono === 'alerta' ? 'text-amber-900 dark:text-amber-200' : 'text-white dark:text-emerald-950';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      className={`min-h-[34px] justify-center rounded-full border px-3.5 active:opacity-75 ${
        activo ? activoClase : 'border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
      }`}>
      <Text
        className={`text-xs font-semibold ${
          activo ? textoActivo : 'text-slate-700 dark:text-zinc-300'
        }`}>
        {texto}
      </Text>
    </Pressable>
  );
}

interface BotonPrincipalProps {
  texto: string;
  onPress: () => void;
  deshabilitado?: boolean;
  variante?: 'acento' | 'peligro' | 'neutro';
  className?: string;
}

export function BotonPrincipal({
  texto,
  onPress,
  deshabilitado,
  variante = 'acento',
  className,
}: BotonPrincipalProps) {
  const estilos = {
    acento: 'bg-emerald-700 dark:bg-emerald-500',
    peligro: 'border border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/60',
    neutro: 'border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
  }[variante];
  const estiloTexto = {
    acento: 'text-white dark:text-emerald-950',
    peligro: 'text-red-700 dark:text-red-300',
    neutro: 'text-slate-900 dark:text-zinc-100',
  }[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!deshabilitado }}
      className={`min-h-[48px] items-center justify-center rounded-xl px-4 active:opacity-80 ${estilos} ${
        deshabilitado ? 'opacity-50' : ''
      } ${className ?? ''}`}>
      <Text className={`text-base font-bold ${estiloTexto}`}>{texto}</Text>
    </Pressable>
  );
}

export function TextoError({ mensaje }: { mensaje: string | null }) {
  if (!mensaje) {
    return null;
  }
  return (
    <Text className="text-xs font-semibold text-red-700 dark:text-red-400" accessibilityRole="alert">
      {mensaje}
    </Text>
  );
}
