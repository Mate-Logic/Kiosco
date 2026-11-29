import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { PIN_LENGTH, useKioskConfig } from '@/db';

import { PinPad } from './pin-pad';

export function PinLockScreen() {
  const isDark = useColorScheme() === 'dark';
  const { config, unlockWithPin } = useKioskConfig();

  const [pin, setPin] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const palette = useMemo(
    () =>
      isDark
        ? {
            bg: '#0C0F12',
            iconBg: '#102A1D',
            iconBorder: '#236B42',
            accent: '#2ECC71',
            text: '#F3F6F8',
            textMuted: '#A4B0BC',
            danger: '#FCA5A5',
          }
        : {
            bg: '#F6F7F9',
            iconBg: '#EBF7F0',
            iconBorder: '#84C9A2',
            accent: '#146C43',
            text: '#11161A',
            textMuted: '#4C5661',
            danger: '#B42318',
          },
    [isDark]
  );

  const handleChangePin = async (nextPin: string) => {
    setError(null);
    setPin(nextPin);

    if (nextPin.length < PIN_LENGTH) {
      return;
    }

    setVerificando(true);
    try {
      const ok = await unlockWithPin(nextPin);
      if (!ok) {
        setError('PIN incorrecto. Probá nuevamente.');
        setPin('');
      }
    } catch {
      setError('No se pudo verificar el PIN. Intentá de nuevo.');
      setPin('');
    } finally {
      setVerificando(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: palette.iconBg, borderColor: palette.iconBorder },
            ]}>
            <SymbolView
              name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
              tintColor={palette.accent}
              size={24}
            />
          </View>

          <Text style={[styles.kioskName, { color: palette.textMuted }]}>
            {config?.nombreKiosco ?? 'Kiosco'}
          </Text>
          <Text style={[styles.heading, { color: palette.text }]}>Ingresá tu PIN</Text>
          <Text style={[styles.subtitle, { color: palette.textMuted }]}>
            Escribí tu clave de 4 dígitos para entrar a la app.
          </Text>
        </View>

        <View style={styles.feedbackSlot}>
          {verificando ? (
            <ActivityIndicator color={palette.accent} />
          ) : error ? (
            <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text>
          ) : null}
        </View>

        <PinPad
          value={pin}
          onChange={(next) => {
            void handleChangePin(next);
          }}
          disabled={verificando}
          hasError={Boolean(error)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  header: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  kioskName: {
    fontSize: 15,
    fontWeight: '600',
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  feedbackSlot: {
    minHeight: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
