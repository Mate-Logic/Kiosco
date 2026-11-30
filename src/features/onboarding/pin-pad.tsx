import { Pressable, Text, View } from 'react-native';

import { Icono, icono } from '@/components/ui';
import { NumerosTabulares, Paleta } from '@/constants/theme';
import { PIN_LENGTH } from '@/db';

interface PinPadProps {
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'backspace'],
] as const;

export function PinPad({ value, onChange, disabled = false, hasError = false }: PinPadProps) {
  const handleDigit = (digit: string) => {
    if (disabled || value.length >= PIN_LENGTH) {
      return;
    }
    onChange(`${value}${digit}`);
  };

  const handleBackspace = () => {
    if (disabled || value.length === 0) {
      return;
    }
    onChange(value.slice(0, -1));
  };

  return (
    <View className="w-full max-w-[320px] items-center gap-8">
      <View
        className="flex-row items-center justify-center gap-5"
        accessibilityLabel={`${value.length} de ${PIN_LENGTH} dígitos ingresados`}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => {
          const lleno = index < value.length;
          const punto = hasError
            ? lleno
              ? 'bg-peligro'
              : 'border-2 border-peligro'
            : lleno
              ? 'bg-primario'
              : 'border-2 border-contorno';
          return <View key={index} className={`h-3.5 w-3.5 rounded-full ${punto}`} />;
        })}
      </View>

      <View className="w-full gap-3">
        {KEYPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row justify-between gap-3">
            {row.map((key) => {
              if (key === '') {
                return <View key="spacer" className="h-16 flex-1" />;
              }

              if (key === 'backspace') {
                const isDisabled = disabled || value.length === 0;
                return (
                  <Pressable
                    key="backspace"
                    onPress={handleBackspace}
                    disabled={isDisabled}
                    accessibilityRole="button"
                    accessibilityLabel="Borrar dígito"
                    className={`h-16 flex-1 items-center justify-center rounded-2xl active:bg-campo ${
                      isDisabled ? 'opacity-40' : ''
                    }`}>
                    <Icono nombre={icono('delete.left', 'backspace')} color={Paleta.tinta} tamano={26} />
                  </Pressable>
                );
              }

              return (
                <Pressable
                  key={key}
                  onPress={() => handleDigit(key)}
                  disabled={disabled}
                  accessibilityRole="button"
                  accessibilityLabel={`Dígito ${key}`}
                  className={`h-16 flex-1 items-center justify-center rounded-2xl bg-superficie active:bg-campo ${
                    disabled ? 'opacity-50' : ''
                  }`}>
                  <Text style={NumerosTabulares} className="text-[26px] font-semibold text-tinta">
                    {key}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
