import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, BotonIcono, Campo, Chip, EncabezadoModal, icono, TextoError } from '@/components/ui';
import { NumerosTabulares } from '@/constants/theme';
import {
  actualizarProducto,
  archivarProducto,
  crearProducto,
  normalizarCodigoBarras,
  useDatabase,
  type Producto,
  type Categoria,
} from '@/db';
import {
  calcularMargenPorcentaje,
  centavosATextoEditable,
  parsearEnteroNoNegativo,
  parsearPesosACentavos,
} from '@/lib/dinero';

import { VistaEscaner } from './barcode-scanner-modal';
import { useConsultaCodigo, type EstadoConsulta } from './use-consulta-codigo';

interface ProductoFormModalProps {
  visible: boolean;
  /** `null` para crear un producto nuevo. */
  producto: Producto | null;
  codigoInicial?: string | null;
  categorias: Categoria[];
  onCerrar: () => void;
  onGuardado: (resultado: 'creado' | 'actualizado' | 'eliminado', productoGuardado?: Producto) => void;
  onAjustarStock: (producto: Producto) => void;
  onDismiss?: () => void;
}

export function ProductoFormModal({ visible, onCerrar, onDismiss, ...props }: ProductoFormModalProps) {
  const cerrarEscanerRef = useRef<(() => void) | null>(null);

  const handleRequestClose = () => {
    if (cerrarEscanerRef.current) {
      cerrarEscanerRef.current();
      return;
    }
    onCerrar();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleRequestClose}
      onDismiss={onDismiss}>
      {visible ? (
        <FormularioProducto
          onCerrar={onCerrar}
          onRegistrarCierreEscaner={(fn) => {
            cerrarEscanerRef.current = fn;
          }}
          {...props}
        />
      ) : null}
    </Modal>
  );
}

interface FormularioProps extends Omit<ProductoFormModalProps, 'visible' | 'onDismiss'> {
  onRegistrarCierreEscaner: (fn: (() => void) | null) => void;
}

