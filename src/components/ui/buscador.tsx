import type { ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Paleta } from '@/constants/theme';

import { BotonIcono } from './boton';
import { Icono, icono } from './icono';

interface BuscadorProps
  extends Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'accessibilityLabel' | 'onSubmitEditing'> {
  accesorio?: ReactNode;
  className?: string;
}

/** Barra de búsqueda en píldora (Material 3 plano) con acción opcional al lado (ej. escáner). */
export function Buscador({
  value = '',
  onChangeText,
  placeholder,
  accessibilityLabel = 'Buscar',
  onSubmitEditing,
  accesorio,
  className,
}: BuscadorProps) {
  return (
    <View className={`flex-row items-center gap-2 ${className ?? ''}`}>
      <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2.5 rounded-full border border-contorno bg-superficie pl-4 pr-1">
        <Icono nombre={icono('magnifyingglass', 'search')} color={Paleta.tinta3} tamano={20} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Paleta.tinta3}
          selectionColor={Paleta.primario}
          cursorColor={Paleta.primario}
          accessibilityLabel={accessibilityLabel}
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={onSubmitEditing}
          className="h-12 min-w-0 flex-1 text-base text-tinta"
        />
        {value ? (
          <BotonIcono
            icono={icono('xmark', 'close')}
            etiqueta="Borrar búsqueda"
            color={Paleta.tinta2}
            onPress={() => onChangeText?.('')}
          />
        ) : null}
      </View>
      {accesorio}
    </View>
  );
}
