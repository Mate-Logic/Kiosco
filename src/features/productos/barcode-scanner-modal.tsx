import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BotonPrincipal } from './ui';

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
        <View className="flex-row items-center justify-between gap-3 px-4 py-3">
          <Text numberOfLines={1} className="flex-1 text-lg font-bold text-white">
            {titulo}
          </Text>
          <Pressable
            onPress={onCerrar}
            accessibilityRole="button"
            accessibilityLabel="Cerrar escáner"
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-full bg-black/60 active:opacity-75">
            <SymbolView
              name={{ ios: 'xmark', android: 'close', web: 'close' }}
              tintColor="#FFFFFF"
              size={20}
            />
          </Pressable>
        </View>

        {!permiso ? null : permiso.granted ? (
          <>
            <View className="flex-1 items-center justify-center px-8">
              <View className="aspect-[1.6] w-full max-w-[340px] rounded-2xl border-2 border-emerald-400" />
              <Text className="mt-4 text-center text-sm font-semibold text-white">
                Centrá el código de barras dentro del recuadro
              </Text>
            </View>
            <View className="items-center pb-8">
              <Pressable
                onPress={() => setLinterna((actual) => !actual)}
                accessibilityRole="button"
                accessibilityLabel={linterna ? 'Apagar linterna' : 'Encender linterna'}
                className="min-h-[48px] flex-row items-center gap-2 rounded-full bg-black/60 px-5 active:opacity-75">
                <SymbolView
                  name={{
                    ios: linterna ? 'flashlight.on.fill' : 'flashlight.off.fill',
                    android: linterna ? 'flashlight_on' : 'flashlight_off',
                    web: linterna ? 'flashlight_on' : 'flashlight_off',
                  }}
                  tintColor="#FFFFFF"
                  size={18}
                />
                <Text className="text-sm font-semibold text-white">
                  {linterna ? 'Apagar linterna' : 'Linterna'}
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View className="flex-1 items-center justify-center gap-4 px-8">
            <SymbolView
              name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }}
              tintColor="#FFFFFF"
              size={40}
            />
            <Text className="text-center text-base font-semibold text-white">
              Necesitamos acceso a la cámara para leer códigos de barras.
            </Text>
            <Text className="text-center text-sm text-zinc-300">
              La imagen no se guarda ni sale del teléfono.
            </Text>
            {permiso.canAskAgain ? (
              <BotonPrincipal texto="Permitir cámara" onPress={() => void pedirPermiso()} className="w-full" />
            ) : (
              <Text className="text-center text-sm text-amber-300">
                El permiso fue denegado. Habilitalo desde los ajustes del teléfono para usar el escáner.
              </Text>
            )}
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}
