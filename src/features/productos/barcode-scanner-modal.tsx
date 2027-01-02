import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
  type BarcodeType,
} from 'expo-camera';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Cargando, Icono, icono } from '@/components/ui';

/** Formatos habituales en productos de kiosco (EAN/UPC) y etiquetas internas (Code 128/39, ITF). */
const TIPOS_CODIGO: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'itf14'];
const AJUSTES_ESCANER = { barcodeTypes: TIPOS_CODIGO };

/**
 * En Android (CameraX + ML Kit), montar o desmontar `CameraView` al mismo tiempo que el `Modal`
 * cambia de visibilidad o dentro del callback `onBarcodeScanned` puede provocar cierres nativos
 * al reabrir el escáner. Separamos el ciclo de la cámara del cierre del contenedor.
 */
const DEMORA_MONTAJE_CAMARA_MS = Platform.OS === 'web' ? 0 : 120;
const DEMORA_CIERRE_CAMARA_MS = Platform.OS === 'web' ? 50 : 180;

function extraerCodigoEscaneado(resultado: Pick<BarcodeScanningResult, 'data' | 'raw'>): string {
  const candidatos = [resultado.data, resultado.raw];
  for (const candidato of candidatos) {
    if (typeof candidato !== 'string') {
      continue;
    }
    const limpio = candidato.trim();
    // En Android, expo-camera convierte un displayValue nulo con `.toString()` a `"null"`.
    if (limpio && limpio.toLowerCase() !== 'null') {
      return limpio;
    }
  }
  return '';
}

interface BarcodeScannerModalProps {
  visible: boolean;
  onCerrar: () => void;
  onEscaneado: (codigo: string) => void;
  /** iOS y web: se dispara cuando el modal terminó de cerrarse. */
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
  const cerrarEscanerRef = useRef<(() => void) | null>(null);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => {
        if (cerrarEscanerRef.current) {
          cerrarEscanerRef.current();
        } else {
          onCerrar();
        }
      }}
      onDismiss={onDismiss}>
      {visible ? (
        <VistaEscaner
          titulo={titulo}
          onRegistrarCierre={(fn) => {
            cerrarEscanerRef.current = fn;
          }}
          onCerrar={onCerrar}
          onEscaneado={onEscaneado}
        />
      ) : null}
    </Modal>
  );
}

export interface VistaEscanerProps {
  titulo?: string;
  onCerrar: () => void;
  onEscaneado: (codigo: string) => void;
  /** Registra el cierre seguro de la cámara para conectarlo con `onRequestClose` del `Modal`. */
  onRegistrarCierre?: (fn: (() => void) | null) => void;
}

