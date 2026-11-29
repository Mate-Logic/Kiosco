import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { Modal, Pressable, ScrollView, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TERMINOS_VERSION } from '@/db';

import { TERMINOS_Y_CONDICIONES, URL_TABLA_ARCA_MONOTRIBUTO } from './regimenes';

interface TermsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function TermsModal({ visible, onClose }: TermsModalProps) {
  const isDark = useColorScheme() === 'dark';
  const iconColor = isDark ? '#F3F6F8' : '#11161A';
  const accentColor = isDark ? '#34D399' : '#047857';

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
                Términos y Condiciones
              </Text>
              <Text className="text-xs text-slate-500 dark:text-zinc-400">
                Versión {TERMINOS_VERSION} · Aviso legal y exención de responsabilidad
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cerrar Términos y Condiciones"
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
            {TERMINOS_Y_CONDICIONES.map((seccion) => (
              <View
                key={seccion.titulo}
                className="gap-1.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <Text className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                  {seccion.titulo}
                </Text>
                <Text className="text-sm leading-5 text-slate-600 dark:text-zinc-400">
                  {seccion.contenido}
                </Text>
              </View>
            ))}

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
                Consultar tabla oficial de categorías en ARCA
              </Text>
            </Pressable>
          </ScrollView>

          <View className="border-t border-slate-200 px-5 py-3.5 dark:border-zinc-800">
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              className="min-h-[48px] items-center justify-center rounded-xl bg-emerald-700 px-4 active:opacity-80 dark:bg-emerald-500">
              <Text className="text-base font-bold text-white dark:text-emerald-950">
                Entendido, volver
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
