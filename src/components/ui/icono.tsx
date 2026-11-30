import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { Paleta } from '@/constants/theme';

export type NombreIcono = SymbolViewProps['name'];

interface IconoProps {
  nombre: NombreIcono;
  color?: string;
  tamano?: number;
}

/** Íconos de sistema (SF Symbols / Material Symbols) con el color de tinta por defecto. */
export function Icono({ nombre, color = Paleta.tinta, tamano = 22 }: IconoProps) {
  return <SymbolView name={nombre} tintColor={color} size={tamano} />;
}

/** Atajo para declarar un ícono con el mismo nombre Material en Android y web. */
export function icono(ios: string, material: string): NombreIcono {
  return { ios, android: material, web: material } as NombreIcono;
}
