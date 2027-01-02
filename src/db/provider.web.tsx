import { SQLiteProvider } from 'expo-sqlite';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { Text, View } from 'react-native';

import { Cargando } from '@/components/ui';

import { obtenerAccesoExclusivo } from './acceso-exclusivo.web';
import { DATABASE_NAME } from './constants';
import { initializeDatabase } from './migrations';

/** Margen para no mostrar el aviso durante una carga o recarga normal. */
const DEMORA_AVISO_MS = 1000;

type EstadoAcceso = 'esperando' | 'ocupada' | 'lista';

export function DatabaseProvider({ children }: PropsWithChildren) {
  const [estado, setEstado] = useState<EstadoAcceso>('esperando');

  useEffect(() => {
    let vigente = true;
    const aviso = setTimeout(() => setEstado('ocupada'), DEMORA_AVISO_MS);
    const continuar = () => {
      clearTimeout(aviso);
      if (vigente) {
        setEstado('lista');
      }
    };
    obtenerAccesoExclusivo().then(continuar, continuar);

    return () => {
      vigente = false;
      clearTimeout(aviso);
    };
  }, []);

  if (estado === 'esperando') {
    return <Cargando texto="Abriendo Kiosco…" className="flex-1 bg-fondo" />;
  }

  if (estado === 'ocupada') {
    return (
      <View className="flex-1 items-center justify-center bg-fondo px-6">
        <Text accessibilityRole="header" className="text-center text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
          Kiosco ya está abierto
        </Text>
        <Text className="mt-2 text-center text-base text-tinta-2">
          Seguí en la otra pestaña o cerrala para usarlo acá.
        </Text>
      </View>
    );
  }

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      {children}
    </SQLiteProvider>
  );
}
