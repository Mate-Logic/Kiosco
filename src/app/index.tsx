import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { formatearCuit, useKioskConfig } from '@/db';
import {
  CUIDADOS_MONOTRIBUTO,
  formatearPesosARS,
  OnboardingScreen,
  PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS,
  REFERENCIA_CATEGORIAS_MONOTRIBUTO,
  TermsModal,
  URL_TABLA_ARCA_MONOTRIBUTO,
} from '@/features/onboarding';

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const { config, lockApp } = useKioskConfig();
  const [editandoConfig, setEditandoConfig] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);

  const palette = useMemo(
    () =>
      isDark
        ? {
            bg: '#0C0F12',
            surface: '#151A1F',
            border: '#2B333D',
            text: '#F3F6F8',
            textMuted: '#A4B0BC',
            accent: '#2ECC71',
            accentBg: '#102A1D',
            accentBorder: '#236B42',
            accentText: '#7FE6A8',
            warnBg: '#2A1F0B',
            warnBorder: '#6B4C12',
            warnTitle: '#F7C86A',
            warnText: '#E8D5A8',
          }
        : {
            bg: '#F6F7F9',
            surface: '#FFFFFF',
            border: '#D5DCE2',
            text: '#11161A',
            textMuted: '#4C5661',
            accent: '#146C43',
            accentBg: '#EBF7F0',
            accentBorder: '#84C9A2',
            accentText: '#0E5232',
            warnBg: '#FEF7E6',
            warnBorder: '#E7C16B',
            warnTitle: '#7A4900',
            warnText: '#5C3B08',
          },
    [isDark]
  );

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

  const handleOpenArca = () => {
    void WebBrowser.openBrowserAsync(URL_TABLA_ARCA_MONOTRIBUTO);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={[styles.heading, { color: palette.text }]}>{config.nombreKiosco}</Text>
              <Text style={[styles.subtitle, { color: palette.textMuted }]}>
                {esMonotributista ? 'Régimen Monotributista' : 'Modo Informal (control interno)'}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                onPress={lockApp}
                accessibilityRole="button"
                accessibilityLabel="Bloquear aplicación con PIN"
                style={({ pressed }) => [
                  styles.iconActionButton,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                  tintColor={palette.text}
                  size={16}
                />
              </Pressable>
              <Pressable
                onPress={() => setEditandoConfig(true)}
                accessibilityRole="button"
                accessibilityLabel="Editar datos del kiosco"
                style={({ pressed }) => [
                  styles.editButton,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                  tintColor={palette.text}
                  size={16}
                />
                <Text style={[styles.editButtonText, { color: palette.text }]}>Editar</Text>
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.panel,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <View style={styles.panelHeader}>
              <SymbolView
                name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }}
                tintColor={palette.accent}
                size={20}
              />
              <Text style={[styles.panelTitle, { color: palette.text }]}>Perfil registrado</Text>
            </View>

            <View style={styles.infoList}>
              <View style={[styles.infoRow, { borderBottomColor: palette.border }]}>
                <Text style={[styles.infoLabel, { color: palette.textMuted }]}>Régimen</Text>
                <Text style={[styles.infoValue, { color: palette.text }]}>
                  {esMonotributista ? 'Monotributista' : 'Informal'}
                </Text>
              </View>

              {esMonotributista ? (
                <>
                  <View style={[styles.infoRow, { borderBottomColor: palette.border }]}>
                    <Text style={[styles.infoLabel, { color: palette.textMuted }]}>Titular</Text>
                    <Text style={[styles.infoValue, { color: palette.text }]}>
                      {config.monotributoTitular ?? 'Sin cargar'}
                    </Text>
                  </View>

                  <View style={[styles.infoRow, { borderBottomColor: palette.border }]}>
                    <Text style={[styles.infoLabel, { color: palette.textMuted }]}>Categoría</Text>
                    <Text style={[styles.infoValue, { color: palette.text }]}>
                      {config.monotributoCategoria
                        ? `Categoría ${config.monotributoCategoria}`
                        : 'Sin definir'}
                    </Text>
                  </View>

                  <View style={[styles.infoRow, { borderBottomColor: palette.border }]}>
                    <Text style={[styles.infoLabel, { color: palette.textMuted }]}>CUIT / CUIL</Text>
                    <Text style={[styles.infoValue, { color: palette.text }]}>
                      {config.monotributoCuit ? formatearCuit(config.monotributoCuit) : 'Sin cargar'}
                    </Text>
                  </View>
                </>
              ) : null}

              <View style={styles.infoRowLast}>
                <Text style={[styles.infoLabel, { color: palette.textMuted }]}>
                  Aviso y Términos
                </Text>
                <Text style={[styles.infoValue, { color: palette.accentText }]}>
                  Aceptados (v{config.terminosVersion} · {fechaAceptacion})
                </Text>
              </View>
            </View>

            {referencia ? (
              <View
                style={[
                  styles.referenceBox,
                  { backgroundColor: palette.accentBg, borderColor: palette.accentBorder },
                ]}>
                <Text style={[styles.referenceTitle, { color: palette.accentText }]}>
                  Referencia Categoría {referencia.categoria}: tope anual orientativo{' '}
                  {formatearPesosARS(referencia.topeAnualOrientativoARS)}
                </Text>
                <Text style={[styles.referenceBody, { color: palette.textMuted }]}>
                  Promedio mensual aprox.: {formatearPesosARS(referencia.topeAnualOrientativoARS / 12)}{' '}
                  · Precio unitario máx.: {formatearPesosARS(PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS)}
                </Text>
              </View>
            ) : null}
          </View>

          {esMonotributista ? (
            <View
              style={[
                styles.alertBox,
                { backgroundColor: palette.warnBg, borderColor: palette.warnBorder },
              ]}>
              <View style={styles.panelHeader}>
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
                  Recordatorios para tu Monotributo
                </Text>
              </View>
              <View style={styles.careList}>
                {CUIDADOS_MONOTRIBUTO.map((item) => (
                  <Text key={item} style={[styles.alertBody, { color: palette.warnText }]}>
                    • {item}
                  </Text>
                ))}
              </View>
              <Pressable
                onPress={handleOpenArca}
                accessibilityRole="link"
                style={({ pressed }) => [styles.inlineLink, pressed && styles.pressed]}>
                <Text style={[styles.inlineLinkText, { color: palette.warnTitle }]}>
                  Consultar categorías vigentes en ARCA
                </Text>
              </Pressable>
            </View>
          ) : null}

          <Pressable
            onPress={() => setMostrarTerminos(true)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondaryButton,
              { backgroundColor: palette.surface, borderColor: palette.border },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{ ios: 'doc.text', android: 'description', web: 'description' }}
              tintColor={palette.textMuted}
              size={18}
            />
            <Text style={[styles.secondaryButtonText, { color: palette.text }]}>
              Ver Términos y Condiciones aceptados
            </Text>
          </Pressable>
        </View>
      </ScrollView>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  panel: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 14,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  infoList: {
    gap: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  infoRowLast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  referenceBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  referenceTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  referenceBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  alertBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  careList: {
    gap: 6,
  },
  alertBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  inlineLink: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  inlineLinkText: {
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
