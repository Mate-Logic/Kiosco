import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { crearRubro, eliminarRubro, renombrarRubro, useDatabase, type Rubro } from '@/db';

import { BotonIcono, Campo, EncabezadoModal, TextoError, usePaleta } from './ui';

interface RubrosModalProps {
  visible: boolean;
  rubros: Rubro[];
  onCerrar: () => void;
  onCambio: () => Promise<void>;
}

export function RubrosModal({ visible, rubros, onCerrar, onCambio }: RubrosModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCerrar}>
      <GestionRubros rubros={rubros} onCerrar={onCerrar} onCambio={onCambio} />
    </Modal>
  );
}

function GestionRubros({ rubros, onCerrar, onCambio }: Omit<RubrosModalProps, 'visible'>) {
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
      setError(err instanceof Error ? err.message : 'No se pudo guardar el rubro.');
      return false;
    }
  };

  const handleAgregar = async () => {
    if (await ejecutar(() => crearRubro(db, nuevo))) {
      setNuevo('');
    }
  };

  const handleRenombrar = async (id: number) => {
    if (await ejecutar(() => renombrarRubro(db, id, nombreEditado))) {
      setEditandoId(null);
    }
  };

  const handleBorrar = async (id: number) => {
    if (confirmarBorrarId !== id) {
      setConfirmarBorrarId(id);
      return;
    }
    setConfirmarBorrarId(null);
    await ejecutar(() => eliminarRubro(db, id));
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal
          titulo="Rubros"
          subtitulo="Agrupan los productos para filtrarlos rápido"
          onCerrar={onCerrar}
        />
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="gap-2 p-4">
            <Campo
              etiqueta="Nuevo rubro"
              value={nuevo}
              onChangeText={setNuevo}
              placeholder="Ej. Helados"
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={() => void handleAgregar()}
              accesorio={
                <BotonIcono
                  icono={{ ios: 'plus', android: 'add', web: 'add' }}
                  etiqueta="Agregar rubro"
                  texto="Agregar"
                  variante="acento"
                  onPress={() => void handleAgregar()}
                />
              }
            />
            <TextoError mensaje={error} />
          </View>

          <FlatList
            className="flex-1"
            contentContainerClassName="gap-1.5 px-4 pb-6"
            data={rubros}
            keyExtractor={(r) => String(r.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text className="py-4 text-center text-sm text-slate-500 dark:text-zinc-400">
                No hay rubros. Agregá el primero arriba.
              </Text>
            }
            renderItem={({ item }) => (
              <FilaRubro
                rubro={item}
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

interface FilaRubroProps {
  rubro: Rubro;
  editando: boolean;
  nombreEditado: string;
  confirmandoBorrado: boolean;
  onCambiarNombre: (valor: string) => void;
  onEditar: () => void;
  onGuardar: () => void;
  onBorrar: () => void;
}

function FilaRubro({
  rubro,
  editando,
  nombreEditado,
  confirmandoBorrado,
  onCambiarNombre,
  onEditar,
  onGuardar,
  onBorrar,
}: FilaRubroProps) {
  const paleta = usePaleta();
  return (
    <View className="min-h-[52px] flex-row items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
      {editando ? (
        <TextInput
          value={nombreEditado}
          onChangeText={onCambiarNombre}
          autoFocus
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={onGuardar}
          placeholderTextColor={paleta.placeholder}
          className="min-h-[38px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
      ) : (
        <View className="flex-1 gap-0.5">
          <Text className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{rubro.nombre}</Text>
          <Text className="text-xs text-slate-500 dark:text-zinc-400">
            {confirmandoBorrado
              ? rubro.cantidadProductos > 0
                ? `Tocá de nuevo: ${rubro.cantidadProductos} producto(s) quedan sin rubro`
                : 'Tocá de nuevo para borrar'
              : `${rubro.cantidadProductos} producto(s)`}
          </Text>
        </View>
      )}

      <Pressable
        onPress={editando ? onGuardar : onEditar}
        accessibilityRole="button"
        accessibilityLabel={editando ? 'Guardar nombre del rubro' : `Renombrar ${rubro.nombre}`}
        hitSlop={6}
        className="h-9 w-9 items-center justify-center rounded-lg active:opacity-75">
        <SymbolView
          name={
            editando
              ? { ios: 'checkmark', android: 'check', web: 'check' }
              : { ios: 'pencil', android: 'edit', web: 'edit' }
          }
          tintColor={editando ? paleta.acento : paleta.apagado}
          size={17}
        />
      </Pressable>
      {!editando ? (
        <Pressable
          onPress={onBorrar}
          accessibilityRole="button"
          accessibilityLabel={`Borrar ${rubro.nombre}`}
          hitSlop={6}
          className={`h-9 w-9 items-center justify-center rounded-lg active:opacity-75 ${
            confirmandoBorrado ? 'bg-red-100 dark:bg-red-950' : ''
          }`}>
          <SymbolView
            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
            tintColor={confirmandoBorrado ? paleta.peligro : paleta.apagado}
            size={17}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
