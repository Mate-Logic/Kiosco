import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PIN_LENGTH, useKioskConfig } from '@/db';

import { PinPad } from './pin-pad';

export function PinLockScreen() {
  const isDark = useColorScheme() === 'dark';
  const { config, unlockWithPin } = useKioskConfig();

  const [pin, setPin] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accentColor = isDark ? '#34D399' : '#047857';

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
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center px-6 py-6">
          <View className="mb-4 items-center gap-2">
            <View className="mb-1 h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
              <SymbolView
                name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                tintColor={accentColor}
                size={24}
              />
            </View>

            <Text className="text-sm font-semibold text-slate-500 dark:text-zinc-400">
              {config?.nombreKiosco ?? 'Kiosco'}
            </Text>
            <Text className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
              Ingresá tu PIN
            </Text>
            <Text className="text-center text-sm text-slate-600 dark:text-zinc-400">
              Escribí tu clave de 4 dígitos para entrar a la app.
            </Text>
          </View>

          <View className="mb-4 min-h-[26px] items-center justify-center">
            {verificando ? (
              <ActivityIndicator color={accentColor} />
            ) : error ? (
              <Text className="text-center text-sm font-semibold text-red-700 dark:text-red-400">
                {error}
              </Text>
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
    </View>
  );
}
