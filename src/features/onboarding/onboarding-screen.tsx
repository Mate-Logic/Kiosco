import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  const isDark = useColorScheme() === 'dark';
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

  const mutedIcon = isDark ? '#A1A1AA' : '#64748B';
  const accentColor = isDark ? '#34D399' : '#047857';
  const warnColor = isDark ? '#FBBF24' : '#B45309';
  const dangerColor = isDark ? '#F87171' : '#B91C1C';
  const checkColor = isDark ? '#052E16' : '#FFFFFF';
  const placeholderColor = isDark ? '#71717A' : '#94A3B8';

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

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="w-full max-w-[800px] flex-1 self-center">
            <View className="flex-row items-center justify-between gap-4 px-4 py-2">
              <View className="min-w-[88px]">
                {mostrarBotonVolver ? (
                  <Pressable
                    onPress={handleVolver}
                    disabled={guardando}
                    accessibilityRole="button"
                    hitSlop={8}
                    className="flex-row items-center gap-1 py-1 active:opacity-70">
                    <SymbolView
                      name={{
                        ios: paso === 'regimen' ? 'xmark' : 'chevron.left',
                        android: paso === 'regimen' ? 'close' : 'arrow_back',
                        web: paso === 'regimen' ? 'close' : 'arrow_back',
                      }}
                      tintColor={mutedIcon}
                      size={18}
                    />
                    <Text className="text-sm font-semibold text-slate-600 dark:text-zinc-400">
                      {textoVolver}
                    </Text>
                  </Pressable>
                ) : (
                  <View className="h-7" />
                )}
              </View>

              <View className="max-w-[180px] flex-1 flex-row gap-1.5">
                {Array.from({ length: totalPasos }, (_, idx) => {
                  const pasoNum = idx + 1;
                  const activo = pasoNum <= indicePasoActual;
                  return (
                    <View
                      key={pasoNum}
                      className={`h-1 flex-1 rounded-full ${
                        activo
                          ? 'bg-emerald-700 dark:bg-emerald-400'
                          : 'bg-slate-200 dark:bg-zinc-800'
                      }`}
                    />
                  );
                })}
              </View>
            </View>

            {paso === 'pin_crear' || paso === 'pin_confirmar' ? (
              <View className="flex-1 items-center justify-center px-6 pb-6">
                <View className="mb-3 h-13 w-13 items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
                  <SymbolView
                    name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                    tintColor={accentColor}
                    size={22}
                  />
                </View>

                <Text className="mb-1.5 text-center text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                  {paso === 'pin_confirmar' ? 'Confirmá tu PIN' : 'Creá tu PIN de 4 dígitos'}
                </Text>
                <Text className="max-w-[300px] text-center text-sm leading-5 text-slate-600 dark:text-zinc-400">
                  {paso === 'pin_confirmar'
                    ? 'Ingresá nuevamente los 4 dígitos para confirmar.'
                    : 'Lo vas a usar cada vez que abras la app.'}
                </Text>

                <View className="my-3 min-h-[24px] items-center justify-center">
                  {guardando ? (
                    <ActivityIndicator color={accentColor} />
                  ) : errorPin ? (
                    <Text className="text-center text-xs font-semibold text-red-700 dark:text-red-400">
                      {errorPin}
                    </Text>
                  ) : null}
                </View>

                <PinPad
                  value={paso === 'pin_confirmar' ? pinConfirmacion : pinNuevo}
                  onChange={
                    paso === 'pin_confirmar' ? handleCambioPinConfirmar : handleCambioPinCrear
                  }
                  disabled={guardando}
                  hasError={Boolean(errorPin)}
                />
              </View>
            ) : (
              <>
                <ScrollView
                  className="flex-1"
                  contentContainerClassName="flex-grow px-4 pt-2 pb-3"
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  bounces={false}>
                  {paso === 'regimen' ? (
                    <View className="flex-1 gap-3.5">
                      <View className="gap-1">
                        <Text className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                          ¿Cuál es tu caso?
                        </Text>
                        <Text className="text-sm leading-5 text-slate-600 dark:text-zinc-400">
                          Pensada solo para kioscos monotributistas e informales en Argentina.
                        </Text>
                      </View>

                      <View className="gap-2" accessibilityRole="radiogroup">
                        {REGIMENES_FISCALES_ARGENTINA.map((item) => {
                          const seleccionado = regimenSeleccionado === item.id;
                          const rowStyle = seleccionado
                            ? item.soportado
                              ? 'border-[1.5px] border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950/50'
                              : 'border-[1.5px] border-red-400 bg-red-50 dark:border-red-700 dark:bg-red-950/50'
                            : 'border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900';

                          const radioBorder = seleccionado
                            ? item.soportado
                              ? 'border-emerald-700 dark:border-emerald-400'
                              : 'border-red-700 dark:border-red-400'
                            : 'border-slate-300 dark:border-zinc-700';

                          return (
                            <Pressable
                              key={item.id}
                              onPress={() => {
                                setRegimenSeleccionado(item.id);
                                setErrorGuardado(null);
                              }}
                              accessibilityRole="radio"
                              accessibilityState={{ selected: seleccionado }}
                              className={`flex-row items-start gap-2.5 rounded-xl px-3 py-2.5 active:opacity-80 ${rowStyle}`}>
                              <View
                                className={`mt-0.5 h-5 w-5 items-center justify-center rounded-full border-2 ${radioBorder}`}>
                                {seleccionado ? (
                                  <View
                                    className={`h-2.5 w-2.5 rounded-full ${
                                      item.soportado
                                        ? 'bg-emerald-700 dark:bg-emerald-400'
                                        : 'bg-red-700 dark:bg-red-400'
                                    }`}
                                  />
                                ) : null}
                              </View>

                              <View className="flex-1 gap-0.5">
                                <View className="flex-row items-center justify-between gap-2">
                                  <Text className="shrink text-[15px] font-bold text-slate-900 dark:text-zinc-100">
                                    {item.titulo}
                                  </Text>
                                  <View
                                    className={`rounded-full border px-2 py-0.5 ${
                                      item.soportado
                                        ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950'
                                        : 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950'
                                    }`}>
                                    <Text
                                      className={`text-[11px] font-semibold ${
                                        item.soportado
                                          ? 'text-emerald-800 dark:text-emerald-300'
                                          : 'text-red-700 dark:text-red-300'
                                      }`}>
                                      {item.soportado ? 'Compatible' : 'No soportado'}
                                    </Text>
                                  </View>
                                </View>
                                <Text
                                  numberOfLines={2}
                                  className="text-xs leading-[17px] text-slate-600 dark:text-zinc-400">
                                  {item.comoFunciona} {item.paraQuien}
                                </Text>
                              </View>
                            </Pressable>
                          );
                        })}
                      </View>

                      {regimenEsNoSoportado ? (
                        <View className="flex-row items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/60">
                          <SymbolView
                            name={{
                              ios: 'exclamationmark.octagon.fill',
                              android: 'block',
                              web: 'block',
                            }}
                            tintColor={dangerColor}
                            size={18}
                          />
                          <Text className="flex-1 text-xs leading-[18px] text-red-900 dark:text-red-200">
                            Esta app no está pensada para Responsables Inscriptos ni Sociedades
                            (SRL, SAS, SA) ni liquida IVA/Ganancias. No nos hacemos responsables por
                            su uso en esos casos.
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {paso === 'datos' ? (
                    <View className="flex-1 gap-3.5">
                      <View className="gap-1">
                        <Text className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                          {esMonotributista ? 'Datos de tu Monotributo' : 'Datos de tu kiosco'}
                        </Text>
                        <Text className="text-sm leading-5 text-slate-600 dark:text-zinc-400">
                          {esMonotributista
                            ? 'Se guardan solo en tu teléfono (sin conexión a ARCA) para advertencias y cuidados.'
                            : 'Modo interno 100% offline, sin datos ante ARCA.'}
                        </Text>
                      </View>

                      <View className="gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                        <View className="gap-1">
                          <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                            Nombre del kiosco
                          </Text>
                          <TextInput
                            value={nombreKiosco}
                            onChangeText={setNombreKiosco}
                            placeholder="Ej. Kiosco El Mate"
                            placeholderTextColor={placeholderColor}
                            autoCapitalize="words"
                            returnKeyType="done"
                            className="min-h-[42px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </View>

                        {esMonotributista ? (
                          <>
                            <View className="flex-row gap-2.5">
                              <View className="flex-1 gap-1">
                                <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                                  Titular (opcional)
                                </Text>
                                <TextInput
                                  value={nombreTitular}
                                  onChangeText={setNombreTitular}
                                  placeholder="Juan Pérez"
                                  placeholderTextColor={placeholderColor}
                                  autoCapitalize="words"
                                  returnKeyType="done"
                                  className="min-h-[42px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                />
                              </View>

                              <View className="flex-1 gap-1">
                                <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                                  CUIT / CUIL (opc.)
                                </Text>
                                <TextInput
                                  value={cuitInput}
                                  onChangeText={(v) => setCuitInput(formatearCuit(v))}
                                  placeholder="20-12345678-9"
                                  placeholderTextColor={placeholderColor}
                                  keyboardType="number-pad"
                                  maxLength={13}
                                  className={`min-h-[42px] rounded-lg border bg-slate-50 px-3 text-sm text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 ${
                                    errorCuit
                                      ? 'border-red-500 dark:border-red-500'
                                      : 'border-slate-200 dark:border-zinc-700'
                                  }`}
                                />
                              </View>
                            </View>

                            {errorCuit ? (
                              <Text className="text-xs font-semibold text-red-700 dark:text-red-400">
                                {errorCuit}
                              </Text>
                            ) : null}

                            <View className="gap-1.5">
                              <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                                Categoría (opcional, para advertencias)
                              </Text>
                              <View className="flex-row flex-wrap gap-1.5">
                                {CATEGORIAS_MONOTRIBUTO.map((cat) => {
                                  const activa = categoria === cat;
                                  return (
                                    <Pressable
                                      key={cat}
                                      onPress={() => setCategoria(activa ? null : cat)}
                                      accessibilityRole="radio"
                                      accessibilityState={{ selected: activa }}
                                      className={`min-h-[36px] min-w-[42px] items-center justify-center rounded-lg border px-2.5 active:opacity-75 ${
                                        activa
                                          ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
                                          : 'border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950'
                                      }`}>
                                      <Text
                                        className={`text-sm font-bold ${
                                          activa
                                            ? 'text-white dark:text-emerald-950'
                                            : 'text-slate-900 dark:text-zinc-100'
                                        }`}>
                                        {cat}
                                      </Text>
                                    </Pressable>
                                  );
                                })}
                              </View>

                              {referenciaCategoria ? (
                                <Text className="text-xs font-semibold leading-[17px] text-emerald-800 dark:text-emerald-300">
                                  Cat. {referenciaCategoria.categoria}: tope anual orientativo{' '}
                                  {formatearPesosARS(referenciaCategoria.topeAnualOrientativoARS)}{' '}
                                  (~
                                  {formatearPesosARS(
                                    referenciaCategoria.topeAnualOrientativoARS / 12
                                  )}
                                  /mes).
                                </Text>
                              ) : (
                                <Text className="text-xs text-slate-500 dark:text-zinc-400">
                                  Si no la sabés ahora, podés cargarla después desde Inicio.
                                </Text>
                              )}
                            </View>

                            <Pressable
                              onPress={() => setMostrarCuidados(true)}
                              accessibilityRole="button"
                              className="flex-row items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 active:opacity-80 dark:border-amber-800 dark:bg-amber-950/50">
                              <SymbolView
                                name={{
                                  ios: 'exclamationmark.triangle.fill',
                                  android: 'warning',
                                  web: 'warning',
                                }}
                                tintColor={warnColor}
                                size={16}
                              />
                              <Text className="flex-1 text-xs font-bold text-amber-900 dark:text-amber-300">
                                Ver cuidados del Monotributo y tabla ARCA
                              </Text>
                            </Pressable>
                          </>
                        ) : (
                          <Text className="text-xs leading-[18px] text-slate-500 dark:text-zinc-400">
                            La regularización tributaria y cualquier obligación fiscal quedan bajo
                            tu exclusiva responsabilidad.
                          </Text>
                        )}
                      </View>
                    </View>
                  ) : null}

                  {paso === 'legal' ? (
                    <View className="flex-1 gap-3.5">
                      <View className="gap-1">
                        <Text className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                          Aviso y Términos
                        </Text>
                        <Text className="text-sm leading-5 text-slate-600 dark:text-zinc-400">
                          Confirmá que leíste el alcance de la app antes de continuar.
                        </Text>
                      </View>

                      <View className="gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                        <View className="rounded-lg border border-slate-200 bg-slate-100 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                          <Text className="text-xs leading-[19px] text-slate-800 dark:text-zinc-200">
                            Esta app gratuita está pensada solo para{' '}
                            <Text className="font-bold">kioscos monotributistas e informales</Text>.{' '}
                            <Text className="font-bold">
                              NO es para Responsables Inscriptos ni Sociedades (SRL, SAS, SA)
                            </Text>{' '}
                            ni se conecta con ARCA.{' '}
                            <Text className="font-bold">No nos hacemos responsables</Text> por su
                            uso fiscal o legal: asesorate siempre con un contador.
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => setLeyoAvisoRegimen((prev) => !prev)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: leyoAvisoRegimen }}
                          className="flex-row items-start gap-2.5 active:opacity-75">
                          <View
                            className={`mt-0.5 h-5.5 w-5.5 items-center justify-center rounded-md border-[1.5px] ${
                              leyoAvisoRegimen
                                ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
                                : 'border-slate-300 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950'
                            }`}>
                            {leyoAvisoRegimen ? (
                              <SymbolView
                                name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                                tintColor={checkColor}
                                size={14}
                              />
                            ) : null}
                          </View>
                          <Text className="flex-1 text-xs leading-[18px] text-slate-900 dark:text-zinc-100">
                            Leí y entendí este aviso: sé que no es para Responsables Inscriptos ni
                            Sociedades y que no se hacen responsables.
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => setAceptoTerminos((prev) => !prev)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: aceptoTerminos }}
                          className="flex-row items-start gap-2.5 active:opacity-75">
                          <View
                            className={`mt-0.5 h-5.5 w-5.5 items-center justify-center rounded-md border-[1.5px] ${
                              aceptoTerminos
                                ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
                                : 'border-slate-300 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950'
                            }`}>
                            {aceptoTerminos ? (
                              <SymbolView
                                name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                                tintColor={checkColor}
                                size={14}
                              />
                            ) : null}
                          </View>
                          <Text className="flex-1 text-xs leading-[18px] text-slate-900 dark:text-zinc-100">
                            Leí y acepto los Términos y Condiciones de uso (v{TERMINOS_VERSION}).
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => setMostrarTerminos(true)}
                          accessibilityRole="button"
                          className="min-h-[40px] flex-row items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 active:opacity-75 dark:border-zinc-700 dark:bg-zinc-950">
                          <SymbolView
                            name={{
                              ios: 'doc.text',
                              android: 'description',
                              web: 'description',
                            }}
                            tintColor={accentColor}
                            size={16}
                          />
                          <Text className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            Leer Términos y Condiciones completos
                          </Text>
                        </Pressable>
                      </View>

                      {errorGuardado ? (
                        <Text className="text-center text-xs font-semibold text-red-700 dark:text-red-400">
                          {errorGuardado}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                </ScrollView>

                <View className="border-t border-slate-200 px-4 pt-2.5 pb-3 dark:border-zinc-800">
                  <Pressable
                    onPress={handleAccionPrincipal}
                    disabled={!puedeContinuarPasoActual}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !puedeContinuarPasoActual }}
                    className={`min-h-[50px] items-center justify-center rounded-xl px-4 ${
                      puedeContinuarPasoActual
                        ? 'bg-emerald-700 active:opacity-80 dark:bg-emerald-500'
                        : 'bg-slate-200 dark:bg-zinc-800'
                    }`}>
                    {guardando ? (
                      <ActivityIndicator color={checkColor} />
                    ) : (
                      <Text
                        className={`text-base font-bold ${
                          puedeContinuarPasoActual
                            ? 'text-white dark:text-emerald-950'
                            : 'text-slate-500 dark:text-zinc-500'
                        }`}>
                        {textoBotonPrincipal}
                      </Text>
                    )}
                  </Pressable>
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
