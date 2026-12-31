import { useState, type ReactNode } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { Paleta } from '@/constants/theme';

interface CampoProps extends TextInputProps {
  etiqueta: string;
  prefijo?: string;
  accesorio?: ReactNode;
  error?: string | null;
  ayuda?: string | null;
}

/** Campo relleno (filled) sin contorno; el foco se marca con un borde azul. */
export function Campo({
  etiqueta,
  prefijo,
  accesorio,
  error,
  ayuda,
  className,
  onFocus,
  onBlur,
  ...props
}: CampoProps) {
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? 'border-peligro' : enfocado ? 'border-primario' : 'border-transparent';

  return (
    <View className={`min-w-0 gap-1.5 ${className ?? ''}`}>
      <Text className="text-sm font-medium text-tinta-2">{etiqueta}</Text>
      <View className="flex-row items-center gap-2">
        <View
          className={`min-h-[52px] min-w-0 flex-1 flex-row items-center rounded-xl border-2 bg-campo px-3.5 ${borde}`}>
          {prefijo ? <Text className="mr-1.5 text-base text-tinta-3">{prefijo}</Text> : null}
          <TextInput
            placeholderTextColor={Paleta.tinta3}
            selectionColor={Paleta.primario}
            cursorColor={Paleta.primario}
            accessibilityLabel={etiqueta}
            className="min-h-[48px] w-full min-w-0 flex-1 text-base text-tinta"
            onFocus={(e) => {
              setEnfocado(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setEnfocado(false);
              onBlur?.(e);
            }}
            {...props}
          />
        </View>
        {accesorio}
      </View>
      {error ? (
        <Text className="text-sm font-medium text-peligro-tinta" accessibilityRole="alert">
          {error}
        </Text>
      ) : ayuda ? (
        <Text className="text-sm text-tinta-2" accessibilityLiveRegion="polite">
          {ayuda}
        </Text>
      ) : null}
    </View>
  );
}
