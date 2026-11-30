import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, BotonIcono, Campo, EncabezadoModal, icono, TextoError } from '@/components/ui';
import { Paleta } from '@/constants/theme';
import { crearRubro, eliminarRubro, renombrarRubro, useDatabase, type Rubro } from '@/db';

interface RubrosModalProps {
  visible: boolean;
  rubros: Rubro[];
  onCerrar: () => void;
  onCambio: () => Promise<void>;
}

export function RubrosModal({ visible, rubros, onCerrar, onCambio }: RubrosModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCerrar}>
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
    <View className="flex-1 bg-superficie">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo="Rubros" subtitulo="Agrupan los productos para filtrarlos rápido" onCerrar={onCerrar} />
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="gap-2 px-4 pb-3">
            <Campo
              etiqueta="Nuevo rubro"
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
            data={rubros}
            keyExtractor={(r) => String(r.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text className="py-4 text-[15px] text-tinta-2">No hay rubros. Agregá el primero arriba.</Text>
            }
            renderItem={({ item, index }) => (
              <FilaRubro
                rubro={item}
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

interface FilaRubroProps {
  rubro: Rubro;
  primera: boolean;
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
  primera,
  editando,
  nombreEditado,
  confirmandoBorrado,
  onCambiarNombre,
  onEditar,
  onGuardar,
  onBorrar,
}: FilaRubroProps) {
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
          accessibilityLabel={`Nuevo nombre para ${rubro.nombre}`}
          selectionColor={Paleta.primario}
          cursorColor={Paleta.primario}
          className="mr-2 min-h-[48px] flex-1 rounded-xl border-2 border-primario bg-campo px-3.5 text-base text-tinta"
        />
      ) : (
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-medium text-tinta">{rubro.nombre}</Text>
          <Text className={`text-sm ${confirmandoBorrado ? 'font-medium text-peligro-tinta' : 'text-tinta-2'}`}>
            {confirmandoBorrado
              ? rubro.cantidadProductos > 0
                ? `Tocá de nuevo: ${rubro.cantidadProductos} producto(s) quedan sin rubro`
                : 'Tocá de nuevo para borrar'
              : rubro.cantidadProductos === 1
                ? '1 producto'
                : `${rubro.cantidadProductos} productos`}
          </Text>
        </View>
      )}

      <BotonIcono
        icono={editando ? icono('checkmark', 'check') : icono('pencil', 'edit')}
        etiqueta={editando ? 'Guardar nombre del rubro' : `Renombrar ${rubro.nombre}`}
        color={editando ? Paleta.primario : Paleta.tinta2}
        onPress={editando ? onGuardar : onEditar}
      />
      {!editando ? (
        <BotonIcono
          icono={icono('trash', 'delete')}
          etiqueta={`Borrar ${rubro.nombre}`}
          color={confirmandoBorrado ? Paleta.peligro : Paleta.tinta2}
          onPress={onBorrar}
        />
      ) : null}
    </View>
  );
}
