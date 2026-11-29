import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/constants/theme';
import { formatearCuit, useKioskConfig } from '@/db';
import {
  formatearPesosARS,
  MonotributoCareModal,
  OnboardingScreen,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  TermsModal,
} from '@/features/onboarding';

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const { config, lockApp } = useKioskConfig();
  const [editandoConfig, setEditandoConfig] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [mostrarCuidados, setMostrarCuidados] = useState(false);

  if (!config) {
    return null;
  }

  const iconColor = isDark ? '#F3F6F8' : '#11161A';
  const mutedIcon = isDark ? '#A1A1AA' : '#64748B';
  const accentColor = isDark ? '#34D399' : '#047857';
  const warnColor = isDark ? '#FBBF24' : '#B45309';

  const esMonotributista = config.regimenFiscal === 'monotributista';
  const referencia = config.monotributoCategoria
    ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[config.monotributoCategoria]
    : null;

  const fechaAceptacion = new Date(config.aceptoEn).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }}>
        <View
          className="flex-1 items-center px-4 pt-3"
          style={{ paddingBottom: BottomTabInset + 12 }}>
          <View className="w-full max-w-[800px] flex-1 gap-3.5">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-1 gap-0.5">
                <Text
                  numberOfLines={1}
                  className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                  {config.nombreKiosco}
                </Text>
                <Text className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                  {esMonotributista ? 'Monotributista' : 'Modo Informal (offline)'}
                </Text>
              </View>

              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={lockApp}
                  accessibilityRole="button"
                  accessibilityLabel="Bloquear aplicación con PIN"
                  className="h-9.5 w-9.5 items-center justify-center rounded-xl border border-slate-200 bg-white active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
                  <SymbolView
                    name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                    tintColor={iconColor}
                    size={16}
                  />
                </Pressable>

                <Pressable
                  onPress={() => setEditandoConfig(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Editar datos del kiosco"
                  className="min-h-[38px] flex-row items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
                  <SymbolView
                    name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                    tintColor={iconColor}
                    size={15}
                  />
                  <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                    Editar
                  </Text>
                </Pressable>
              </View>
            </View>

            <View className="gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
              <View className="flex-row items-center gap-2">
                <SymbolView
                  name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }}
                  tintColor={accentColor}
                  size={18}
                />
                <Text className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                  Perfil del kiosco
                </Text>
              </View>

              <View className="gap-0.5">
                <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 py-2 dark:border-zinc-800">
                  <Text className="text-xs text-slate-500 dark:text-zinc-400">Régimen</Text>
                  <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                    {esMonotributista ? 'Monotributista' : 'Informal'}
                  </Text>
                </View>

                {esMonotributista ? (
                  <>
                    <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 py-2 dark:border-zinc-800">
                      <Text className="text-xs text-slate-500 dark:text-zinc-400">Titular</Text>
                      <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {config.monotributoTitular ?? 'Sin cargar'}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 py-2 dark:border-zinc-800">
                      <Text className="text-xs text-slate-500 dark:text-zinc-400">Categoría</Text>
                      <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {config.monotributoCategoria
                          ? `Categoría ${config.monotributoCategoria}`
                          : 'Sin definir'}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 py-2 dark:border-zinc-800">
                      <Text className="text-xs text-slate-500 dark:text-zinc-400">CUIT / CUIL</Text>
                      <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {config.monotributoCuit
                          ? formatearCuit(config.monotributoCuit)
                          : 'Sin cargar'}
                      </Text>
                    </View>
                  </>
                ) : null}

                <View className="flex-row items-center justify-between gap-3 pt-2">
                  <Text className="text-xs text-slate-500 dark:text-zinc-400">Términos</Text>
                  <Text className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    v{config.terminosVersion} · {fechaAceptacion}
                  </Text>
                </View>
              </View>

              {referencia ? (
                <View className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 dark:border-emerald-800 dark:bg-emerald-950/60">
                  <Text className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    Cat. {referencia.categoria} · Tope anual orientativo:{' '}
                    {formatearPesosARS(referencia.topeAnualOrientativoARS)}
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="gap-2.5">
              {esMonotributista ? (
                <Pressable
                  onPress={() => setMostrarCuidados(true)}
                  accessibilityRole="button"
                  className="min-h-[46px] flex-row items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 active:opacity-80 dark:border-amber-800 dark:bg-amber-950/50">
                  <SymbolView
                    name={{
                      ios: 'exclamationmark.triangle.fill',
                      android: 'warning',
                      web: 'warning',
                    }}
                    tintColor={warnColor}
                    size={18}
                  />
                  <Text className="flex-1 text-sm font-semibold text-amber-900 dark:text-amber-300">
                    Cuidados del Monotributo y tabla ARCA
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => setMostrarTerminos(true)}
                accessibilityRole="button"
                className="min-h-[46px] flex-row items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 active:opacity-80 dark:border-zinc-800 dark:bg-zinc-900">
                <SymbolView
                  name={{ ios: 'doc.text', android: 'description', web: 'description' }}
                  tintColor={mutedIcon}
                  size={18}
                />
                <Text className="flex-1 text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  Ver Términos y Condiciones aceptados
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <Modal
        visible={editandoConfig}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setEditandoConfig(false)}>
        <OnboardingScreen
          initialConfig={config}
          onComplete={() => setEditandoConfig(false)}
          onCancel={() => setEditandoConfig(false)}
        />
      </Modal>

      <TermsModal visible={mostrarTerminos} onClose={() => setMostrarTerminos(false)} />
      <MonotributoCareModal
        visible={mostrarCuidados}
        categoria={config.monotributoCategoria}
        onClose={() => setMostrarCuidados(false)}
      />
    </View>
  );
}
