import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  actualizarProducto,
  archivarProducto,
  crearProducto,
  useDatabase,
  type Producto,
  type Rubro,
} from '@/db';
import {
  calcularMargenPorcentaje,
  centavosATextoEditable,
  parsearEnteroNoNegativo,
  parsearPesosACentavos,
} from '@/lib/dinero';

import { BarcodeScannerModal } from './barcode-scanner-modal';
import {
  BotonIcono,
  BotonPrincipal,
  Campo,
  Chip,
  EncabezadoModal,
  TextoError,
} from './ui';

interface ProductoFormModalProps {
  visible: boolean;
  /** `null` para crear un producto nuevo. */
  producto: Producto | null;
  codigoInicial?: string | null;
  rubros: Rubro[];
  onCerrar: () => void;
  onGuardado: () => void;
  onAjustarStock: (producto: Producto) => void;
  onDismiss?: () => void;
}

export function ProductoFormModal({ visible, onCerrar, onDismiss, ...props }: ProductoFormModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCerrar}
      onDismiss={onDismiss}>
      <FormularioProducto onCerrar={onCerrar} {...props} />
    </Modal>
  );
}

type FormularioProps = Omit<ProductoFormModalProps, 'visible' | 'onDismiss'>;

function FormularioProducto({
  producto,
  codigoInicial,
  rubros,
  onCerrar,
  onGuardado,
  onAjustarStock,
}: FormularioProps) {
  const db = useDatabase();
  const esNuevo = producto === null;

  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [codigo, setCodigo] = useState(producto?.codigoBarras ?? codigoInicial ?? '');
  const [rubroId, setRubroId] = useState<number | null>(producto?.rubroId ?? null);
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
  const [guardando, setGuardando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  const [escaneando, setEscaneando] = useState(false);

  const costo = costoTexto.trim() ? parsearPesosACentavos(costoTexto) : 0;
  const venta = parsearPesosACentavos(ventaTexto);
  const margen = costo !== null && venta !== null ? calcularMargenPorcentaje(costo, venta) : null;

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
      rubroId,
      precioCostoCentavos: costo,
      precioVentaCentavos: venta,
      stockMinimo,
    };

    setGuardando(true);
    try {
      if (esNuevo) {
        await crearProducto(db, { ...datos, stockInicial });
      } else {
        await actualizarProducto(db, producto.id, datos);
      }
      onGuardado();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
    } finally {
      setGuardando(false);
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
    setGuardando(true);
    try {
      await archivarProducto(db, producto.id);
      onGuardado();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom', 'left', 'right']}>
        <EncabezadoModal
          titulo={esNuevo ? 'Nuevo producto' : 'Editar producto'}
          subtitulo={esNuevo ? 'Los precios se cargan en pesos' : producto.nombre}
          onCerrar={onCerrar}
        />

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Scroll solo como respaldo con el teclado abierto o pantallas chicas. */}
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-3 p-4"
            keyboardShouldPersistTaps="handled">
            <Campo
              etiqueta="Nombre"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Alfajor triple chocolate"
              autoCapitalize="sentences"
              maxLength={80}
              returnKeyType="next"
            />

            <Campo
              etiqueta="Código de barras (opcional)"
              value={codigo}
              onChangeText={setCodigo}
              placeholder="Escaneá o tipeá el código"
              keyboardType="number-pad"
              maxLength={48}
              accesorio={
                <BotonIcono
                  icono={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
                  etiqueta="Escanear código de barras"
                  onPress={() => setEscaneando(true)}
                />
              }
            />

            <View className="gap-1">
              <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">Rubro</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="gap-2">
                <Chip texto="Sin rubro" activo={rubroId === null} onPress={() => setRubroId(null)} />
                {rubros.map((rubro) => (
                  <Chip
                    key={rubro.id}
                    texto={rubro.nombre}
                    activo={rubroId === rubro.id}
                    onPress={() => setRubroId(rubro.id)}
                  />
                ))}
              </ScrollView>
            </View>

            <View className="flex-row gap-2.5">
              <Campo
                className="flex-1"
                etiqueta="Precio de costo ($)"
                value={costoTexto}
                onChangeText={setCostoTexto}
                placeholder="Opcional"
                keyboardType="decimal-pad"
              />
              <Campo
                className="flex-1"
                etiqueta="Precio de venta ($)"
                value={ventaTexto}
                onChangeText={setVentaTexto}
                placeholder="Ej. 1500"
                keyboardType="decimal-pad"
              />
            </View>

            {margen !== null ? (
              <Text
                className={`text-xs font-semibold ${
                  margen < 0
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}>
                {margen < 0
                  ? `Ojo: el precio de venta está ${Math.abs(margen)} % por debajo del costo.`
                  : `Margen sobre el costo: ${margen} %`}
              </Text>
            ) : null}

            <View className="flex-row items-end gap-2.5">
              {esNuevo ? (
                <Campo
                  className="flex-1"
                  etiqueta="Stock inicial (u.)"
                  value={stockInicialTexto}
                  onChangeText={setStockInicialTexto}
                  placeholder="0"
                  keyboardType="number-pad"
                  maxLength={7}
                />
              ) : (
                <View className="flex-1 gap-1">
                  <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                    Stock actual
                  </Text>
                  <BotonPrincipal
                    variante="neutro"
                    texto={`${producto.stockActual} u. · Ajustar`}
                    onPress={() => onAjustarStock(producto)}
                    className="min-h-[42px] rounded-lg"
                  />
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

          <View className="flex-row gap-2.5 border-t border-slate-200 px-4 py-3 dark:border-zinc-800">
            {!esNuevo ? (
              <BotonPrincipal
                variante="peligro"
                texto={confirmarBaja ? '¿Confirmar?' : 'Eliminar'}
                onPress={() => void handleBaja()}
                deshabilitado={guardando}
                className="flex-1"
              />
            ) : null}
            <BotonPrincipal
              texto={guardando ? 'Guardando…' : esNuevo ? 'Agregar producto' : 'Guardar cambios'}
              onPress={() => void handleGuardar()}
              deshabilitado={guardando}
              className="flex-[2]"
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <BarcodeScannerModal
        visible={escaneando}
        onCerrar={() => setEscaneando(false)}
        onEscaneado={(leido) => {
          setCodigo(leido);
          setEscaneando(false);
        }}
      />
    </View>
  );
}
