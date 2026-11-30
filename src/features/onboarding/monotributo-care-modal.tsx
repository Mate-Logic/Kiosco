import * as WebBrowser from 'expo-web-browser';
import { Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, EncabezadoModal, icono } from '@/components/ui';
import { NumerosTabulares } from '@/constants/theme';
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

export function MonotributoCareModal({ visible, categoria = null, onClose }: MonotributoCareModalProps) {
  const referencia = categoria ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[categoria] : null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-superficie">
        <SafeAreaView style={{ flex: 1 }}>
          <EncabezadoModal
            titulo="Cuidados del Monotributo"
            subtitulo="Referencia orientativa · Sin conexión con ARCA"
            onCerrar={onClose}
          />

          <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 pb-4">
            {referencia ? (
              <View className="gap-3 rounded-2xl bg-campo p-4">
                <Text className="text-base font-semibold text-tinta">Tu categoría: {referencia.categoria}</Text>
                <DatoReferencia etiqueta="Tope anual orientativo" valor={formatearPesosARS(referencia.topeAnualOrientativoARS)} />
                <DatoReferencia
                  etiqueta="Promedio mensual aprox."
                  valor={formatearPesosARS(referencia.topeAnualOrientativoARS / 12)}
                />
                <DatoReferencia
                  etiqueta="Precio unitario máximo"
                  valor={formatearPesosARS(PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS)}
                />
              </View>
            ) : null}

            <View className="gap-3">
              <Text className="text-base font-semibold text-tinta">Recordatorios clave</Text>
              {CUIDADOS_MONOTRIBUTO.map((item) => (
                <View key={item} className="flex-row gap-3">
                  <View className="mt-[9px] h-1.5 w-1.5 rounded-full bg-tinta-3" />
                  <Text className="flex-1 text-[15px] leading-6 text-tinta-2">{item}</Text>
                </View>
              ))}
            </View>

            <Boton
              texto="Tabla oficial de categorías en ARCA"
              variante="texto"
              icono={icono('arrow.up.right.square', 'open_in_new')}
              onPress={() => void WebBrowser.openBrowserAsync(URL_TABLA_ARCA_MONOTRIBUTO)}
              className="-mx-3 self-start px-3"
            />
          </ScrollView>

          <View className="px-4 pb-3 pt-2">
            <Boton texto="Entendido" onPress={onClose} />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function DatoReferencia({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View className="flex-row items-baseline justify-between gap-3">
      <Text className="text-[15px] text-tinta-2">{etiqueta}</Text>
      <Text style={NumerosTabulares} className="text-[15px] font-semibold text-tinta">
        {valor}
      </Text>
    </View>
  );
}
