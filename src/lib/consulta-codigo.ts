/**
 * Busca un código de barras en catálogos gratuitos y sin clave para precargar un producto nuevo.
 * Es la única salida a internet de la app: solo viaja el código y, si falla, se carga a mano.
 */

import { normalizarTexto } from './texto';

export type ResultadoConsulta =
  | {
      estado: 'encontrado';
      fuente: string;
      nombre: string;
      /** Nombre de una de las categorías iniciales, o `null` si no se puede deducir. */
      categoria: string | null;
    }
  | { estado: 'no-encontrado' }
  /** Quedó alguna fuente sin contestar; `parcial` si otra sí contestó que no lo tiene. */
  | { estado: 'sin-respuesta'; parcial: boolean };

interface Ficha {
  nombre: string;
  marca: string;
  cantidad: string;
  /** Clasificación propia de la fuente; vacía si no tiene. */
  rubro: string;
}

interface Fuente {
  nombre: string;
  /** No admite consultas desde un navegador (CORS). */
  soloNativo?: boolean;
  url: (codigo: string) => string;
  leer: (cuerpo: unknown) => Ficha;
}

interface RespuestaOpenFoodFacts {
  product?: {
    product_name_es?: unknown;
    product_name?: unknown;
    brands?: unknown;
    quantity?: unknown;
    categories_tags?: unknown;
  };
}

interface RespuestaSepa {
  producto?: { nombre?: unknown; marca?: unknown; cantidad?: unknown; unidad?: unknown };
}

interface RespuestaUpcItemDb {
  items?: { title?: unknown; brand?: unknown; size?: unknown; category?: unknown }[];
}

const TIEMPO_MAXIMO_MS = 6000;
const LARGO_MAXIMO_NOMBRE = 80;
const MEDIDA = /\d\s?(ml|cc|cm3|l|lt|lts|g|gr|grs|grm|kg|oz)\b/i;
const UNIDADES_SEPA: Record<string, string> = {
  l: 'L',
  lt: 'L',
  ml: 'ml',
  cc: 'cc',
  cm3: 'cm3',
  g: 'g',
  gr: 'g',
  grm: 'g',
  kg: 'kg',
};

/** Se prueban en orden sobre la clasificación de la fuente o, si no tiene, sobre el nombre. */
const CATEGORIAS: readonly (readonly [string, RegExp])[] = [
  ['Cigarrillos', /cigarette|^cigarrillo/i],
  ['Golosinas', /confectioner|candies|candy|chocolates\b|chewing-gum|alfajor|^alf |^caramelo|^chicle|^chocolate|^turr[oó]n/i],
  ['Snacks', /salty-snacks|crisps|snack foods|^snack|^papas? frita|^palitos/i],
  ['Lácteos', /en:(dairies|milks|yogurts|cheeses)\b|dairy products|^leche|^yogur|^queso/i],
  ['Almacén', /yerba|^fideos|^arroz|^harina|^aceite|^az[uú]car/i],
  ['Bebidas', /en:(beverages|sodas|waters|beers|wines)(?![-\w])|> beverages|^gaseo|^agua|^cerveza|^jugo|^vino/i],
  ['Limpieza', /cleaning|laundry|detergent|^lavandina|^detergente/i],
];

const texto = (valor: unknown): string => (typeof valor === 'string' ? valor.trim() : '');

/** En orden de preferencia: la siguiente solo se consulta si la anterior no lo tiene. */
const FUENTES: readonly Fuente[] = [
  {
    // Datos abiertos (ODbL). `product_type=all` redirige a cosméticos, limpieza y mascotas.
    nombre: 'Open Food Facts',
    url: (codigo) =>
      `https://world.openfoodfacts.org/api/v2/product/${codigo}.json?product_type=all&fields=product_name_es,product_name,brands,quantity,categories_tags`,
    leer: (cuerpo) => {
      const producto = (cuerpo as RespuestaOpenFoodFacts | null)?.product;
      const etiquetas = producto?.categories_tags;
      return {
        nombre: texto(producto?.product_name_es) || texto(producto?.product_name),
        marca: texto(producto?.brands),
        cantidad: texto(producto?.quantity),
        rubro: Array.isArray(etiquetas) ? etiquetas.join(' ') : '',
      };
    },
  },
  {
    // Productos de supermercados argentinos: datos SEPA (CC BY) que un tercero publica como
    // archivos estáticos (github.com/hysmarcos/superprecios-claros).
    nombre: 'Precios Claros',
    url: (codigo) =>
      `https://hysmarcos.github.io/superprecios-claros/v1/sku/${codigo.padStart(13, '0')}/NACIONAL.json`,
    leer: (cuerpo) => {
      const producto = (cuerpo as RespuestaSepa | null)?.producto;
      const unidad = UNIDADES_SEPA[texto(producto?.unidad).toLowerCase()];
      return {
        nombre: texto(producto?.nombre),
        marca: texto(producto?.marca),
        cantidad:
          unidad && typeof producto?.cantidad === 'number'
            ? `${String(producto.cantidad).replace('.', ',')} ${unidad}`
            : '',
        rubro: '',
      };
    },
  },
  {
    // Plan gratuito: 100 consultas por día y 6 por minuto.
    nombre: 'UPCitemdb',
    soloNativo: true,
    url: (codigo) => `https://api.upcitemdb.com/prod/trial/lookup?upc=${codigo}`,
    leer: (cuerpo) => {
      const item = (cuerpo as RespuestaUpcItemDb | null)?.items?.[0];
      return {
        nombre: texto(item?.title),
        marca: texto(item?.brand),
        cantidad: texto(item?.size),
        rubro: texto(item?.category),
      };
    },
  },
];

