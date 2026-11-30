import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icono, icono, TextoError } from '@/components/ui';
import { Paleta } from '@/constants/theme';
import { PIN_LENGTH, useKioskConfig } from '@/db';

import { PinPad } from './pin-pad';

export function PinLockScreen() {
  const { config, unlockWithPin } = useKioskConfig();

  const [pin, setPin] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setError('PIN incorrecto. Probá de nuevo.');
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
    <View className="flex-1 bg-fondo">
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center px-6 py-6">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-primario-suave">
            <Icono nombre={icono('lock.fill', 'lock')} color={Paleta.primarioTinta} tamano={28} />
          </View>
          <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">Ingresá tu PIN</Text>
          <Text numberOfLines={1} className="mt-1 text-base text-tinta-2">
            {config?.nombreKiosco ?? 'Kiosco'}
          </Text>

          <View className="my-5 min-h-[24px] items-center justify-center">
            {verificando ? <ActivityIndicator color={Paleta.primario} /> : <TextoError mensaje={error} />}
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
