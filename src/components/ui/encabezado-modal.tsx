import { Text, View } from 'react-native';

import { BotonIcono } from './boton';
import { icono } from './icono';

interface EncabezadoModalProps {
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
}

/** Barra superior de diálogo a pantalla completa (Material): cerrar a la izquierda y título. */
export function EncabezadoModal({ titulo, subtitulo, onCerrar }: EncabezadoModalProps) {
  return (
    <View className="min-h-[64px] flex-row items-center gap-1 px-2 pb-4 pt-2">
      <BotonIcono icono={icono('xmark', 'close')} etiqueta="Cerrar" onPress={onCerrar} />
      <View className="flex-1 gap-0.5 pr-4">
        <Text numberOfLines={1} className="text-xl font-semibold text-tinta">
          {titulo}
        </Text>
        {subtitulo ? (
          <Text numberOfLines={1} className="text-sm text-tinta-2">
            {subtitulo}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
