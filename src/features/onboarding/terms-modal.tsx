import * as WebBrowser from 'expo-web-browser';
import { Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, EncabezadoModal, icono } from '@/components/ui';
import { TERMINOS_VERSION } from '@/db';

import { TERMINOS_Y_CONDICIONES, URL_TABLA_ARCA_MONOTRIBUTO } from './regimenes';

interface TermsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function TermsModal({ visible, onClose }: TermsModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-superficie">
        <SafeAreaView style={{ flex: 1 }}>
          <EncabezadoModal
            titulo="Términos y Condiciones"
            subtitulo={`Versión ${TERMINOS_VERSION} · Aviso legal`}
            onCerrar={onClose}
          />

          <ScrollView className="flex-1" contentContainerClassName="px-5 pb-4">
            {TERMINOS_Y_CONDICIONES.map((seccion, indice) => (
              <View key={seccion.titulo} className={`gap-1.5 py-4 ${indice > 0 ? 'border-t border-linea' : ''}`}>
                <Text className="text-base font-semibold text-tinta">{seccion.titulo}</Text>
                <Text className="text-[15px] leading-6 text-tinta-2">{seccion.contenido}</Text>
              </View>
            ))}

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
