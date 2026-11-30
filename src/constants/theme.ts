import '@/global.css';

import { Platform } from 'react-native';

/**
 * Paleta única de Kiosco (solo tema claro). Mantener sincronizada con el bloque
 * `@theme` de src/global.css: las clases de Tailwind usan esos tokens y este objeto
 * cubre lo que NativeWind no alcanza (tintColor de íconos, barra de pestañas, etc.).
 */
export const Paleta = {
  fondo: '#F4F5F9',
  superficie: '#FFFFFF',
  campo: '#EEF0F5',
  linea: '#E3E6EE',
  /** Bordes de controles (radios, casillas, chips): ≥3:1 sobre fondo y superficie. */
  contorno: '#7E8799',
  /** Superficie inversa de Material para snackbars. */
  inversa: '#1E2233',
  tinta: '#0F172A',
  tinta2: '#475569',
  tinta3: '#5F6B7E',
  primario: '#4F46E5',
  primarioPresionado: '#4338CA',
  primarioSuave: '#EEF0FF',
  primarioTinta: '#3730A3',
  sobrePrimario: '#FFFFFF',
  alertaSuave: '#FFF4DB',
  alertaTinta: '#92400E',
  peligro: '#DC2626',
  peligroSuave: '#FEECEC',
  peligroTinta: '#B91C1C',
  exitoTinta: '#047857',
} as const;

/** Sombras suaves y difusas (Soft UI): nunca desplazamientos duros ni halos de color. */
export const Sombra = {
  suave: {
    boxShadow: '0px 1px 2px rgba(15, 23, 42, 0.05), 0px 4px 14px rgba(15, 23, 42, 0.05)',
  },
  flotante: {
    boxShadow: '0px 2px 6px rgba(15, 23, 42, 0.10), 0px 10px 24px rgba(79, 70, 229, 0.20)',
  },
} as const;

/** Cifras alineadas (precios, stock, PIN). NativeWind no traduce font-variant-numeric. */
export const NumerosTabulares = { fontVariant: ['tabular-nums' as const] };

/** Espacio que ocupa la barra de navegación inferior por encima del contenido. */
export const BottomTabInset = Platform.select({ ios: 50, android: 80, default: 72 }) ?? 0;
export const MaxContentWidth = 800;
