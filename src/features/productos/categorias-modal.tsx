import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, BotonIcono, Campo, EncabezadoModal, icono, TextoError } from '@/components/ui';
import { Paleta } from '@/constants/theme';
import { crearCategoria, eliminarCategoria, renombrarCategoria, useDatabase, type Categoria } from '@/db';

interface CategoriasModalProps {
  visible: boolean;
  categorias: Categoria[];
  onCerrar: () => void;
  onCambio: () => Promise<void>;
}

export function CategoriasModal({ visible, categorias, onCerrar, onCambio }: CategoriasModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCerrar}>
      {visible ? <GestionCategorias categorias={categorias} onCerrar={onCerrar} onCambio={onCambio} /> : null}
    </Modal>
  );
}

function GestionCategorias({ categorias, onCerrar, onCambio }: Omit<CategoriasModalProps, 'visible'>) {
  const db = useDatabase();
  const [nuevo, setNuevo] = useState('');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ejecutar = async (accion: () => Promise<void>) => {
    setError(null);
    try {
      await accion();
      await onCambio();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la categoría.');
      return false;
    }
  };

  const handleAgregar = async () => {
    if (await ejecutar(() => crearCategoria(db, nuevo))) {
      setNuevo('');
    }
  };

  const handleRenombrar = async (id: number) => {
    if (await ejecutar(() => renombrarCategoria(db, id, nombreEditado))) {
      setEditandoId(null);
    }
  };

  const handleBorrar = async (id: number) => {
    if (confirmarBorrarId !== id) {
      setConfirmarBorrarId(id);
      return;
    }
    setConfirmarBorrarId(null);
    await ejecutar(() => eliminarCategoria(db, id));
  };

  return (
    <View className="flex-1 bg-superficie">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo="Categorías" subtitulo="Agrupan los productos para filtrarlos rápido" onCerrar={onCerrar} />
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="gap-2 px-4 pb-3">
            <Campo
              etiqueta="Nueva categoría"
              value={nuevo}
              onChangeText={setNuevo}
              placeholder="Ej. Helados"
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={() => void handleAgregar()}
              accesorio={<Boton texto="Agregar" variante="tonal" onPress={() => void handleAgregar()} />}
            />
            <TextoError mensaje={error} />
          </View>

          <FlatList
            className="flex-1"
            contentContainerClassName="px-4 pb-6"
            data={categorias}
            keyExtractor={(r) => String(r.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text className="py-4 text-[15px] text-tinta-2">No hay categorías. Agregá la primera arriba.</Text>
            }
            renderItem={({ item, index }) => (
              <FilaCategoria
                categoria={item}
                primera={index === 0}
                editando={editandoId === item.id}
                nombreEditado={nombreEditado}
                confirmandoBorrado={confirmarBorrarId === item.id}
                onCambiarNombre={setNombreEditado}
                onEditar={() => {
                  setEditandoId(item.id);
                  setNombreEditado(item.nombre);
                  setConfirmarBorrarId(null);
                }}
                onGuardar={() => void handleRenombrar(item.id)}
                onBorrar={() => void handleBorrar(item.id)}
              />
            )}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

interface FilaCategoriaProps {
  categoria: Categoria;
  primera: boolean;
  editando: boolean;
  nombreEditado: string;
  confirmandoBorrado: boolean;
  onCambiarNombre: (valor: string) => void;
  onEditar: () => void;
  onGuardar: () => void;
  onBorrar: () => void;
}

function FilaCategoria({
  categoria,
  primera,
  editando,
  nombreEditado,
  confirmandoBorrado,
  onCambiarNombre,
  onEditar,
  onGuardar,
  onBorrar,
}: FilaCategoriaProps) {
  return (
    <View className={`min-h-[64px] flex-row items-center gap-1 py-2 ${primera ? '' : 'border-t border-linea'}`}>
      {editando ? (
        <TextInput
          value={nombreEditado}
          onChangeText={onCambiarNombre}
          autoFocus
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={onGuardar}
          accessibilityLabel={`Nuevo nombre para ${categoria.nombre}`}
          selectionColor={Paleta.primario}
          cursorColor={Paleta.primario}
          className="mr-2 min-h-[48px] flex-1 rounded-xl border-2 border-primario bg-campo px-3.5 text-base text-tinta"
        />
      ) : (
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-medium text-tinta">{categoria.nombre}</Text>
          <Text className={`text-sm ${confirmandoBorrado ? 'font-medium text-peligro-tinta' : 'text-tinta-2'}`}>
            {confirmandoBorrado
              ? categoria.cantidadProductos > 0
                ? `Tocá de nuevo: ${categoria.cantidadProductos} producto(s) quedan sin categoría`
                : 'Tocá de nuevo para borrar'
              : categoria.cantidadProductos === 1
                ? '1 producto'
                : `${categoria.cantidadProductos} productos`}
          </Text>
        </View>
      )}

      <BotonIcono
        icono={editando ? icono('checkmark', 'check') : icono('pencil', 'edit')}
        etiqueta={editando ? 'Guardar nombre de la categoría' : `Renombrar ${categoria.nombre}`}
        color={editando ? Paleta.primario : Paleta.tinta2}
        onPress={editando ? onGuardar : onEditar}
      />
      {!editando ? (
        <BotonIcono
          icono={icono('trash', 'delete')}
          etiqueta={`Borrar ${categoria.nombre}`}
          color={confirmandoBorrado ? Paleta.peligro : Paleta.tinta2}
          onPress={onBorrar}
        />
      ) : null}
    </View>
  );
}
