import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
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

import { PinPad } from './pin-pad';
import {
  CUIDADOS_MONOTRIBUTO,
  formatearPesosARS,
  PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  REGIMENES_FISCALES_ARGENTINA,
  URL_TABLA_ARCA_MONOTRIBUTO,
} from './regimenes';
import { TermsModal } from './terms-modal';

interface OnboardingScreenProps {
  initialConfig?: KioskConfig | null;
  onComplete?: () => void;
  onCancel?: () => void;
}

type PasoOnboarding = 'datos' | 'pin_crear' | 'pin_confirmar';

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

  const [paso, setPaso] = useState<PasoOnboarding>('datos');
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

  const [pinNuevo, setPinNuevo] = useState('');
  const [pinConfirmacion, setPinConfirmacion] = useState('');
  const [errorPin, setErrorPin] = useState<string | null>(null);

  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);

  const palette = useMemo(
    () =>
      isDark
        ? {
            bg: '#0C0F12',
            surface: '#151A1F',
            surfaceAlt: '#1C2229',
            border: '#2B333D',
            text: '#F3F6F8',
            textMuted: '#A4B0BC',
            placeholder: '#768390',
            accent: '#2ECC71',
            accentBg: '#102A1D',
            accentBorder: '#236B42',
            accentText: '#7FE6A8',
            buttonText: '#07190F',
            warnBg: '#2A1F0B',
            warnBorder: '#6B4C12',
            warnTitle: '#F7C86A',
            warnText: '#E8D5A8',
            dangerBg: '#2C1215',
            dangerBorder: '#7D252C',
            dangerTitle: '#FCA5A5',
            dangerText: '#F5C2C7',
            disabledBg: '#232A32',
            disabledText: '#6F7B88',
          }
        : {
            bg: '#F6F7F9',
            surface: '#FFFFFF',
            surfaceAlt: '#EEF1F4',
            border: '#D5DCE2',
            text: '#11161A',
            textMuted: '#4C5661',
            placeholder: '#6C7784',
            accent: '#146C43',
            accentBg: '#EBF7F0',
            accentBorder: '#84C9A2',
            accentText: '#0E5232',
            buttonText: '#FFFFFF',
            warnBg: '#FEF7E6',
            warnBorder: '#E7C16B',
            warnTitle: '#7A4900',
            warnText: '#5C3B08',
            dangerBg: '#FDF0F1',
            dangerBorder: '#E59CA1',
            dangerTitle: '#9B1C22',
            dangerText: '#6F1A1F',
            disabledBg: '#D8DFE6',
            disabledText: '#66717D',
          },
    [isDark]
  );

  const regimenEsNoSoportado =
    regimenSeleccionado === 'responsable_inscripto' || regimenSeleccionado === 'sociedad';
  const regimenEsSoportado = esRegimenSoportado(regimenSeleccionado);
  const esMonotributista = regimenSeleccionado === 'monotributista';

  const cuitDigitos = normalizarCuit(cuitInput);
  const errorCuit =
    esMonotributista && cuitDigitos.length > 0 && !esCuitValido(cuitDigitos)
      ? 'El CUIT/CUIL debe tener 11 dígitos válidos (formato XX-XXXXXXXX-X).'
      : null;

  const referenciaCategoria = categoria ? REFERENCIA_CATEGORIAS_MONOTRIBUTO[categoria] : null;

  const puedeAvanzarDatos =
    regimenEsSoportado && leyoAvisoRegimen && aceptoTerminos && !errorCuit && !guardando;

  const motivoBloqueo = useMemo(() => {
    if (!regimenSeleccionado) {
      return 'Elegí cuál es la situación de tu kiosco para continuar.';
    }
    if (regimenEsNoSoportado) {
      return 'No es posible continuar con Responsable Inscripto ni Sociedades.';
    }
    if (errorCuit) {
      return 'Corregí el CUIT/CUIL o dejalo vacío para continuar.';
    }
    if (!leyoAvisoRegimen || !aceptoTerminos) {
      return 'Marcá ambas confirmaciones obligatorias para continuar.';
    }
    return null;
  }, [regimenSeleccionado, regimenEsNoSoportado, errorCuit, leyoAvisoRegimen, aceptoTerminos]);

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
      if (paso === 'datos') {
        setErrorGuardado(mensaje);
      } else {
        setErrorPin(mensaje);
        setPinConfirmacion('');
      }
    } finally {
      setGuardando(false);
    }
  };

  const handleContinuarDesdeDatos = () => {
    if (!puedeAvanzarDatos) {
      return;
    }
    if (esEdicion) {
      void persistirConfiguracion();
      return;
    }
    setPinNuevo('');
    setPinConfirmacion('');
    setErrorPin(null);
    setPaso('pin_crear');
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
      setErrorPin('Los PIN no coinciden. Volvé a ingresar los 4 dígitos.');
      setPinConfirmacion('');
      return;
    }

    void persistirConfiguracion(valor);
  };

  const handleChangeCuit = (valor: string) => {
    setCuitInput(formatearCuit(valor));
  };

  const handleOpenArca = () => {
    void WebBrowser.openBrowserAsync(URL_TABLA_ARCA_MONOTRIBUTO);
  };

  if (paso === 'pin_crear' || paso === 'pin_confirmar') {
    const confirmando = paso === 'pin_confirmar';

    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
        <View style={styles.pinContainer}>
          <View style={styles.pinTopBar}>
            <Pressable
              onPress={() => {
                if (confirmando) {
                  setPinNuevo('');
                  setPinConfirmacion('');
                  setErrorPin(null);
                  setPaso('pin_crear');
                } else {
                  setPaso('datos');
                }
              }}
              disabled={guardando}
              accessibilityRole="button"
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={palette.textMuted}
                size={18}
              />
              <Text style={[styles.backButtonText, { color: palette.textMuted }]}>
                {confirmando ? 'Cambiar PIN' : 'Volver a mis datos'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.pinBody}>
            <View
              style={[
                styles.pinIconBadge,
                { backgroundColor: palette.accentBg, borderColor: palette.accentBorder },
              ]}>
              <SymbolView
                name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                tintColor={palette.accent}
                size={24}
              />
            </View>

            <Text style={[styles.pinHeading, { color: palette.text }]}>
              {confirmando ? 'Confirmá tu PIN' : 'Creá un PIN de 4 dígitos'}
            </Text>
            <Text style={[styles.pinSubtitle, { color: palette.textMuted }]}>
              {confirmando
                ? 'Volvé a escribir los 4 dígitos para confirmar tu clave de acceso.'
                : 'Este PIN se va a pedir cada vez que abras la app en este dispositivo.'}
            </Text>

            <View style={styles.pinFeedbackSlot}>
              {guardando ? (
                <ActivityIndicator color={palette.accent} />
              ) : errorPin ? (
                <Text style={[styles.pinErrorText, { color: palette.dangerTitle }]}>
                  {errorPin}
                </Text>
              ) : null}
            </View>

            <PinPad
              value={confirmando ? pinConfirmacion : pinNuevo}
              onChange={confirmando ? handleCambioPinConfirmar : handleCambioPinCrear}
              disabled={guardando}
              hasError={Boolean(errorPin)}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>
            <View style={styles.headerBlock}>
              {onCancel ? (
                <Pressable
                  onPress={onCancel}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
                  <SymbolView
                    name={{ ios: 'chevron.left', android: 'close', web: 'close' }}
                    tintColor={palette.textMuted}
                    size={18}
                  />
                  <Text style={[styles.backButtonText, { color: palette.textMuted }]}>Volver</Text>
                </Pressable>
              ) : null}

              <Text style={[styles.heading, { color: palette.text }]}>
                {esEdicion ? 'Configuración del kiosco' : '¿Cuál es tu caso?'}
              </Text>
              <Text style={[styles.lead, { color: palette.textMuted }]}>
                Esta app es gratuita y está pensada únicamente para kioscos monotributistas y casos
                informales en Argentina. Elegí tu situación para continuar.
              </Text>
            </View>

            <View style={styles.sectionGroup} accessibilityRole="radiogroup">
              <Text style={[styles.sectionTitle, { color: palette.text }]}>
                Régimen impositivo del kiosco
              </Text>

              <View style={styles.optionsList}>
                {REGIMENES_FISCALES_ARGENTINA.map((item) => {
                  const seleccionado = regimenSeleccionado === item.id;
                  const borde = seleccionado
                    ? item.soportado
                      ? palette.accent
                      : palette.dangerBorder
                    : palette.border;
                  const fondo = seleccionado
                    ? item.soportado
                      ? palette.accentBg
                      : palette.dangerBg
                    : palette.surface;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setRegimenSeleccionado(item.id);
                        setErrorGuardado(null);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: seleccionado }}
                      style={({ pressed }) => [
                        styles.regimeRow,
                        {
                          backgroundColor: fondo,
                          borderColor: borde,
                          borderWidth: seleccionado ? 1.5 : 1,
                        },
                        pressed && styles.pressed,
                      ]}>
                      <View
                        style={[
                          styles.radioOuter,
                          {
                            borderColor: seleccionado
                              ? item.soportado
                                ? palette.accent
                                : palette.dangerTitle
                              : palette.border,
                          },
                        ]}>
                        {seleccionado ? (
                          <View
                            style={[
                              styles.radioInner,
                              {
                                backgroundColor: item.soportado
                                  ? palette.accent
                                  : palette.dangerTitle,
                              },
                            ]}
                          />
                        ) : null}
                      </View>

                      <View style={styles.regimeContent}>
                        <View style={styles.regimeTitleRow}>
                          <Text style={[styles.regimeTitle, { color: palette.text }]}>
                            {item.titulo}
                          </Text>
                          <View
                            style={[
                              styles.badge,
                              {
                                backgroundColor: item.soportado
                                  ? palette.accentBg
                                  : palette.dangerBg,
                                borderColor: item.soportado
                                  ? palette.accentBorder
                                  : palette.dangerBorder,
                              },
                            ]}>
                            <Text
                              style={[
                                styles.badgeText,
                                {
                                  color: item.soportado
                                    ? palette.accentText
                                    : palette.dangerTitle,
                                },
                              ]}>
                              {item.soportado ? 'Compatible' : 'No contemplado'}
                            </Text>
                          </View>
                        </View>

                        <Text style={[styles.regimeDescription, { color: palette.textMuted }]}>
                          {item.comoFunciona} {item.paraQuien}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {regimenEsNoSoportado ? (
              <View
                style={[
                  styles.alertBox,
                  {
                    backgroundColor: palette.dangerBg,
                    borderColor: palette.dangerBorder,
                  },
                ]}>
                <View style={styles.alertHeader}>
                  <SymbolView
                    name={{
                      ios: 'exclamationmark.octagon.fill',
                      android: 'block',
                      web: 'block',
                    }}
                    tintColor={palette.dangerTitle}
                    size={20}
                  />
                  <Text style={[styles.alertTitle, { color: palette.dangerTitle }]}>
                    Esta app no es para Responsables Inscriptos ni Sociedades
                  </Text>
                </View>
                <Text style={[styles.alertBody, { color: palette.dangerText }]}>
                  Kiosco está pensada exclusivamente para kioscos monotributistas y casos
                  informales. No liquida IVA, Ganancias ni obligaciones de sociedades (SRL, SAS,
                  SA), ni está conectada con ARCA. No nos hacemos responsables por su uso fuera de
                  ese alcance; para tu régimen te recomendamos utilizar un sistema contable acorde y
                  consultar con un contador.
                </Text>
              </View>
            ) : null}

            {regimenEsSoportado ? (
              <>
                <View style={styles.sectionGroup}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>
                    Datos del kiosco
                  </Text>

                  <View
                    style={[
                      styles.formPanel,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}>
                    <View style={styles.fieldGroup}>
                      <Text style={[styles.label, { color: palette.text }]}>
                        Nombre del kiosco
                      </Text>
                      <TextInput
                        value={nombreKiosco}
                        onChangeText={setNombreKiosco}
                        placeholder="Ej. Kiosco El Mate"
                        placeholderTextColor={palette.placeholder}
                        autoCapitalize="words"
                        returnKeyType="done"
                        style={[
                          styles.input,
                          {
                            backgroundColor: palette.bg,
                            borderColor: palette.border,
                            color: palette.text,
                          },
                        ]}
                      />
                    </View>

                    {esMonotributista ? (
                      <>
                        <View style={styles.fieldGroup}>
                          <Text style={[styles.label, { color: palette.text }]}>
                            Nombre y apellido del titular (opcional)
                          </Text>
                          <TextInput
                            value={nombreTitular}
                            onChangeText={setNombreTitular}
                            placeholder="Ej. Juan Pérez"
                            placeholderTextColor={palette.placeholder}
                            autoCapitalize="words"
                            returnKeyType="done"
                            style={[
                              styles.input,
                              {
                                backgroundColor: palette.bg,
                                borderColor: palette.border,
                                color: palette.text,
                              },
                            ]}
                          />
                        </View>

                        <View style={styles.fieldGroup}>
                          <Text style={[styles.label, { color: palette.text }]}>
                            CUIT / CUIL (opcional)
                          </Text>
                          <TextInput
                            value={cuitInput}
                            onChangeText={handleChangeCuit}
                            placeholder="20-12345678-9"
                            placeholderTextColor={palette.placeholder}
                            keyboardType="number-pad"
                            maxLength={13}
                            style={[
                              styles.input,
                              {
                                backgroundColor: palette.bg,
                                borderColor: errorCuit ? palette.dangerBorder : palette.border,
                                color: palette.text,
                              },
                            ]}
                          />
                          {errorCuit ? (
                            <Text style={[styles.fieldError, { color: palette.dangerTitle }]}>
                              {errorCuit}
                            </Text>
                          ) : (
                            <Text style={[styles.fieldHint, { color: palette.textMuted }]}>
                              Se guarda solo en tu teléfono. No se envía a ARCA.
                            </Text>
                          )}
                        </View>

                        <View style={styles.fieldGroup}>
                          <Text style={[styles.label, { color: palette.text }]}>
                            Categoría de Monotributo (para advertencias)
                          </Text>
                          <View style={styles.categoryGrid}>
                            {CATEGORIAS_MONOTRIBUTO.map((cat) => {
                              const activa = categoria === cat;
                              return (
                                <Pressable
                                  key={cat}
                                  onPress={() => setCategoria(activa ? null : cat)}
                                  accessibilityRole="radio"
                                  accessibilityState={{ selected: activa }}
                                  style={({ pressed }) => [
                                    styles.categoryChip,
                                    {
                                      backgroundColor: activa ? palette.accent : palette.bg,
                                      borderColor: activa ? palette.accent : palette.border,
                                    },
                                    pressed && styles.pressed,
                                  ]}>
                                  <Text
                                    style={[
                                      styles.categoryChipText,
                                      { color: activa ? palette.buttonText : palette.text },
                                    ]}>
                                    {cat}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>

                          {referenciaCategoria ? (
                            <View
                              style={[
                                styles.referenceBox,
                                {
                                  backgroundColor: palette.accentBg,
                                  borderColor: palette.accentBorder,
                                },
                              ]}>
                              <Text style={[styles.referenceTitle, { color: palette.accentText }]}>
                                Categoría {referenciaCategoria.categoria} · Tope anual orientativo:{' '}
                                {formatearPesosARS(referenciaCategoria.topeAnualOrientativoARS)}
                              </Text>
                              <Text style={[styles.referenceBody, { color: palette.textMuted }]}>
                                Promedio mensual aprox.:{' '}
                                {formatearPesosARS(
                                  referenciaCategoria.topeAnualOrientativoARS / 12
                                )}
                                . Precio unitario máx. orientativo por producto:{' '}
                                {formatearPesosARS(PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS)}.
                              </Text>
                            </View>
                          ) : (
                            <Text style={[styles.fieldHint, { color: palette.textMuted }]}>
                              Si todavía no la sabés, podés dejarlo sin elegir y cargarlo después.
                            </Text>
                          )}
                        </View>
                      </>
                    ) : (
                      <Text style={[styles.fieldHint, { color: palette.textMuted }]}>
                        En modo informal la app funciona 100% offline para tu control interno sin
                        pedir datos ante ARCA. La regularización tributaria queda bajo tu exclusiva
                        responsabilidad.
                      </Text>
                    )}
                  </View>
                </View>

                {esMonotributista ? (
                  <View
                    style={[
                      styles.alertBox,
                      {
                        backgroundColor: palette.warnBg,
                        borderColor: palette.warnBorder,
                      },
                    ]}>
                    <View style={styles.alertHeader}>
                      <SymbolView
                        name={{
                          ios: 'exclamationmark.triangle.fill',
                          android: 'warning',
                          web: 'warning',
                        }}
                        tintColor={palette.warnTitle}
                        size={19}
                      />
                      <Text style={[styles.alertTitle, { color: palette.warnTitle }]}>
                        Cuidados importantes del Monotributo
                      </Text>
                    </View>
                    <View style={styles.careList}>
                      {CUIDADOS_MONOTRIBUTO.map((item) => (
                        <Text
                          key={item}
                          style={[styles.alertBody, { color: palette.warnText }]}>
                          • {item}
                        </Text>
                      ))}
                    </View>
                    <Pressable
                      onPress={handleOpenArca}
                      accessibilityRole="link"
                      style={({ pressed }) => [styles.inlineLinkButton, pressed && styles.pressed]}>
                      <Text style={[styles.inlineLinkText, { color: palette.warnTitle }]}>
                        Ver tabla oficial de categorías en ARCA
                      </Text>
                    </Pressable>
                  </View>
                ) : null}

                <View style={styles.sectionGroup}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>
                    Aviso importante y confirmación obligatoria
                  </Text>

                  <View
                    style={[
                      styles.legalPanel,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}>
                    <View
                      style={[
                        styles.disclaimerSummary,
                        {
                          backgroundColor: palette.surfaceAlt,
                          borderColor: palette.border,
                        },
                      ]}>
                      <Text style={[styles.disclaimerText, { color: palette.text }]}>
                        Este sistema está pensado únicamente para{' '}
                        <Text style={styles.bold}>kioscos monotributistas y casos informales</Text>.
                        NO está pensado para{' '}
                        <Text style={styles.bold}>
                          Responsables Inscriptos ni Sociedades (SRL, SAS, SA)
                        </Text>
                        , ni está conectado con ARCA. No nos hacemos responsables por el uso fiscal,
                        contable o legal que se haga con la app: consultá siempre a un contador.
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => setLeyoAvisoRegimen((prev) => !prev)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: leyoAvisoRegimen }}
                      style={({ pressed }) => [styles.checkboxRow, pressed && styles.pressed]}>
                      <View
                        style={[
                          styles.checkboxBox,
                          {
                            backgroundColor: leyoAvisoRegimen ? palette.accent : palette.bg,
                            borderColor: leyoAvisoRegimen ? palette.accent : palette.border,
                          },
                        ]}>
                        {leyoAvisoRegimen ? (
                          <SymbolView
                            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                            tintColor={palette.buttonText}
                            size={14}
                          />
                        ) : null}
                      </View>
                      <Text style={[styles.checkboxLabel, { color: palette.text }]}>
                        Leí y entendí este aviso: sé que la app no es para Responsables Inscriptos
                        ni Sociedades y que sus creadores no se hacen responsables.
                      </Text>
                    </Pressable>

                    <View style={styles.termsCheckboxWrapper}>
                      <Pressable
                        onPress={() => setAceptoTerminos((prev) => !prev)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: aceptoTerminos }}
                        style={({ pressed }) => [styles.checkboxRow, pressed && styles.pressed]}>
                        <View
                          style={[
                            styles.checkboxBox,
                            {
                              backgroundColor: aceptoTerminos ? palette.accent : palette.bg,
                              borderColor: aceptoTerminos ? palette.accent : palette.border,
                            },
                          ]}>
                          {aceptoTerminos ? (
                            <SymbolView
                              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                              tintColor={palette.buttonText}
                              size={14}
                            />
                          ) : null}
                        </View>
                        <Text style={[styles.checkboxLabel, { color: palette.text }]}>
                          Leí y acepto los Términos y Condiciones de uso (v{TERMINOS_VERSION}).
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => setMostrarTerminos(true)}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.readTermsButton,
                          { borderColor: palette.border, backgroundColor: palette.bg },
                          pressed && styles.pressed,
                        ]}>
                        <SymbolView
                          name={{
                            ios: 'doc.text',
                            android: 'description',
                            web: 'description',
                          }}
                          tintColor={palette.accent}
                          size={16}
                        />
                        <Text style={[styles.readTermsText, { color: palette.accent }]}>
                          Leer Términos y Condiciones completos
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </>
            ) : null}

            {errorGuardado ? (
              <Text style={[styles.submitError, { color: palette.dangerTitle }]}>
                {errorGuardado}
              </Text>
            ) : null}

            <View style={styles.footerBlock}>
              <Pressable
                onPress={handleContinuarDesdeDatos}
                disabled={!puedeAvanzarDatos}
                accessibilityRole="button"
                accessibilityState={{ disabled: !puedeAvanzarDatos }}
                style={({ pressed }) => [
                  styles.submitButton,
                  {
                    backgroundColor: puedeAvanzarDatos ? palette.accent : palette.disabledBg,
                  },
                  pressed && puedeAvanzarDatos && styles.pressed,
                ]}>
                {guardando ? (
                  <ActivityIndicator color={palette.buttonText} />
                ) : (
                  <Text
                    style={[
                      styles.submitButtonText,
                      { color: puedeAvanzarDatos ? palette.buttonText : palette.disabledText },
                    ]}>
                    {esEdicion ? 'Guardar cambios' : 'Continuar y crear PIN'}
                  </Text>
                )}
              </Pressable>

              {motivoBloqueo ? (
                <Text style={[styles.helperFooterText, { color: palette.textMuted }]}>
                  {motivoBloqueo}
                </Text>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <TermsModal visible={mostrarTerminos} onClose={() => setMostrarTerminos(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  pinContainer: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
  },
  pinTopBar: {
    alignItems: 'flex-start',
  },
  pinBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  pinHeading: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  pinSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
  },
  pinFeedbackSlot: {
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 14,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  headerBlock: {
    gap: Spacing.two,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 4,
    marginBottom: 4,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  lead: {
    fontSize: 15,
    lineHeight: 22,
  },
  sectionGroup: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  optionsList: {
    gap: 10,
  },
  regimeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 12,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  regimeContent: {
    flex: 1,
    gap: 4,
  },
  regimeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  regimeTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  regimeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  alertBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    lineHeight: 20,
  },
  alertBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  careList: {
    gap: 6,
  },
  inlineLinkButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  inlineLinkText: {
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  formPanel: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  fieldHint: {
    fontSize: 13,
    lineHeight: 18,
  },
  fieldError: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  pinErrorText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  categoryChip: {
    minWidth: 44,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipText: {
    fontSize: 15,
    fontWeight: '700',
  },
  referenceBox: {
    marginTop: 6,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  referenceTitle: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  referenceBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  legalPanel: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 14,
  },
  disclaimerSummary: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  disclaimerText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  termsCheckboxWrapper: {
    gap: 10,
  },
  readTermsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  readTermsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitError: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerBlock: {
    gap: 8,
    marginTop: 4,
  },
  submitButton: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  helperFooterText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
  },
});
