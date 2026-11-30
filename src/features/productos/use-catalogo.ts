import { useCallback, useEffect, useState } from 'react';

import { listarProductos, listarRubros, useDatabase, type Producto, type Rubro } from '@/db';

/** Carga productos activos y rubros; `recargar` se llama después de cada escritura. */
export function useCatalogo() {
  const db = useDatabase();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [rubros, setRubros] = useState<Rubro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      const [nuevosProductos, nuevosRubros] = await Promise.all([
        listarProductos(db),
        listarRubros(db),
      ]);
      setProductos(nuevosProductos);
      setRubros(nuevosRubros);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo.');
    } finally {
      setCargando(false);
    }
  }, [db]);

  useEffect(() => {
    let activo = true;

    async function cargarInicial() {
      try {
        const [nuevosProductos, nuevosRubros] = await Promise.all([
          listarProductos(db),
          listarRubros(db),
        ]);
        if (activo) {
          setProductos(nuevosProductos);
          setRubros(nuevosRubros);
        }
      } catch (err) {
        if (activo) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarInicial();

    return () => {
      activo = false;
    };
  }, [db]);

  return { productos, rubros, cargando, error, recargar };
}
