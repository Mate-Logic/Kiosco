import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Icono, icono } from '@/components/ui';

/** Formatos habituales en productos de kiosco (EAN/UPC) y etiquetas internas (Code 128/39, ITF). */
const TIPOS_CODIGO: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'itf14'];

interface BarcodeScannerModalProps {
  visible: boolean;
  onCerrar: () => void;
  onEscaneado: (codigo: string) => void;
  /** iOS: se dispara cuando el modal terminó de cerrarse. */
  onDismiss?: () => void;
  titulo?: string;
}

export function BarcodeScannerModal({
  visible,
  onCerrar,
  onEscaneado,
  onDismiss,
  titulo = 'Escanear código de barras',
}: BarcodeScannerModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onCerrar}
      onDismiss={onDismiss}>
      <Escaner titulo={titulo} onCerrar={onCerrar} onEscaneado={onEscaneado} />
    </Modal>
  );
}

interface EscanerProps {
  titulo: string;
  onCerrar: () => void;
  onEscaneado: (codigo: string) => void;
}

function Escaner({ titulo, onCerrar, onEscaneado }: EscanerProps) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [linterna, setLinterna] = useState(false);
  // El callback de la cámara puede dispararse varias veces por el mismo código.
  const yaEscaneado = useRef(false);

  const handleEscaneo = ({ data }: { data: string }) => {
    const codigo = data.trim();
    if (yaEscaneado.current || !codigo) {
      return;
    }
    yaEscaneado.current = true;
    onEscaneado(codigo);
  };

  return (
    <View className="flex-1 bg-black">
      {permiso?.granted ? (
        <CameraView
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          facing="back"
          enableTorch={linterna}
          barcodeScannerSettings={{ barcodeTypes: TIPOS_CODIGO }}
          onBarcodeScanned={handleEscaneo}
        />
      ) : null}

      <SafeAreaView style={{ flex: 1 }}>
        <View className="min-h-[64px] flex-row items-center gap-1 px-2">
          <Pressable
            onPress={onCerrar}
            accessibilityRole="button"
            accessibilityLabel="Cerrar escáner"
            className="h-12 w-12 items-center justify-center rounded-full bg-black/40 active:bg-black/60">
            <Icono nombre={icono('xmark', 'close')} color="#FFFFFF" tamano={22} />
          </Pressable>
          <Text numberOfLines={1} className="flex-1 pl-2 text-xl font-semibold text-white">
            {titulo}
          </Text>
        </View>

        {!permiso ? null : permiso.granted ? (
          <>
            <View className="flex-1 items-center justify-center px-8">
              <View className="aspect-[1.6] w-full max-w-[340px] rounded-3xl border-2 border-white/90" />
              <Text className="mt-5 text-center text-base font-medium text-white">
                Centrá el código de barras dentro del recuadro
              </Text>
            </View>
            <View className="items-center pb-8">
              <Pressable
                onPress={() => setLinterna((actual) => !actual)}
                accessibilityRole="button"
                accessibilityState={{ selected: linterna }}
                className="min-h-[52px] flex-row items-center gap-2 rounded-full bg-black/40 px-5 active:bg-black/60">
                <Icono
                  nombre={
                    linterna
                      ? icono('flashlight.on.fill', 'flashlight_on')
                      : icono('flashlight.off.fill', 'flashlight_off')
                  }
                  color="#FFFFFF"
                  tamano={20}
                />
                <Text className="text-base font-medium text-white">
                  {linterna ? 'Apagar linterna' : 'Linterna'}
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View className="flex-1 items-center justify-center gap-4 px-8">
            <Icono nombre={icono('camera.fill', 'photo_camera')} color="#FFFFFF" tamano={40} />
            <Text className="text-center text-lg font-semibold text-white">
              Necesitamos acceso a la cámara para leer códigos de barras.
            </Text>
            <Text className="text-center text-base text-white">
              La imagen no se guarda ni sale del teléfono.
            </Text>
            {permiso.canAskAgain ? (
              <Boton texto="Permitir cámara" onPress={() => void pedirPermiso()} className="w-full" />
            ) : (
              <Text className="text-center text-base font-semibold text-white">
                El permiso fue denegado. Habilitalo desde los ajustes del teléfono para usar el escáner.
              </Text>
            )}
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}
