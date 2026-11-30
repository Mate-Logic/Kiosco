import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, BotonIcono, Campo, Casilla, Icono, icono, Superficie, TextoError } from '@/components/ui';
import { NumerosTabulares, Paleta, Sombra } from '@/constants/theme';
import {
  CATEGORIAS_MONOTRIBUTO,
  esCuitValido,
  formatearCuit,
  normalizarCuit,
  PIN_LENGTH,
  TERMINOS_VERSION,
  useKioskConfig,
  type CategoriaMonotributo,
  type KioskConfig,
  type RegimenFiscalArgentina,
  type RegimenFiscalSoportado,
} from '@/db';

import { MonotributoCareModal } from './monotributo-care-modal';
import { PinPad } from './pin-pad';
import {
  formatearPesosARS,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  REGIMENES_FISCALES_ARGENTINA,
} from './regimenes';
import { TermsModal } from './terms-modal';

interface OnboardingScreenProps {
  initialConfig?: KioskConfig | null;
  onComplete?: () => void;
  onCancel?: () => void;
}

type PasoOnboarding = 'regimen' | 'datos' | 'legal' | 'pin_crear' | 'pin_confirmar';

function esRegimenSoportado(
  regimen: RegimenFiscalArgentina | null
): regimen is RegimenFiscalSoportado {
  return regimen === 'monotributista' || regimen === 'informal';
}

