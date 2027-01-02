import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { consultarCodigo, esCodigoConsultable, type ResultadoConsulta } from '@/lib/consulta-codigo';

/** Open Food Facts pide que la app se identifique; en web el navegador manda su propio agente. */
const AGENTE =
  Platform.OS === 'web'
    ? undefined
    : `Kiosco/${Constants.expoConfig?.version ?? '1.0.0'} (${Platform.OS}; https://github.com/Mate-Logic/Kiosco)`;

/** Pausa antes de consultar, para no disparar pedidos mientras se tipea el código. */
const ESPERA_MS = 500;

export type EstadoConsulta = ResultadoConsulta | { estado: 'buscando' } | null;

/**
 * Consulta los catálogos cada vez que cambia `codigo`; `null` mientras no haya nada que buscar.
 * `escaneadoInicial` ya viene completo de la cámara, así que se consulta sin la pausa de tipeo.
 */
export function useConsultaCodigo(codigo: string | null, escaneadoInicial: string | null) {
  const [pedido, setPedido] = useState({ codigo: escaneadoInicial, numero: 0 });
  const [respuesta, setRespuesta] = useState<{ clave: string; resultado: ResultadoConsulta } | null>(null);
  const consultable = codigo && esCodigoConsultable(codigo) ? codigo : null;
  const clave = consultable ? `${consultable}#${pedido.numero}` : null;

  const demora = consultable === pedido.codigo ? 0 : ESPERA_MS;

  useEffect(() => {
    if (!consultable || !clave) {
      return;
    }
    const control = new AbortController();
    const espera = setTimeout(() => {
      void consultarCodigo(consultable, { agente: AGENTE, signal: control.signal, enNavegador: Platform.OS === 'web' })
        .then((resultado) => {
          if (!control.signal.aborted) {
            setRespuesta({ clave, resultado });
          }
        })
        .catch(() => {
          if (!control.signal.aborted) {
            setRespuesta({ clave, resultado: { estado: 'sin-respuesta', parcial: false } });
          }
        });
    }, demora);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [consultable, clave, demora]);

  let consulta: EstadoConsulta = null;
  if (clave) {
    consulta = respuesta?.clave === clave ? respuesta.resultado : { estado: 'buscando' };
  }

  /** Busca sin esperar: código recién escaneado o reintento después de una falla. */
  const buscarYa = (nuevo: string | null) => {
    if (nuevo !== codigo || consulta?.estado !== 'encontrado') {
      setPedido((actual) => ({ codigo: nuevo, numero: actual.numero + 1 }));
    }
  };

  return { consulta, buscarYa };
}
