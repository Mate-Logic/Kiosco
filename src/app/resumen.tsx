import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Esqueleto, FilaDato, Superficie, TextoError } from '@/components/ui';
import { formatearPesosARS } from '@/features/onboarding';
import { resumenVentas, useDatabase, type PeriodoResumen, type ResumenVentas } from '@/db';

const PERIODOS: { id: PeriodoResumen; titulo: string; detalle: string }[] = [
  { id: 'dia', titulo: 'Hoy', detalle: 'Día' },
  { id: 'mes', titulo: 'Este mes', detalle: 'Mes' },
  { id: 'anio', titulo: 'Este año', detalle: 'Año' },
];
/** Solo define el tamaño de las cifras mientras carga el resumen. */
const DE_MUESTRA: ResumenVentas = {
  cantidad: 10,
  totalCentavos: 10000000,
  efectivo: 1000000,
  debito: 1000000,
  credito: 1000000,
  transferencia: 1000000,
};
const MEDIOS = [
  { id: 'efectivo', etiqueta: 'Efectivo' },
  { id: 'debito', etiqueta: 'Débito' },
  { id: 'credito', etiqueta: 'Crédito' },
  { id: 'transferencia', etiqueta: 'Transferencia' },
] as const;

export default function ResumenScreen() {
  const db = useDatabase();
  const [periodo, setPeriodo] = useState<PeriodoResumen>('dia');
  const [cargado, setCargado] = useState<{ periodo: PeriodoResumen; resumen: ResumenVentas } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    let activo = true;
    resumenVentas(db, periodo)
      .then((resumen) => {
        if (activo) {
          setCargado({ periodo, resumen });
          setError(null);
        }
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo cargar el resumen. Volvé a entrar para reintentar.');
        }
      });
    return () => { activo = false; };
  }, [db, periodo]));
  // Al cambiar de período, las cifras anteriores no se muestran como si fueran las nuevas.
  const cargando = cargado?.periodo !== periodo;
  const resumen = cargado && !cargando ? cargado.resumen : DE_MUESTRA;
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
        {error ? (
          <View className="mt-4">
            <TextoError mensaje={error} />
          </View>
        ) : (
          <View className="mt-4 gap-3" accessibilityState={{ busy: cargando }}>
            <Superficie className="p-4">
              <Text className="text-sm text-tinta-2">Total vendido · {seleccionado.detalle.toLowerCase()}</Text>
              <View className="mt-1 gap-1">
                <Esqueleto cargando={cargando}>
                  <Text numberOfLines={1} adjustsFontSizeToFit className="text-[30px] font-bold text-tinta">
                    {formatearPesosARS(resumen.totalCentavos)}
                  </Text>
                </Esqueleto>
                <Esqueleto cargando={cargando}>
                  <Text className="text-[15px] text-tinta-2">
                    {resumen.cantidad} {resumen.cantidad === 1 ? 'venta' : 'ventas'}
                  </Text>
                </Esqueleto>
              </View>
            </Superficie>
            <Superficie className="overflow-hidden">
              {MEDIOS.map(({ id, etiqueta }, index) => (
                <FilaDato key={id} primera={index === 0} etiqueta={etiqueta}>
                  <View className="shrink">
                    <Esqueleto cargando={cargando}>
                      <Text numberOfLines={1} className="text-right text-[15px] font-semibold text-tinta">
                        {formatearPesosARS(resumen[id])}
                      </Text>
                    </Esqueleto>
                  </View>
                </FilaDato>
              ))}
            </Superficie>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}