export function OnboardingScreen({
  initialConfig = null,
  onComplete,
  onCancel,
}: OnboardingScreenProps) {
  const { saveConfig } = useKioskConfig();

  const esEdicion = initialConfig !== null;

  const [paso, setPaso] = useState<PasoOnboarding>('regimen');
  const [regimenSeleccionado, setRegimenSeleccionado] = useState<RegimenFiscalArgentina | null>(
    initialConfig?.regimenFiscal ?? null
  );
  const [nombreKiosco, setNombreKiosco] = useState(initialConfig?.nombreKiosco ?? '');
  const [nombreTitular, setNombreTitular] = useState(initialConfig?.monotributoTitular ?? '');
  const [categoria, setCategoria] = useState<CategoriaMonotributo | null>(
    initialConfig?.monotributoCategoria ?? null
  );
  const [cuitInput, setCuitInput] = useState(
    initialConfig?.monotributoCuit ? formatearCuit(initialConfig.monotributoCuit) : ''
  );

  const [leyoAvisoRegimen, setLeyoAvisoRegimen] = useState(
    initialConfig?.leyoAvisoRegimen ?? false
  );
  const [aceptoTerminos, setAceptoTerminos] = useState(initialConfig?.aceptoTerminos ?? false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [mostrarCuidados, setMostrarCuidados] = useState(false);

  const [pinNuevo, setPinNuevo] = useState('');
  const [pinConfirmacion, setPinConfirmacion] = useState('');
  const [errorPin, setErrorPin] = useState<string | null>(null);

  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);

  const regimenEsNoSoportado =
    regimenSeleccionado === 'responsable_inscripto' || regimenSeleccionado === 'sociedad';
  const regimenEsSoportado = esRegimenSoportado(regimenSeleccionado);
  const esMonotributista = regimenSeleccionado === 'monotributista';

  const cuitDigitos = normalizarCuit(cuitInput);
  const errorCuit =
    esMonotributista && cuitDigitos.length > 0 && !esCuitValido(cuitDigitos)
      ? 'CUIT/CUIL inválido: debe tener 11 dígitos válidos.'
      : null;

  const referenciaCategoria = categoria ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[categoria] : null;

  const totalPasos = esEdicion ? 3 : 4;
  const indicePasoActual =
    paso === 'regimen' ? 1 : paso === 'datos' ? 2 : paso === 'legal' ? 3 : 4;

  const persistirConfiguracion = async (pinElegido?: string) => {
    if (!esRegimenSoportado(regimenSeleccionado)) {
      return;
    }

    setGuardando(true);
    setErrorGuardado(null);
    setErrorPin(null);

    try {
      await saveConfig({
        nombreKiosco,
        regimenFiscal: regimenSeleccionado,
        monotributoTitular: esMonotributista ? nombreTitular : null,
        monotributoCategoria: esMonotributista ? categoria : null,
        monotributoCuit: esMonotributista && cuitDigitos.length > 0 ? cuitDigitos : null,
        pin: pinElegido,
        aceptoTerminos,
        leyoAvisoRegimen,
      });
      onComplete?.();
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'No se pudo guardar la configuración inicial.';
      if (paso === 'pin_crear' || paso === 'pin_confirmar') {
        setErrorPin(mensaje);
        setPinConfirmacion('');
      } else {
        setErrorGuardado(mensaje);
      }
    } finally {
      setGuardando(false);
    }
  };

  const handleVolver = () => {
    setErrorGuardado(null);
    setErrorPin(null);

    if (paso === 'regimen') {
      onCancel?.();
      return;
    }
    if (paso === 'datos') {
      setPaso('regimen');
      return;
    }
    if (paso === 'legal') {
      setPaso('datos');
      return;
    }
    if (paso === 'pin_crear') {
      setPaso('legal');
      return;
    }
    if (paso === 'pin_confirmar') {
      setPinNuevo('');
      setPinConfirmacion('');
      setPaso('pin_crear');
    }
  };

  const handleCambioPinCrear = (valor: string) => {
    setErrorPin(null);
    setPinNuevo(valor);
    if (valor.length === PIN_LENGTH) {
      setPinConfirmacion('');
      setPaso('pin_confirmar');
    }
  };

  const handleCambioPinConfirmar = (valor: string) => {
    setErrorPin(null);
    setPinConfirmacion(valor);

    if (valor.length < PIN_LENGTH) {
      return;
    }

    if (valor !== pinNuevo) {
      setErrorPin('Los PIN no coinciden. Probá nuevamente.');
      setPinConfirmacion('');
      return;
    }

    void persistirConfiguracion(valor);
  };

  const mostrarBotonVolver = paso !== 'regimen' || Boolean(onCancel);
  const textoVolver =
    paso === 'regimen' ? 'Cerrar' : paso === 'pin_confirmar' ? 'Cambiar PIN' : 'Atrás';

  const puedeContinuarPasoActual =
    paso === 'regimen'
      ? regimenEsSoportado
      : paso === 'datos'
        ? !errorCuit
        : paso === 'legal'
          ? leyoAvisoRegimen && aceptoTerminos && !guardando
          : false;

  const textoBotonPrincipal =
    paso === 'regimen' || paso === 'datos'
      ? 'Siguiente'
      : esEdicion
        ? 'Guardar cambios'
        : 'Continuar y crear PIN';

  const handleAccionPrincipal = () => {
    if (!puedeContinuarPasoActual) {
      return;
    }
    if (paso === 'regimen') {
      setPaso('datos');
      return;
    }
    if (paso === 'datos') {
      setPaso('legal');
      return;
    }
    if (paso === 'legal') {
      if (esEdicion) {
        void persistirConfiguracion();
      } else {
        setPinNuevo('');
        setPinConfirmacion('');
        setErrorPin(null);
        setPaso('pin_crear');
      }
    }
  };

  const progreso = indicePasoActual / totalPasos;

  return (
    <View className="flex-1 bg-fondo">
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="w-full max-w-[800px] flex-1 self-center">
            <View className="min-h-[56px] flex-row items-center gap-2 px-2">
              {mostrarBotonVolver ? (
                <BotonIcono
                  icono={paso === 'regimen' ? icono('xmark', 'close') : icono('chevron.left', 'arrow_back')}
                  etiqueta={textoVolver}
                  deshabilitado={guardando}
                  onPress={handleVolver}
                />
              ) : (
                <View className="w-12" />
              )}
              <Text className="flex-1 text-right text-sm font-medium text-tinta-2 pr-2" style={NumerosTabulares}>
                Paso {indicePasoActual} de {totalPasos}
              </Text>
            </View>
            <View
              className="mx-4 h-1 overflow-hidden rounded-full bg-linea"
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: totalPasos, now: indicePasoActual }}>
              <View className="h-1 rounded-full bg-primario" style={{ width: `${progreso * 100}%` }} />
            </View>

            {paso === 'pin_crear' || paso === 'pin_confirmar' ? (
              <View className="flex-1 items-center justify-center px-6 pb-6">
                <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-primario-suave">
                  <Icono nombre={icono('lock.fill', 'lock')} color={Paleta.primarioTinta} tamano={28} />
                </View>
                <Text className="mb-1.5 text-center text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
                  {paso === 'pin_confirmar' ? 'Confirmá tu PIN' : 'Creá tu PIN'}
                </Text>
                <Text className="max-w-[300px] text-center text-base leading-6 text-tinta-2">
                  {paso === 'pin_confirmar'
                    ? 'Ingresá de nuevo los 4 dígitos.'
                    : 'Cuatro dígitos para abrir la app cada vez.'}
                </Text>

                <View className="my-4 min-h-[24px] items-center justify-center">
                  {guardando ? (
                    <ActivityIndicator color={Paleta.primario} />
                  ) : (
                    <TextoError mensaje={errorPin} />
                  )}
                </View>

                <PinPad
                  value={paso === 'pin_confirmar' ? pinConfirmacion : pinNuevo}
                  onChange={paso === 'pin_confirmar' ? handleCambioPinConfirmar : handleCambioPinCrear}
                  disabled={guardando}
                  hasError={Boolean(errorPin)}
                />
              </View>
            ) : (
              <>
                <ScrollView
                  className="flex-1"
                  contentContainerClassName="flex-grow px-4 pb-4 pt-5"
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  bounces={false}>
                  {paso === 'regimen' ? (
                    <View className="gap-5">
                      <View className="gap-1.5">
                        <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
                          ¿Cuál es tu caso?
                        </Text>
                        <Text className="text-base leading-6 text-tinta-2">
                          Kiosco es solo para monotributistas e informales en Argentina.
                        </Text>
                      </View>

                      <View className="gap-2.5" accessibilityRole="radiogroup">
                        {REGIMENES_FISCALES_ARGENTINA.filter((item) => item.soportado).map((item) => (
                          <OpcionRegimen
                            key={item.id}
                            titulo={item.titulo}
                            descripcion={`${item.comoFunciona} ${item.paraQuien}`}
                            seleccionado={regimenSeleccionado === item.id}
                            onPress={() => {
                              setRegimenSeleccionado(item.id);
                              setErrorGuardado(null);
                            }}
                          />
                        ))}

                        <Text className="px-1 pt-2 text-sm font-medium text-tinta-2">No contemplados</Text>
                        {REGIMENES_FISCALES_ARGENTINA.filter((item) => !item.soportado).map((item) => (
                          <OpcionRegimen
                            key={item.id}
                            titulo={item.titulo}
                            seleccionado={regimenSeleccionado === item.id}
                            noSoportado
                            onPress={() => {
                              setRegimenSeleccionado(item.id);
                              setErrorGuardado(null);
                            }}
                          />
                        ))}
                      </View>

                      {regimenEsNoSoportado ? (
                        <View className="flex-row items-start gap-3 rounded-2xl bg-peligro-suave p-4" accessibilityRole="alert">
                          <Icono nombre={icono('exclamationmark.octagon.fill', 'block')} color={Paleta.peligroTinta} tamano={22} />
                          <Text className="flex-1 text-[15px] leading-[22px] text-peligro-tinta">
                            Kiosco no está pensada para este régimen: no liquida IVA ni Ganancias. No nos hacemos
                            responsables por su uso en este caso.
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {paso === 'datos' ? (
                    <View className="gap-5">
                      <View className="gap-1.5">
                        <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
                          {esMonotributista ? 'Datos de tu Monotributo' : 'Datos de tu kiosco'}
                        </Text>
                        <Text className="text-base leading-6 text-tinta-2">
                          {esMonotributista
                            ? 'Quedan solo en tu teléfono, sin conexión con ARCA.'
                            : 'Modo interno 100% offline, sin datos ante ARCA.'}
                        </Text>
                      </View>

                      <Superficie className="gap-4 p-4">
                        <Campo
                          etiqueta="Nombre del kiosco"
                          value={nombreKiosco}
                          onChangeText={setNombreKiosco}
                          placeholder="Ej. Kiosco El Mate"
                          autoCapitalize="words"
                          returnKeyType="done"
                        />

                        {esMonotributista ? (
                          <>
                            <View className="flex-row gap-3">
                              <Campo
                                className="flex-1"
                                etiqueta="Titular (opcional)"
                                value={nombreTitular}
                                onChangeText={setNombreTitular}
                                placeholder="Juan Pérez"
                                autoCapitalize="words"
                                returnKeyType="done"
                              />
                              <Campo
                                className="flex-1"
                                etiqueta="CUIT (opcional)"
                                value={cuitInput}
                                onChangeText={(v) => setCuitInput(formatearCuit(v))}
                                placeholder="20-12345678-9"
                                keyboardType="number-pad"
                                maxLength={13}
                              />
                            </View>
                            <TextoError mensaje={errorCuit} />

                            <View className="gap-2">
                              <Text className="text-sm font-medium text-tinta-2">Categoría (opcional)</Text>
                              <View className="flex-row flex-wrap gap-1.5" accessibilityRole="radiogroup">
                                {CATEGORIAS_MONOTRIBUTO.map((cat) => {
                                  const activa = categoria === cat;
                                  return (
                                    <Pressable
                                      key={cat}
                                      onPress={() => setCategoria(activa ? null : cat)}
                                      accessibilityRole="radio"
                                      accessibilityLabel={`Categoría ${cat}`}
                                      accessibilityState={{ selected: activa }}
                                      className={`h-12 w-12 items-center justify-center rounded-xl ${
                                        activa ? 'bg-primario' : 'bg-campo active:bg-campo-presionado'
                                      }`}>
                                      <Text className={`text-base font-semibold ${activa ? 'text-white' : 'text-tinta'}`}>
                                        {cat}
                                      </Text>
                                    </Pressable>
                                  );
                                })}
                              </View>
                              <Text className="text-sm leading-5 text-tinta-2" style={NumerosTabulares}>
                                {referenciaCategoria
                                  ? `Tope anual orientativo ${formatearPesosARS(referenciaCategoria.topeAnualOrientativoARS)} (unos ${formatearPesosARS(referenciaCategoria.topeAnualOrientativoARS / 12)} por mes).`
                                  : 'Si no la sabés ahora, podés cargarla después desde Inicio.'}
                              </Text>
                            </View>

                            <Pressable
                              onPress={() => setMostrarCuidados(true)}
                              accessibilityRole="button"
                              className="-mx-2 min-h-[48px] flex-row items-center gap-3 rounded-xl px-2 active:bg-campo">
                              <Icono nombre={icono('exclamationmark.triangle.fill', 'warning')} color={Paleta.alertaTinta} tamano={22} />
                              <Text className="flex-1 text-[15px] font-medium text-tinta">Cuidados del Monotributo y tabla ARCA</Text>
                              <Icono nombre={icono('chevron.right', 'chevron_right')} color={Paleta.tinta3} tamano={20} />
                            </Pressable>
                          </>
                        ) : (
                          <Text className="text-[15px] leading-[22px] text-tinta-2">
                            La regularización tributaria y cualquier obligación fiscal quedan bajo tu exclusiva
                            responsabilidad.
                          </Text>
                        )}
                      </Superficie>
                    </View>
                  ) : null}

                  {paso === 'legal' ? (
                    <View className="gap-5">
                      <View className="gap-1.5">
                        <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">
                          Aviso y Términos
                        </Text>
                        <Text className="text-base leading-6 text-tinta-2">
                          Confirmá que leíste el alcance de la app antes de seguir.
                        </Text>
                      </View>

                      <Superficie className="gap-2 p-4">
                        <Text className="pb-2 text-[15px] leading-6 text-tinta">
                          Kiosco es gratuita y está pensada solo para{' '}
                          <Text className="font-semibold">kioscos monotributistas e informales</Text>.{' '}
                          <Text className="font-semibold">No es para Responsables Inscriptos ni Sociedades (SRL, SAS, SA)</Text>{' '}
                          y no se conecta con ARCA. <Text className="font-semibold">No nos hacemos responsables</Text> por su
                          uso fiscal o legal: asesorate siempre con un contador.
                        </Text>

                        <Casilla marcada={leyoAvisoRegimen} onCambiar={setLeyoAvisoRegimen}>
                          Leí el aviso: sé que no es para Responsables Inscriptos ni Sociedades.
                        </Casilla>
                        <Casilla marcada={aceptoTerminos} onCambiar={setAceptoTerminos}>
                          Acepto los Términos y Condiciones (v{TERMINOS_VERSION}).
                        </Casilla>

                        <Boton
                          texto="Leer Términos y Condiciones"
                          variante="texto"
                          icono={icono('doc.text', 'description')}
                          onPress={() => setMostrarTerminos(true)}
                          className="-mx-2 self-start px-3"
                        />
                      </Superficie>

                      <TextoError mensaje={errorGuardado} />
                    </View>
                  ) : null}
                </ScrollView>

                <View className="px-4 pb-4 pt-2">
                  <Boton
                    texto={textoBotonPrincipal}
                    onPress={handleAccionPrincipal}
                    deshabilitado={!puedeContinuarPasoActual && !guardando}
                    cargando={guardando}
                  />
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <TermsModal visible={mostrarTerminos} onClose={() => setMostrarTerminos(false)} />
      <MonotributoCareModal
        visible={mostrarCuidados}
        categoria={categoria}
        onClose={() => setMostrarCuidados(false)}
      />
    </View>
  );
}

interface OpcionRegimenProps {
  titulo: string;
  descripcion?: string;
  seleccionado: boolean;
  noSoportado?: boolean;
  onPress: () => void;
}

function OpcionRegimen({ titulo, descripcion, seleccionado, noSoportado = false, onPress }: OpcionRegimenProps) {
  const anillo = seleccionado ? (noSoportado ? 'border-peligro' : 'border-primario') : 'border-transparent';
  const fondo = noSoportado ? 'bg-transparent border-linea' : 'bg-superficie';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: seleccionado }}
      style={noSoportado ? undefined : Sombra.suave}
      className={`min-h-[56px] flex-row items-center gap-3.5 rounded-2xl border-2 px-4 py-3 active:opacity-80 ${fondo} ${seleccionado ? anillo : noSoportado ? 'border-linea' : 'border-transparent'}`}>
      <View
        className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
          seleccionado ? (noSoportado ? 'border-peligro' : 'border-primario') : 'border-contorno'
        }`}>
        {seleccionado ? (
          <View className={`h-3 w-3 rounded-full ${noSoportado ? 'bg-peligro' : 'bg-primario'}`} />
        ) : null}
      </View>
      <View className="flex-1 gap-0.5">
        <Text className={`text-base font-semibold ${noSoportado ? 'text-tinta-2' : 'text-tinta'}`}>{titulo}</Text>
        {descripcion ? <Text className="text-sm leading-5 text-tinta-2">{descripcion}</Text> : null}
      </View>
    </Pressable>
  );
}