/** Descarta lo que no es un código de fábrica: etiquetas propias, relleno o códigos mal tipeados. */
export function esCodigoConsultable(codigo: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(codigo) || /^0+$/.test(codigo)) {
    return false;
  }
  // Un EAN-13 que empieza con 2 es de uso interno del comercio (balanza, etiquetas propias).
  if (codigo.length === 13 && codigo.startsWith('2')) {
    return false;
  }
  // UPC-E calcula su dígito verificador sobre la forma expandida.
  if (codigo.length === 8 && codigo.startsWith('0')) {
    return true;
  }
  const suma = [...codigo]
    .reverse()
    .reduce((total, digito, i) => total + Number(digito) * (i % 2 ? 3 : 1), 0);
  return suma % 10 === 0;
}

const palabras = (valor: string): string[] => normalizarTexto(valor).split(/[^a-z0-9]+/).filter(Boolean);

const capitalizar = (valor: string): string => valor.charAt(0).toUpperCase() + valor.slice(1);

function estaEnMayusculas(valor: string): boolean {
  const letras = valor.replace(/[^a-z]/gi, '');
  return letras.replace(/[^A-Z]/g, '').length > letras.length * 0.7;
}

/** Arma "nombre + marca + medida" sin repetir lo que el nombre ya dice. */
function componerNombre({ nombre, marca, cantidad }: Ficha): string {
  const marcaPrincipal = marca.split(',')[0].trim();
  const palabrasMarca = palabras(marcaPrincipal);

  // Precios Claros agrega el envase al final ("PAQ-150-gr.").
  let resultado = nombre.replace(/\s*\bPAQ-[\d.,]+-\w+\.?$/i, '').replace(/\s+/g, ' ').trim();
  if (estaEnMayusculas(resultado)) {
    resultado = resultado
      .toLowerCase()
      .split(' ')
      .map((p) => (palabrasMarca.includes(palabras(p)[0]) ? capitalizar(p) : p))
      .join(' ');
  }

  const clave = palabrasMarca.find((p) => p.length >= 3);
  if (clave && !palabras(resultado).includes(clave)) {
    const marcaVisible = estaEnMayusculas(marcaPrincipal)
      ? marcaPrincipal.toLowerCase().split(' ').map(capitalizar).join(' ')
      : marcaPrincipal;
    resultado = `${resultado} ${marcaVisible}`;
  }

  // Open Food Facts suele sumar la equivalencia: "125 g (4.4 oz)".
  const medida = cantidad.replace(/\s*\(.*?\)/, '').trim();
  if (MEDIDA.test(medida) && !MEDIDA.test(resultado)) {
    resultado = `${resultado} ${medida}`;
  }

  resultado = capitalizar(resultado);
  if (resultado.length <= LARGO_MAXIMO_NOMBRE) {
    return resultado;
  }
  return resultado
    .slice(0, LARGO_MAXIMO_NOMBRE + 1)
    .replace(/\s+\S*$/, '')
    .slice(0, LARGO_MAXIMO_NOMBRE);
}

function sugerirCategoria({ rubro, nombre }: Ficha): string | null {
  const referencia = rubro || nombre;
  return CATEGORIAS.find(([, patron]) => patron.test(referencia))?.[0] ?? null;
}

/** La ficha; `null` si la fuente contestó que no lo tiene; `undefined` si no hubo respuesta útil. */
async function consultarFuente(
  fuente: Fuente,
  codigo: string,
  agente: string | undefined,
  cancelar: AbortSignal | undefined
): Promise<Ficha | null | undefined> {
  const control = new AbortController();
  const abortar = () => control.abort();
  const temporizador = setTimeout(abortar, TIEMPO_MAXIMO_MS);
  cancelar?.addEventListener('abort', abortar);
  try {
    const respuesta = await fetch(fuente.url(codigo), {
      headers: agente ? { 'User-Agent': agente } : undefined,
      signal: control.signal,
    });
    if (respuesta.status === 404) {
      return null;
    }
    if (!respuesta.ok) {
      return undefined;
    }
    const ficha = fuente.leer(await respuesta.json());
    return ficha.nombre ? ficha : null;
  } catch {
    return undefined;
  } finally {
    clearTimeout(temporizador);
    cancelar?.removeEventListener('abort', abortar);
  }
}

export async function consultarCodigo(
  codigo: string,
  { agente, signal, enNavegador = false }: { agente?: string; signal?: AbortSignal; enNavegador?: boolean } = {}
): Promise<ResultadoConsulta> {
  let contestoAlguna = false;
  let falloAlguna = false;
  for (const fuente of FUENTES) {
    if (enNavegador && fuente.soloNativo) {
      continue;
    }
    if (signal?.aborted) {
      break;
    }
    const ficha = await consultarFuente(fuente, codigo, agente, signal);
    if (ficha) {
      const nombre = componerNombre(ficha);
      if (nombre) {
        return {
          estado: 'encontrado',
          fuente: fuente.nombre,
          nombre,
          categoria: sugerirCategoria(ficha),
        };
      }
      contestoAlguna = true;
      continue;
    }
    if (ficha === null) {
      contestoAlguna = true;
    } else {
      falloAlguna = true;
    }
  }
  // Solo se puede afirmar que nadie lo tiene si contestaron todas.
  return contestoAlguna && !falloAlguna
    ? { estado: 'no-encontrado' }
    : { estado: 'sin-respuesta', parcial: contestoAlguna };
}