/** Vista de cámara y visor de código de barras reutilizable (con o sin `Modal` propio). */
export function VistaEscaner({
  titulo = 'Escanear código de barras',
  onCerrar,
  onEscaneado,
  onRegistrarCierre,
}: VistaEscanerProps) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [linterna, setLinterna] = useState(false);
  const [camaraActiva, setCamaraActiva] = useState(DEMORA_MONTAJE_CAMARA_MS === 0);
  const [camaraLista, setCamaraLista] = useState(false);
  const [leido, setLeido] = useState(false);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);
  const [intentoCamara, setIntentoCamara] = useState(0);

  const mostrarCamara = Boolean(permiso?.granted && camaraActiva && !errorCamara);

  // El callback de la cámara puede dispararse varias veces por el mismo código o durante el cierre.
  const finalizadoRef = useRef(false);
  const mostrarCamaraRef = useRef(mostrarCamara);
  const timerCierreRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCerrarRef = useRef(onCerrar);
  const onEscaneadoRef = useRef(onEscaneado);

  useEffect(() => {
    mostrarCamaraRef.current = mostrarCamara;
  }, [mostrarCamara]);

  useEffect(() => {
    onCerrarRef.current = onCerrar;
    onEscaneadoRef.current = onEscaneado;
  }, [onCerrar, onEscaneado]);

  useEffect(() => {
    if (DEMORA_MONTAJE_CAMARA_MS === 0) {
      return;
    }
    const timer = setTimeout(() => {
      if (!finalizadoRef.current) {
        setCamaraActiva(true);
      }
    }, DEMORA_MONTAJE_CAMARA_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      finalizadoRef.current = true;
      if (timerCierreRef.current !== null) {
        clearTimeout(timerCierreRef.current);
        timerCierreRef.current = null;
      }
    };
  }, []);

  const finalizar = useCallback((accion: () => void) => {
    if (finalizadoRef.current) {
      return;
    }
    finalizadoRef.current = true;
    setLinterna(false);
    const estabaMontada = mostrarCamaraRef.current;
    setCamaraActiva(false);

    if (!estabaMontada) {
      accion();
      return;
    }
    timerCierreRef.current = setTimeout(() => {
      timerCierreRef.current = null;
      accion();
    }, DEMORA_CIERRE_CAMARA_MS);
  }, []);

  useEffect(() => {
    onRegistrarCierre?.(() => finalizar(() => onCerrarRef.current()));
    return () => {
      onRegistrarCierre?.(null);
    };
  }, [onRegistrarCierre, finalizar]);

  const handleEscaneo = (resultado: BarcodeScanningResult) => {
    const codigo = extraerCodigoEscaneado(resultado);
    if (finalizadoRef.current || !codigo) {
      return;
    }
    setLeido(true);
    finalizar(() => onEscaneadoRef.current(codigo));
  };

  const reintentarCamara = () => {
    setErrorCamara(null);
    setCamaraLista(false);
    setIntentoCamara((actual) => actual + 1);
    setCamaraActiva(true);
  };

  return (
    <View className="flex-1 bg-black">
      {mostrarCamara ? (
        <CameraView
          key={intentoCamara}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          facing="back"
          enableTorch={linterna}
          barcodeScannerSettings={AJUSTES_ESCANER}
          onCameraReady={() => setCamaraLista(true)}
          onBarcodeScanned={handleEscaneo}
          onMountError={() => {
            setLinterna(false);
            setCamaraActiva(false);
            setErrorCamara('No se pudo iniciar la cámara. Probá de nuevo o cargá el código a mano.');
          }}
        />
      ) : null}

      <SafeAreaView style={{ flex: 1 }}>
        <View className="min-h-[64px] flex-row items-center gap-1 px-2">
          <Pressable
            onPress={() => finalizar(() => onCerrarRef.current())}
            accessibilityRole="button"
            accessibilityLabel="Cerrar escáner"
            className="h-12 w-12 items-center justify-center rounded-full bg-black/40 active:bg-black/60">
            <Icono nombre={icono('xmark', 'close')} color="#FFFFFF" tamano={22} />
          </Pressable>
          <Text numberOfLines={1} className="flex-1 pl-2 text-xl font-semibold text-white">
            {titulo}
          </Text>
        </View>

        {errorCamara ? (
          <View className="flex-1 items-center justify-center gap-4 px-8">
            <Icono nombre={icono('camera.fill', 'photo_camera')} color="#FFFFFF" tamano={40} />
            <Text className="text-center text-lg font-semibold text-white">{errorCamara}</Text>
            <Boton texto="Reintentar" onPress={reintentarCamara} className="w-full" />
            <Boton
              texto="Cerrar"
              variante="tonal"
              onPress={() => finalizar(() => onCerrarRef.current())}
              className="w-full"
            />
          </View>
        ) : !permiso ? (
          <Cargando sobreOscuro texto="Abriendo la cámara…" className="flex-1 px-8" />
        ) : permiso.granted ? (
          <>
            <View className="flex-1 items-center justify-center px-8">
              <View className="aspect-[1.6] w-full max-w-[340px] items-center justify-center rounded-3xl border-2 border-white/90">
                {leido || !camaraLista ? (
                  <Cargando sobreOscuro texto={leido ? 'Código leído' : 'Abriendo la cámara…'} />
                ) : null}
              </View>
              <Text className="mt-5 text-center text-base font-medium text-white">
                Centrá el código de barras dentro del recuadro
              </Text>
            </View>
            <View className="items-center pb-8">
              <Pressable
                onPress={() => setLinterna((actual) => !actual)}
                disabled={!mostrarCamara}
                accessibilityRole="button"
                accessibilityState={{ selected: linterna, disabled: !mostrarCamara }}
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
