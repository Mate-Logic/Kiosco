import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { Modal, Pressable, ScrollView, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CategoriaMonotributo } from '@/db';

import {
  CUIDADOS_MONOTRIBUTO,
  formatearPesosARS,
  PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  URL_TABLA_ARCA_MONOTRIBUTO,
} from './regimenes';

interface MonotributoCareModalProps {
  visible: boolean;
  categoria?: CategoriaMonotributo | null;
  onClose: () => void;
}

export function MonotributoCareModal({
  visible,
  categoria = null,
  onClose,
}: MonotributoCareModalProps) {
  const isDark = useColorScheme() === 'dark';
  const iconColor = isDark ? '#F3F6F8' : '#11161A';
  const accentColor = isDark ? '#34D399' : '#047857';
  const warnColor = isDark ? '#FBBF24' : '#B45309';

  const referencia = categoria ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[categoria] : null;

  const handleOpenArca = () => {
    void WebBrowser.openBrowserAsync(URL_TABLA_ARCA_MONOTRIBUTO);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
        <SafeAreaView style={{ flex: 1 }}>
          <View className="flex-row items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-zinc-800">
            <View className="flex-1 gap-0.5">
              <Text className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                Cuidados del Monotributo
              </Text>
              <Text className="text-xs text-slate-500 dark:text-zinc-400">
                Referencia orientativa · Sin conexión con ARCA
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar cuidados del Monotributo"
              hitSlop={10}
              className="h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                tintColor={iconColor}
                size={18}
              />
            </Pressable>
          </View>

          <ScrollView className="flex-1" contentContainerClassName="gap-3 p-5">
            {referencia ? (
              <View className="gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/60">
                <Text className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  Tu categoría: {referencia.categoria}
                </Text>
                <Text className="text-sm leading-5 text-slate-800 dark:text-zinc-200">
                  Tope anual orientativo:{' '}
                  <Text className="font-bold">
                    {formatearPesosARS(referencia.topeAnualOrientativoARS)}
                  </Text>
                  {'\n'}Promedio mensual aprox.:{' '}
                  <Text className="font-bold">
                    {formatearPesosARS(referencia.topeAnualOrientativoARS / 12)}
                  </Text>
                  {'\n'}Precio unitario máximo orientativo:{' '}
                  <Text className="font-bold">
                    {formatearPesosARS(PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS)}
                  </Text>
                </Text>
              </View>
            ) : null}

            <View className="gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/50">
              <View className="flex-row items-center gap-2">
                <SymbolView
                  name={{
                    ios: 'exclamationmark.triangle.fill',
                    android: 'warning',
                    web: 'warning',
                  }}
                  tintColor={warnColor}
                  size={18}
                />
                <Text className="text-sm font-bold text-amber-900 dark:text-amber-300">
                  Recordatorios clave
                </Text>
              </View>
              {CUIDADOS_MONOTRIBUTO.map((item) => (
                <Text
                  key={item}
                  className="text-sm leading-5 text-amber-950 dark:text-amber-100">
                  • {item}
                </Text>
              ))}
            </View>

            <Pressable
              onPress={handleOpenArca}
              accessibilityRole="link"
              className="flex-row items-center gap-2 rounded-xl border border-slate-200 bg-white p-3.5 active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
              <SymbolView
                name={{ ios: 'info.circle', android: 'info', web: 'info' }}
                tintColor={accentColor}
                size={18}
              />
              <Text className="flex-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Ver tabla oficial de categorías en ARCA
              </Text>
            </Pressable>
          </ScrollView>

          <View className="border-t border-slate-200 px-5 py-3.5 dark:border-zinc-800">
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              className="min-h-[48px] items-center justify-center rounded-xl bg-emerald-700 px-4 active:opacity-80 dark:bg-emerald-500">
              <Text className="text-base font-bold text-white dark:text-emerald-950">Entendido</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
