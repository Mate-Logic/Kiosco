import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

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

  const palette = useMemo(
    () =>
      isDark
        ? {
            keyBg: '#181E24',
            keyBorder: '#2C3540',
            keyPressed: '#252E38',
            keyText: '#F3F6F8',
            dotEmpty: '#2C3540',
            dotFilled: '#2ECC71',
            dotError: '#FCA5A5',
          }
        : {
            keyBg: '#FFFFFF',
            keyBorder: '#D5DCE2',
            keyPressed: '#E8EDF2',
            keyText: '#11161A',
            dotEmpty: '#CFD7DF',
            dotFilled: '#146C43',
            dotError: '#B42318',
          },
    [isDark]
  );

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
    <View style={styles.container}>
      <View
        style={styles.dotsRow}
        accessibilityLabel={`${value.length} de ${PIN_LENGTH} dígitos ingresados`}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => {
          const filled = index < value.length;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: filled
                    ? hasError
                      ? palette.dotError
                      : palette.dotFilled
                    : 'transparent',
                  borderColor: hasError
                    ? palette.dotError
                    : filled
                      ? palette.dotFilled
                      : palette.dotEmpty,
                },
              ]}
            />
          );
        })}
      </View>

      <View style={styles.keypad}>
        {KEYPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keypadRow}>
            {row.map((key) => {
              if (key === '') {
                return <View key="spacer" style={styles.keySpacer} />;
              }

              if (key === 'backspace') {
                return (
                  <Pressable
                    key="backspace"
                    onPress={handleBackspace}
                    disabled={disabled || value.length === 0}
                    accessibilityRole="button"
                    accessibilityLabel="Borrar dígito"
                    style={({ pressed }) => [
                      styles.keyButton,
                      {
                        backgroundColor: pressed ? palette.keyPressed : palette.keyBg,
                        borderColor: palette.keyBorder,
                        opacity: disabled || value.length === 0 ? 0.45 : 1,
                      },
                    ]}>
                    <SymbolView
                      name={{ ios: 'delete.left', android: 'backspace', web: 'backspace' }}
                      tintColor={palette.keyText}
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
                  style={({ pressed }) => [
                    styles.keyButton,
                    {
                      backgroundColor: pressed ? palette.keyPressed : palette.keyBg,
                      borderColor: palette.keyBorder,
                      opacity: disabled ? 0.55 : 1,
                    },
                  ]}>
                  <Text style={[styles.keyText, { color: palette.keyText }]}>{key}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    gap: 28,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
  },
  keypad: {
    width: '100%',
    gap: 14,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
  },
  keySpacer: {
    flex: 1,
    height: 66,
  },
  keyButton: {
    flex: 1,
    height: 66,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
