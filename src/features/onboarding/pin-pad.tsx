import { SymbolView } from 'expo-symbols';
import { Pressable, Text, useColorScheme, View } from 'react-native';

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
  const isDark = useColorScheme() === 'dark';
  const iconColor = isDark ? '#F3F6F8' : '#11161A';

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
    <View className="w-full max-w-[320px] items-center gap-7">
      <View
        className="flex-row items-center justify-center gap-4"
        accessibilityLabel={`${value.length} de ${PIN_LENGTH} dígitos ingresados`}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => {
          const filled = index < value.length;
          const dotClass = hasError
            ? filled
              ? 'border-red-600 bg-red-600 dark:border-red-400 dark:bg-red-400'
              : 'border-red-600 bg-transparent dark:border-red-400'
            : filled
              ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
              : 'border-slate-300 bg-transparent dark:border-zinc-700';

          return <View key={index} className={`h-4 w-4 rounded-full border-2 ${dotClass}`} />;
        })}
      </View>

      <View className="w-full gap-3.5">
        {KEYPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row justify-between gap-3.5">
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
                    className={`h-16 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white active:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:active:bg-zinc-800 ${
                      isDisabled ? 'opacity-40' : 'opacity-100'
                    }`}>
                    <SymbolView
                      name={{ ios: 'delete.left', android: 'backspace', web: 'backspace' }}
                      tintColor={iconColor}
                      size={22}
                    />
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
                  className={`h-16 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white active:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:active:bg-zinc-800 ${
                    disabled ? 'opacity-50' : 'opacity-100'
                  }`}>
                  <Text className="text-2xl font-bold tabular-nums text-slate-900 dark:text-zinc-100">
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
