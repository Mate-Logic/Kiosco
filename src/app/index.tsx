import { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BotonIcono, FilaAccion, FilaDato, icono, Superficie } from '@/components/ui';
import { BottomTabInset, NumerosTabulares, Paleta } from '@/constants/theme';
import { formatearCuit, useKioskConfig } from '@/db';
import {
  formatearPesosARS,
  MonotributoCareModal,
  OnboardingScreen,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  TermsModal,
} from '@/features/onboarding';

export default function HomeScreen() {
  const { config, lockApp } = useKioskConfig();
  const [editandoConfig, setEditandoConfig] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [mostrarCuidados, setMostrarCuidados] = useState(false);

  if (!config) {
    return null;
  }

  const esMonotributista = config.regimenFiscal === 'monotributista';
  const referencia = config.monotributoCategoria
    ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[config.monotributoCategoria]
    : null;

  const fechaAceptacion = new Date(config.aceptoEn).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const subtitulo = esMonotributista
    ? config.monotributoCategoria
      ? `Monotributista · Categoría ${config.monotributoCategoria}`
      : 'Monotributista'
    : 'Informal · 100% offline';

  return (
    <View className="flex-1 bg-fondo">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View
          className="w-full max-w-[800px] flex-1 gap-6 self-center px-4 pt-2"
          style={{ paddingBottom: BottomTabInset + 16 }}>
          <View className="flex-row items-center gap-1">
            <View className="flex-1">
              <Text numberOfLines={1} className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
                {config.nombreKiosco}
              </Text>
              <Text className="text-[15px] text-tinta-2">{subtitulo}</Text>
            </View>
            <BotonIcono
              icono={icono('pencil', 'edit')}
              etiqueta="Editar datos del kiosco"
              onPress={() => setEditandoConfig(true)}
            />
            <BotonIcono
              icono={icono('lock.fill', 'lock')}
              etiqueta="Bloquear aplicación con PIN"
              onPress={lockApp}
            />
          </View>

          <View className="gap-2">
            <Text className="px-1 text-sm font-medium text-tinta-2">Datos del kiosco</Text>
            <Superficie className="overflow-hidden">
              <FilaDato primera etiqueta="Régimen" valor={esMonotributista ? 'Monotributista' : 'Informal'} />
              {esMonotributista ? (
                <>
                  <FilaDato etiqueta="Titular" valor={config.monotributoTitular ?? 'Sin cargar'} />
                  <FilaDato
                    etiqueta="CUIT / CUIL"
                    valor={config.monotributoCuit ? formatearCuit(config.monotributoCuit) : 'Sin cargar'}
                  />
                  <FilaDato
                    etiqueta="Categoría"
                    valor={config.monotributoCategoria ? config.monotributoCategoria : 'Sin definir'}
                  />
                  {referencia ? (
                    <FilaDato etiqueta="Tope anual orientativo">
                      <Text style={NumerosTabulares} className="text-[15px] font-semibold text-tinta">
                        {formatearPesosARS(referencia.topeAnualOrientativoARS)}
                      </Text>
                    </FilaDato>
                  ) : null}
                </>
              ) : null}
              <FilaDato etiqueta="Términos aceptados" valor={`v${config.terminosVersion} · ${fechaAceptacion}`} />
            </Superficie>
          </View>

          <View className="gap-2">
            <Text className="px-1 text-sm font-medium text-tinta-2">Ayuda y legal</Text>
            <Superficie className="overflow-hidden">
              {esMonotributista ? (
                <FilaAccion
                  primera
                  texto="Cuidados del Monotributo"
                  icono={icono('exclamationmark.triangle.fill', 'warning')}
                  colorIcono={Paleta.alertaTinta}
                  onPress={() => setMostrarCuidados(true)}
                />
              ) : null}
              <FilaAccion
                primera={!esMonotributista}
                texto="Términos y Condiciones"
                icono={icono('doc.text', 'description')}
                onPress={() => setMostrarTerminos(true)}
              />
            </Superficie>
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
