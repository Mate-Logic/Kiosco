---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: ["src/features","src/components"]
---

# Superficie: app Kiosco (todas las pantallas)

Modo: Operate. Plataforma: Android (Material 3 manda en navegación y controles).
Tarea: atender el mostrador; consultar y cargar precios y stock en pocos toques, con una mano, bajo luz fuerte.
Restricciones: una pantalla por tarea sin scroll vertical salvo listas dinámicas; solo tema claro; acento azul; texto mínimo 13 sp.

## Direction contract

THESIS: Una herramienta de mostrador limpia como una etiqueta de góndola: tinta oscura sobre blanco, azul solo donde hay acción o selección. Rechaza la pila de tarjetas con borde, los badges de colores en cada fila y el texto de 12 px del default del rubro.

OWN-WORLD: Fondo gris azulado muy claro (#F4F5F9), superficies blancas planas con una sola sombra suave difusa, sin bordes; campos rellenos (#EEF0F5) sin contorno; azul #1E4E8C para acción primaria, foco y selección; contenedor tonal #E8EEF7; ámbar solo para stock bajo, rojo solo para error o baja. Esquinas 16 en superficies, 12 en controles, píldora en chips. Tipografía del sistema (Roboto), escala 28/20/16/14/13.

STORY: El dueño abre la app, ve su kiosco o su catálogo de inmediato, entiende el precio y el stock de un vistazo y actúa con el pulgar (FAB, chips, filas grandes).

FIRST VIEWPORT: Productos: título 28 bold con conteo, búsqueda en píldora con botón de escaneo tonal a la derecha, chips de categoría, lista blanca con divisores; precio en cifra tabular de 18 bold con "$" atenuado (firma: precio de góndola); FAB extendido azul "Nuevo" abajo a la derecha sobre la barra de navegación. Venta: título 28 bold, búsqueda en píldora con botón de escaneo tonal a la derecha, carrito agrupado en superficie blanca, total y botón primario "Cobrar" al pie por encima de la barra de navegación.

FORM: Dirección fijada por el usuario. seed: none (pinned) — "Clean UI — estética general. Light Theme — diseño pensado para fondos claros. Minimalist UI — pocos elementos y sin ruido visual. Soft UI — sombras y relieves suaves (opcional, no necesariamente neumorphism). Flat Design — componentes sin efectos tridimensionales." + acento "Azul azul".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
