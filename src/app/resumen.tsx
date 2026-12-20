import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilaDato, Superficie } from '@/components/ui';
import { formatearPesosARS } from '@/features/onboarding';
import { resumenVentas, useDatabase, type PeriodoResumen, type ResumenVentas } from '@/db';

const PERIODOS: { id: PeriodoResumen; titulo: string; detalle: string }[] = [
  { id: 'dia', titulo: 'Hoy', detalle: 'Día' },
  { id: 'mes', titulo: 'Este mes', detalle: 'Mes' },
  { id: 'anio', titulo: 'Este año', detalle: 'Año' },
];
const VACIO: ResumenVentas = { cantidad: 0, totalCentavos: 0, efectivo: 0, debito: 0, credito: 0, transferencia: 0 };

export default function ResumenScreen() {
  const db = useDatabase();
  const [periodo, setPeriodo] = useState<PeriodoResumen>('dia');
  const [resumen, setResumen] = useState(VACIO);
  useFocusEffect(useCallback(() => {
    let activo = true;
    void resumenVentas(db, periodo).then((dato) => { if (activo) setResumen(dato); });
    return () => { activo = false; };
  }, [db, periodo]));
  const seleccionado = PERIODOS.find((p) => p.id === periodo)!;
  return (
    <View className="flex-1 bg-fondo">
      <SafeAreaView className="flex-1 px-4 pt-2" edges={['top', 'left', 'right']}>
        <Text className="text-[28px] font-bold leading-[34px] text-tinta">Resumen</Text>
        <Text className="text-[15px] text-tinta-2">Elegí el período que querés consultar</Text>
        <View className="mt-5 flex-row gap-2">
          {PERIODOS.map((opcion) => {
            const activo = opcion.id === periodo;
            return (
              <Pressable key={opcion.id} onPress={() => setPeriodo(opcion.id)} accessibilityRole="button" accessibilityState={{ selected: activo }}
                className={`min-h-[76px] flex-1 justify-center rounded-2xl px-3 ${activo ? 'bg-primario-suave' : 'bg-superficie'}`}>
                <Text numberOfLines={1} className={`text-center text-[13px] font-semibold ${activo ? 'text-primario-tinta' : 'text-tinta-2'}`}>{opcion.titulo}</Text>
                {activo ? <View className="mt-2 h-1 self-stretch rounded-full bg-primario" /> : null}
              </Pressable>
            );
          })}
        </View>
        <View className="mt-4 gap-3">
          <Superficie className="p-4">
            <Text className="text-sm text-tinta-2">Total vendido · {seleccionado.detalle.toLowerCase()}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit className="mt-1 text-[30px] font-bold text-tinta">{formatearPesosARS(resumen.totalCentavos)}</Text>
            <Text className="mt-1 text-[15px] text-tinta-2">{resumen.cantidad} {resumen.cantidad === 1 ? 'venta' : 'ventas'}</Text>
          </Superficie>
          <Superficie className="overflow-hidden">
            <FilaDato primera etiqueta="Efectivo" valor={formatearPesosARS(resumen.efectivo)} />
            <FilaDato etiqueta="Débito" valor={formatearPesosARS(resumen.debito)} />
            <FilaDato etiqueta="Crédito" valor={formatearPesosARS(resumen.credito)} />
            <FilaDato etiqueta="Transferencia" valor={formatearPesosARS(resumen.transferencia)} />
          </Superficie>
        </View>
      </SafeAreaView>
    </View>
  );
}
