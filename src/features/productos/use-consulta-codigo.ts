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

/** Consulta los catálogos cada vez que cambia `codigo`; `null` mientras no haya nada que buscar. */
export function useConsultaCodigo(codigo: string | null) {
  const [intento, setIntento] = useState(0);
  const [respuesta, setRespuesta] = useState<{ clave: string; resultado: ResultadoConsulta } | null>(null);
  const consultable = codigo && esCodigoConsultable(codigo) ? codigo : null;
  const clave = consultable ? `${consultable}#${intento}` : null;

  useEffect(() => {
    if (!consultable || !clave) {
      return;
    }
    const control = new AbortController();
    const espera = setTimeout(() => {
      void consultarCodigo(consultable, { agente: AGENTE, signal: control.signal })
        .then((resultado) => {
          if (!control.signal.aborted) {
            setRespuesta({ clave, resultado });
          }
        })
        .catch(() => {
          if (!control.signal.aborted) {
            setRespuesta({ clave, resultado: { estado: 'sin-respuesta' } });
          }
        });
    }, ESPERA_MS);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [consultable, clave]);

  let consulta: EstadoConsulta = null;
  if (clave) {
    consulta = respuesta?.clave === clave ? respuesta.resultado : { estado: 'buscando' };
  }

  /** Para volver a escanear el mismo código después de quedarse sin conexión. */
  const reintentar = () => {
    if (consulta?.estado !== 'encontrado') {
      setIntento((actual) => actual + 1);
    }
  };

  return { consulta, reintentar };
}