function FormularioProducto({
  producto,
  codigoInicial,
  categorias,
  onCerrar,
  onGuardado,
  onAjustarStock,
  onRegistrarCierreEscaner,
}: FormularioProps) {
  const db = useDatabase();
  const esNuevo = producto === null;

  /** `null` mientras nadie escribió: vale el nombre que traiga la búsqueda por código. */
  const [nombreEditado, setNombreEditado] = useState<string | null>(producto?.nombre ?? null);
  const [codigo, setCodigo] = useState(producto?.codigoBarras ?? codigoInicial ?? '');
  /** `undefined` mientras nadie eligió: vale la categoría sugerida por la búsqueda. */
  const [categoriaElegida, setCategoriaElegida] = useState<number | null | undefined>(
    producto ? producto.categoriaId : undefined
  );
  const [costoTexto, setCostoTexto] = useState(
    producto && producto.precioCostoCentavos > 0
      ? centavosATextoEditable(producto.precioCostoCentavos)
      : ''
  );
  const [ventaTexto, setVentaTexto] = useState(
    producto ? centavosATextoEditable(producto.precioVentaCentavos) : ''
  );
  const [stockInicialTexto, setStockInicialTexto] = useState('');
  const [stockMinimoTexto, setStockMinimoTexto] = useState(
    producto && producto.stockMinimo > 0 ? String(producto.stockMinimo) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [accion, setAccion] = useState<'guardar' | 'eliminar' | null>(null);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  const [escaneando, setEscaneando] = useState(false);

  const codigoNormalizado = normalizarCodigoBarras(codigo);
  const { consulta, buscarYa } = useConsultaCodigo(
    esNuevo ? codigoNormalizado : null,
    normalizarCodigoBarras(codigoInicial)
  );
  /** El nombre puede llegar solo: todavía no hay que pedir la carga a mano. */
  const esperandoNombre = consulta?.estado === 'buscando' && nombreEditado === null;
  const sugerido = consulta?.estado === 'encontrado' ? consulta : null;
  const categoriaSugerida = categorias.find((c) => c.nombre === sugerido?.categoria)?.id;
  const nombre = nombreEditado ?? sugerido?.nombre ?? '';
  const categoriaId = categoriaElegida !== undefined ? categoriaElegida : (categoriaSugerida ?? null);
  // La fila de categorías se desplaza: la sugerida se nombra porque puede quedar fuera de vista.
  const categoriaCompletada =
    categoriaElegida === undefined && categoriaSugerida !== undefined ? (sugerido?.categoria ?? null) : null;

  const costo = costoTexto.trim() ? parsearPesosACentavos(costoTexto) : 0;
  const venta = parsearPesosACentavos(ventaTexto);
  const margen = costo !== null && venta !== null ? calcularMargenPorcentaje(costo, venta) : null;

  const cambiarCodigo = (nuevo: string) => {
    // Si el nombre quedó vacío, vuelve a valer el que traiga la búsqueda.
    if (!nombreEditado?.trim()) {
      setNombreEditado(null);
    }
    setCodigo(nuevo);
  };

  const handleGuardar = async () => {
    setError(null);
    if (!nombre.trim()) {
      setError('Ingresá el nombre del producto.');
      return;
    }
    if (venta === null || venta <= 0) {
      setError('Ingresá un precio de venta válido (ej. 1500 o 1.500,50).');
      return;
    }
    if (costo === null) {
      setError('El precio de costo no es válido. Dejalo vacío si no lo sabés.');
      return;
    }
    const stockMinimo = parsearEnteroNoNegativo(stockMinimoTexto);
    const stockInicial = parsearEnteroNoNegativo(stockInicialTexto);
    if (stockMinimo === null || stockInicial === null) {
      setError('El stock tiene que ser un número entero (unidades).');
      return;
    }

    const datos = {
      nombre,
      codigoBarras: codigo,
      categoriaId,
      precioCostoCentavos: costo,
      precioVentaCentavos: venta,
      stockMinimo,
    };

    setAccion('guardar');
    try {
      if (esNuevo) {
        const creado = await crearProducto(db, { ...datos, stockInicial });
        setAccion(null);
        onGuardado('creado', creado);
      } else {
        const actualizado = await actualizarProducto(db, producto.id, datos);
        setAccion(null);
        onGuardado('actualizado', actualizado);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
      setAccion(null);
    }
  };

  const handleBaja = async () => {
    if (!producto) {
      return;
    }
    if (!confirmarBaja) {
      setConfirmarBaja(true);
      return;
    }
    setAccion('eliminar');
    try {
      await archivarProducto(db, producto.id);
      setAccion(null);
      onGuardado('eliminado');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
      setAccion(null);
    }
  };

  // Se renderiza dentro del mismo Modal para evitar anidar un segundo Modal con CameraView.
  if (escaneando) {
    return (
      <VistaEscaner
        titulo="Escanear código de barras"
        onRegistrarCierre={onRegistrarCierreEscaner}
        onCerrar={() => setEscaneando(false)}
        onEscaneado={(leido) => {
          cambiarCodigo(leido);
          buscarYa(normalizarCodigoBarras(leido));
          setEscaneando(false);
        }}
      />
    );
  }

  return (
    <View className="flex-1 bg-superficie">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo={esNuevo ? 'Nuevo producto' : 'Editar producto'} onCerrar={onCerrar} />

        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Scroll solo como respaldo con el teclado abierto o pantallas chicas. */}
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-4 px-4 pb-4 pt-1"
            keyboardShouldPersistTaps="handled">
            <Campo
              etiqueta="Nombre"
              value={nombre}
              onChangeText={setNombreEditado}
              cargando={esperandoNombre}
              placeholder="Ej. Alfajor triple chocolate"
              autoCapitalize="sentences"
              maxLength={80}
              returnKeyType="next"
            />

            <Campo
              etiqueta="Código de barras (opcional)"
              value={codigo}
              onChangeText={cambiarCodigo}
              placeholder="Escaneá o tipeá el código"
              keyboardType="number-pad"
              maxLength={48}
              ayuda={mensajeDeConsulta(consulta, nombreEditado === null, categoriaCompletada)}
              accesorio={
                <BotonIcono
                  icono={icono('barcode.viewfinder', 'barcode_scanner')}
                  etiqueta="Escanear código de barras"
                  variante="tonal"
                  onPress={() => setEscaneando(true)}
                />
              }
            />

            {consulta?.estado === 'sin-respuesta' ? (
              <Boton
                texto="Buscar de nuevo"
                variante="tonal"
                icono={icono('arrow.clockwise', 'refresh')}
                onPress={() => buscarYa(codigoNormalizado)}
              />
            ) : null}

            <View className="gap-1.5">
              <Text className="text-sm font-medium text-tinta-2">Categoría</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                className="-mx-4"
                contentContainerClassName="gap-2 px-4 py-1">
                <Chip texto="Sin categoría" activo={categoriaId === null} onPress={() => setCategoriaElegida(null)} />
                {categorias.map((categoria) => (
                  <Chip
                    key={categoria.id}
                    texto={categoria.nombre}
                    activo={categoriaId === categoria.id}
                    onPress={() => setCategoriaElegida(categoria.id)}
                  />
                ))}
              </ScrollView>
            </View>

            <View className="gap-1.5">
              <View className="flex-row gap-3">
                <Campo
                  className="flex-1"
                  etiqueta="Costo"
                  prefijo="$"
                  value={costoTexto}
                  onChangeText={setCostoTexto}
                  placeholder="Opcional"
                  keyboardType="decimal-pad"
                />
                <Campo
                  className="flex-1"
                  etiqueta="Precio de venta"
                  prefijo="$"
                  value={ventaTexto}
                  onChangeText={setVentaTexto}
                  placeholder="1500"
                  keyboardType="decimal-pad"
                />
              </View>
              {margen !== null ? (
                <Text
                  className={`text-sm font-medium ${margen < 0 ? 'text-peligro-tinta' : 'text-tinta-2'}`}>
                  {margen < 0
                    ? `El precio de venta está ${Math.abs(margen)} % por debajo del costo.`
                    : `Margen sobre el costo: ${margen} %`}
                </Text>
              ) : null}
            </View>

            <View className="flex-row items-start gap-3">
              {esNuevo ? (
                <Campo
                  className="flex-1"
                  etiqueta="Stock inicial"
                  value={stockInicialTexto}
                  onChangeText={setStockInicialTexto}
                  placeholder="0"
                  keyboardType="number-pad"
                  maxLength={7}
                />
              ) : (
                <View className="flex-1 gap-1.5">
                  <Text className="text-sm font-medium text-tinta-2">Stock actual</Text>
                  <Pressable
                    onPress={() => onAjustarStock(producto)}
                    accessibilityRole="button"
                    accessibilityLabel={`Stock actual ${producto.stockActual} unidades. Ajustar`}
                    className="min-h-[52px] flex-row items-center justify-between rounded-xl bg-campo px-4 active:bg-campo-presionado">
                    <Text style={NumerosTabulares} className="text-base font-semibold text-tinta">
                      {producto.stockActual} u.
                    </Text>
                    <Text className="text-base font-semibold text-primario">Ajustar</Text>
                  </Pressable>
                </View>
              )}
              <Campo
                className="flex-1"
                etiqueta="Avisar con stock ≤"
                value={stockMinimoTexto}
                onChangeText={setStockMinimoTexto}
                placeholder="0"
                keyboardType="number-pad"
                maxLength={7}
              />
            </View>

            <TextoError mensaje={error} />
          </ScrollView>

          <View className="flex-row gap-3 px-4 pb-3 pt-2">
            {!esNuevo ? (
              <Boton
                variante="peligro"
                texto={confirmarBaja ? '¿Eliminar?' : 'Eliminar'}
                onPress={() => void handleBaja()}
                deshabilitado={accion === 'guardar'}
                cargando={accion === 'eliminar'}
              />
            ) : null}
            <Boton
              texto={esNuevo ? 'Agregar producto' : 'Guardar cambios'}
              onPress={() => void handleGuardar()}
              deshabilitado={accion === 'eliminar'}
              cargando={accion === 'guardar' || esperandoNombre}
              className="flex-1"
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function mensajeDeConsulta(
  consulta: EstadoConsulta,
  nombreCompletado: boolean,
  categoria: string | null
): string | null {
  switch (consulta?.estado) {
    case 'buscando':
      return nombreCompletado ? 'Buscando el producto… o escribí el nombre.' : 'Buscando el producto…';
    case 'encontrado': {
      // Si ya se escribió el nombre y la categoría, no se tocó nada: no hay qué avisar.
      if (!nombreCompletado && !categoria) {
        return null;
      }
      const detalle = categoria ? ` · ${categoria}` : '';
      return `Datos de ${consulta.fuente}${detalle}. Revisalos.`;
    }
    case 'no-encontrado':
      return 'Ningún catálogo tiene este código: cargalo a mano.';
    case 'sin-respuesta':
      return consulta.parcial
        ? 'Algunos catálogos no respondieron: todavía no sabemos si existe.'
        : 'No se pudo buscar. Revisá internet o cargalo a mano.';
    default:
      return null;
  }
}
