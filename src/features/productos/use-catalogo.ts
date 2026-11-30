import { useCallback, useEffect, useState } from 'react';

import { listarProductos, listarCategorias, useDatabase, type Producto, type Categoria } from '@/db';

/** Carga productos activos y categorias; `recargar` se llama después de cada escritura. */
export function useCatalogo() {
  const db = useDatabase();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      const [nuevosProductos, nuevosCategorias] = await Promise.all([
        listarProductos(db),
        listarCategorias(db),
      ]);
      setProductos(nuevosProductos);
      setCategorias(nuevosCategorias);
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
        const [nuevosProductos, nuevosCategorias] = await Promise.all([
          listarProductos(db),
          listarCategorias(db),
        ]);
        if (activo) {
          setProductos(nuevosProductos);
          setCategorias(nuevosCategorias);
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

  return { productos, categorias, cargando, error, recargar };
}
