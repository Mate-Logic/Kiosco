import type { CategoriaMonotributo, RegimenFiscalArgentina } from '@/db';

export const URL_TABLA_ARCA_MONOTRIBUTO = 'https://www.afip.gob.ar/monotributo/categorias.asp';

export const PRECIO_UNITARIO_MAXIMO_ORIENTATIVO_ARS = 716_840.77;

export interface RegimenFiscalInfo {
  id: RegimenFiscalArgentina;
  titulo: string;
  comoFunciona: string;
  paraQuien: string;
  soportado: boolean;
}

export const REGIMENES_FISCALES_ARGENTINA: readonly RegimenFiscalInfo[] = [
  {
    id: 'monotributista',
    titulo: 'Monotributista',
    comoFunciona: 'Paga una cuota mensual unificada.',
    paraQuien: 'Kioscos pequeños y familiares.',
    soportado: true,
  },
  {
    id: 'informal',
    titulo: 'Informal',
    comoFunciona: 'No está registrado ante ARCA.',
    paraQuien: 'Negocios que operan de forma interna o sin registro formal.',
    soportado: true,
  },
  {
    id: 'responsable_inscripto',
    titulo: 'Responsable Inscripto',
    comoFunciona: 'Liquida IVA, Ganancias y otros impuestos según corresponda.',
    paraQuien: 'Kioscos de mayor facturación.',
    soportado: false,
  },
  {
    id: 'sociedad',
    titulo: 'Sociedad (SRL, SAS, SA)',
    comoFunciona: 'El negocio opera mediante una persona jurídica.',
    paraQuien: 'Negocios más grandes o con varios socios.',
    soportado: false,
  },
];

export interface ReferenciaCategoriaMonotributo {
  categoria: CategoriaMonotributo;
  topeAnualOrientativoARS: number;
}

/**
 * Escala orientativa de ingresos brutos anuales para Venta de Cosas Muebles (ARCA).
 * Los valores oficiales se actualizan periódicamente; la app no se conecta con ARCA
 * y recomienda verificar siempre en el sitio oficial o con un contador.
 */
export const REFERENCIA_CATEGORIAS_MONOTRIBUTO: Record<
  CategoriaMonotributo,
  ReferenciaCategoriaMonotributo
> = {
  A: { categoria: 'A', topeAnualOrientativoARS: 12_009_410.45 },
  B: { categoria: 'B', topeAnualOrientativoARS: 17_595_182.74 },
  C: { categoria: 'C', topeAnualOrientativoARS: 24_670_494.31 },
  D: { categoria: 'D', topeAnualOrientativoARS: 30_628_651.43 },
  E: { categoria: 'E', topeAnualOrientativoARS: 36_028_231.33 },
  F: { categoria: 'F', topeAnualOrientativoARS: 45_151_659.41 },
  G: { categoria: 'G', topeAnualOrientativoARS: 53_995_798.87 },
  H: { categoria: 'H', topeAnualOrientativoARS: 81_924_660.37 },
  I: { categoria: 'I', topeAnualOrientativoARS: 91_699_762.08 },
  J: { categoria: 'J', topeAnualOrientativoARS: 105_012_519.33 },
  K: { categoria: 'K', topeAnualOrientativoARS: 126_610_838.75 },
};

export const CUIDADOS_MONOTRIBUTO: readonly string[] = [
  'Esta aplicación es gratuita y no está conectada con ARCA: no emite comprobantes fiscales ni presenta declaraciones.',
  'Controlá el acumulado de los últimos 12 meses para anticiparte a la recategorización semestral (enero y julio) y evitar pasarte de categoría o quedar excluido a Responsable Inscripto.',
  'Ningún producto individual vendido puede superar el precio unitario máximo vigente de ARCA para venta de cosas muebles.',
  'Los topes mostrados son solo una referencia orientativa: consultá siempre la tabla vigente de ARCA y asesorate con un contador para mantener tu situación al día.',
];

export interface SeccionTerminos {
  titulo: string;
  contenido: string;
}

export const TERMINOS_Y_CONDICIONES: readonly SeccionTerminos[] = [
  {
    titulo: '1. Alcance exclusivo de la aplicación',
    contenido:
      'Kiosco es una herramienta gratuita de organización interna pensada únicamente para kioscos monotributistas y casos informales en Argentina. El sistema NO está diseñado ni pensado para Responsables Inscriptos ni para Sociedades (SRL, SAS, SA). No liquida IVA, Ganancias, Ingresos Brutos ni obligaciones societarias.',
  },
  {
    titulo: '2. Sin conexión con ARCA ni reemplazo contable',
    contenido:
      'La aplicación funciona de manera local en tu dispositivo y no tiene integración ni vínculo alguno con ARCA (ex AFIP). Los avisos sobre categorías, topes y cuidados del Monotributo son meramente orientativos para ayudarte a llevar orden y saber cuándo consultar a un contador.',
  },
  {
    titulo: '3. Exención total de responsabilidad',
    contenido:
      'Al utilizar esta aplicación declarás conocer sus limitaciones y aceptás que sus creadores y colaboradores no se hacen responsables por el uso indebido de la herramienta, errores de carga, recategorizaciones, exclusiones del Monotributo, multas, inspecciones, liquidaciones de impuestos ni ninguna obligación fiscal, legal o contable ante ARCA u otros organismos.',
  },
  {
    titulo: '4. Responsabilidad sobre tu situación fiscal y tus datos',
    contenido:
      'Cada titular es exclusivamente responsable por su inscripción, facturación y cumplimiento tributario, así como por el resguardo de la información almacenada localmente en el teléfono.',
  },
  {
    titulo: '5. Aceptación expresa',
    contenido:
      'Al marcar las casillas de confirmación y continuar, dejás constancia de que leíste este aviso completo, sabés que el sistema no contempla Responsables Inscriptos ni Sociedades, y aceptás estos Términos y Condiciones bajo tu propia responsabilidad.',
  },
];

export function formatearPesosARS(monto: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 2,
  }).format(monto);
}
