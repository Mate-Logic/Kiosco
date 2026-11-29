import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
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

import { Spacing } from '@/constants/theme';
import { TERMINOS_VERSION } from '@/db';

import { TERMINOS_Y_CONDICIONES, URL_TABLA_ARCA_MONOTRIBUTO } from './regimenes';

interface TermsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function TermsModal({ visible, onClose }: TermsModalProps) {
  const isDark = useColorScheme() === 'dark';

  const palette = isDark
    ? {
        bg: '#0E1012',
        surface: '#171A1E',
        border: '#2B3036',
        text: '#F5F7F9',
        textMuted: '#A8B1BC',
        accent: '#2ECC71',
        buttonText: '#08180F',
      }
    : {
        bg: '#F8F9FA',
        surface: '#FFFFFF',
        border: '#DCE1E6',
        text: '#11161A',
        textMuted: '#4E5863',
        accent: '#146C43',
        buttonText: '#FFFFFF',
      };

  const handleOpenArca = () => {
    void WebBrowser.openBrowserAsync(URL_TABLA_ARCA_MONOTRIBUTO);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: palette.bg }]}>
        <View style={[styles.header, { borderBottomColor: palette.border }]}>
          <View style={styles.headerTextGroup}>
            <Text style={[styles.title, { color: palette.text }]}>Términos y Condiciones</Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Versión {TERMINOS_VERSION} · Aviso legal y exención de responsabilidad
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar Términos y Condiciones"
            hitSlop={10}
            style={({ pressed }) => [
              styles.closeButton,
              { backgroundColor: palette.surface, borderColor: palette.border },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{ ios: 'xmark', android: 'close', web: 'close' }}
              tintColor={palette.text}
              size={18}
            />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}>
          {TERMINOS_Y_CONDICIONES.map((seccion) => (
            <View
              key={seccion.titulo}
              style={[
                styles.section,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <Text style={[styles.sectionTitle, { color: palette.text }]}>{seccion.titulo}</Text>
              <Text style={[styles.sectionBody, { color: palette.textMuted }]}>
                {seccion.contenido}
              </Text>
            </View>
          ))}

          <Pressable
            onPress={handleOpenArca}
            accessibilityRole="link"
            style={({ pressed }) => [
              styles.arcaLink,
              { backgroundColor: palette.surface, borderColor: palette.border },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{ ios: 'info.circle', android: 'info', web: 'info' }}
              tintColor={palette.accent}
              size={18}
            />
            <Text style={[styles.arcaLinkText, { color: palette.accent }]}>
              Consultar tabla oficial de categorías en ARCA
            </Text>
          </Pressable>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: palette.border }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: palette.accent },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.primaryButtonText, { color: palette.buttonText }]}>
              Entendido, volver
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    gap: Spacing.three,
  },
  headerTextGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  section: {
    padding: Spacing.three,
    borderRadius: 12,
    borderWidth: 1,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
  },
  arcaLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 12,
    borderWidth: 1,
  },
  arcaLinkText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderTopWidth: 1,
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
