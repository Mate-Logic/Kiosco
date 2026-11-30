import { Text } from 'react-native';

import { NumerosTabulares } from '@/constants/theme';
import { formatearCentavos } from '@/lib/dinero';

const TAMANOS = {
  md: { numero: 'text-lg leading-6', simbolo: 'text-sm' },
  lg: { numero: 'text-2xl leading-8', simbolo: 'text-base' },
  xl: { numero: 'text-[40px] leading-[48px]', simbolo: 'text-xl' },
} as const;

interface MontoProps {
  centavos: number;
  tamano?: keyof typeof TAMANOS;
  className?: string;
}

/**
 * Precio "de góndola": cifra tabular en negrita con el signo $ atenuado,
 * para leer el monto de un vistazo con luz fuerte.
 */
export function Monto({ centavos, tamano = 'md', className }: MontoProps) {
  const texto = formatearCentavos(centavos);
  const partes = texto.match(/^(\D*?)\s*([\d.,]+)$/);
  const simbolo = partes ? partes[1].trim() : '';
  const numero = partes ? partes[2] : texto;
  const estilo = TAMANOS[tamano];

  return (
    <Text
      accessibilityLabel={texto}
      style={NumerosTabulares}
      className={`font-bold text-tinta ${estilo.numero} ${className ?? ''}`}>
      {simbolo ? <Text className={`font-medium text-tinta-3 ${estilo.simbolo}`}>{simbolo} </Text> : null}
      {numero}
    </Text>
  );
}
