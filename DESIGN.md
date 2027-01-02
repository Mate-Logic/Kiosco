---
name: Kiosco
description: Herramienta de mostrador para kioscos chicos, limpia como una etiqueta de góndola.
colors:
  fondo: "#F4F5F9"
  superficie: "#FFFFFF"
  campo: "#EEF0F5"
  campo-presionado: "#E3E6EE"
  linea: "#E3E6EE"
  contorno: "#7E8799"
  inversa: "#1E2233"
  tinta: "#0F172A"
  tinta-2: "#475569"
  tinta-3: "#5F6B7E"
  primario: "#1E4E8C"
  primario-presionado: "#173F75"
  primario-suave: "#E8EEF7"
  primario-suave-presionado: "#D9E3F1"
  primario-tinta: "#163A6A"
  sobre-primario: "#FFFFFF"
  alerta-suave: "#FFF4DB"
  alerta-tinta: "#92400E"
  peligro: "#DC2626"
  peligro-suave: "#FEECEC"
  peligro-tinta: "#B91C1C"
  exito-tinta: "#047857"
typography:
  headline:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "34px"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
  body:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body-row:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  label:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
  caption:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  precio-md:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "24px"
    fontFeature: "tnum"
  precio-lg:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "32px"
    fontFeature: "tnum"
  precio-xl:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: "48px"
    fontFeature: "tnum"
rounded:
  control-sm: "6px"
  control: "12px"
  superficie: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primario}"
    textColor: "{colors.sobre-primario}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "52px"
  button-primary-pressed:
    backgroundColor: "{colors.primario-presionado}"
  button-tonal:
    backgroundColor: "{colors.primario-suave}"
    textColor: "{colors.primario-tinta}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "52px"
  button-tonal-pressed:
    backgroundColor: "{colors.primario-suave-presionado}"
  button-texto:
    backgroundColor: "transparent"
    textColor: "{colors.primario}"
    rounded: "{rounded.control}"
    height: "52px"
  button-peligro:
    backgroundColor: "transparent"
    textColor: "{colors.peligro-tinta}"
    rounded: "{rounded.control}"
    height: "52px"
  button-disabled:
    backgroundColor: "{colors.campo}"
    textColor: "{colors.tinta-3}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pill}"
    size: "48px"
  icon-button-tonal:
    backgroundColor: "{colors.primario-suave}"
    textColor: "{colors.primario-tinta}"
    rounded: "{rounded.pill}"
    size: "48px"
  fab-extended:
    backgroundColor: "{colors.primario}"
    textColor: "{colors.sobre-primario}"
    rounded: "{rounded.superficie}"
    padding: "0 20px 0 16px"
    height: "56px"
  input-filled:
    backgroundColor: "{colors.campo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "52px"
  search-pill:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pill}"
    height: "48px"
  chip:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta-2}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.primario-suave}"
    textColor: "{colors.primario-tinta}"
  chip-alerta-selected:
    backgroundColor: "{colors.alerta-suave}"
    textColor: "{colors.alerta-tinta}"
  surface:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.superficie}"
  list-row:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    padding: "12px 16px"
    height: "52px"
  stock-bajo:
    backgroundColor: "{colors.alerta-suave}"
    textColor: "{colors.alerta-tinta}"
    rounded: "{rounded.control}"
    height: "48px"
    width: "64px"
  snackbar:
    backgroundColor: "{colors.inversa}"
    textColor: "{colors.sobre-primario}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
    height: "48px"
  nav-tabs:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta-2}"
  nav-tabs-selected:
    backgroundColor: "{colors.primario-suave}"
    textColor: "{colors.primario-tinta}"
---

# Design System: Kiosco

## Overview

**Creative North Star: "La etiqueta de góndola"**

Kiosco es una herramienta de mostrador: tinta oscura sobre blanco, azul solo donde hay acción o selección. Se usa apurado, con una mano y bajo luz fuerte, en teléfonos Android de gama media o baja. Por eso el sistema es claro, plano y legible antes que decorativo: superficies blancas apoyadas sobre un fondo gris azulado muy claro, una sola sombra suave y difusa, controles grandes y cifras que se leen de un vistazo.

Las cinco pautas visuales del dueño del producto son vinculantes y definen este mundo: **Clean UI** (estética general ordenada), **Light Theme** (solo tema claro, no existe modo oscuro), **Minimalist UI** (pocos elementos, sin ruido visual), **Soft UI** (sombras y relieves suaves, nunca neumorphism) y **Flat Design** (componentes sin efectos tridimensionales). La plataforma es Android: navegación y controles siguen Material 3 en su versión plana (botón relleno, tonal y de texto; FAB extendido; campos rellenos; chips de filtro; snackbar sobre superficie inversa).

El mundo rechaza la pila de tarjetas con borde, los badges de colores en cada fila y el texto de 12 px habitual del rubro. La densidad es media: listas en una sola superficie con divisores finos, no tarjetas sueltas.

**Key Characteristics:**
- Solo tema claro: fondo #F4F5F9, superficies blancas, tinta #0F172A.
- Un único acento, azul, reservado para acción primaria, foco y selección.
- Superficies planas sin borde y con una sola sombra suave; controles rellenos sin contorno.
- Tipografía del sistema (Roboto) con escala 28 / 20 / 16 / 15 / 14 / 13; nada por debajo de 13 sp.
- Objetivos táctiles de 48 dp como mínimo; botones de 52 dp.
- Firma: el precio de góndola (cifra tabular en negrita con el "$" atenuado).

## Colors

Paleta neutra fría con un solo acento azul marino y dos colores de estado que solo aparecen cuando significan algo.

### Primary
- **Azul de mostrador** (primario): botón relleno, FAB, foco de campos, casilla marcada, puntos del PIN completos, cursor y selección de texto. Al presionar, pasa a **Azul hondo** (primario-presionado).
- **Azul tonal** (primario-suave): contenedor de lo seleccionado o de la acción secundaria: botón tonal, chip activo, indicador de la pestaña activa, botón de escaneo, círculo de estado vacío. Presionado: primario-suave-presionado.
- **Tinta azul** (primario-tinta): texto e íconos sobre el contenedor tonal y etiqueta de la pestaña activa.

### Neutral
- **Niebla de mostrador** (fondo): fondo de todas las pantallas.
- **Blanco góndola** (superficie): superficies, filas de lista, barra de pestañas, chips en reposo, buscador.
- **Relleno de campo** (campo): fondo de campos de texto, estado presionado de botones de texto e íconos, botón deshabilitado. Presionado más profundo: campo-presionado.
- **Divisor** (linea): línea de 1 px entre filas dentro de una misma superficie. Nunca como borde exterior de una superficie.
- **Contorno** (contorno): borde de controles que necesitan silueta (chips en reposo, buscador, casilla vacía, puntos vacíos del PIN). Elegido por contraste ≥3:1 sobre fondo y superficie.
- **Tinta** (tinta): títulos, nombres de producto, valores, precios.
- **Tinta secundaria** (tinta-2): etiquetas de campo, subtítulos, detalle de fila, íconos neutros, pestañas inactivas.
- **Tinta terciaria** (tinta-3): signo "$" del precio, prefijos de campo, placeholders, chevrons, texto deshabilitado.
- **Inversa** (inversa): fondo del snackbar.

### Estados
- **Ámbar de stock** (alerta-suave / alerta-tinta): exclusivamente stock bajo: celda de stock de la fila y chip "Stock bajo" activo; también el ícono de "Cuidados del Monotributo".
- **Rojo de error** (peligro / peligro-suave / peligro-tinta): borde de campo con error, puntos del PIN incorrecto, texto de error, botón destructivo (dar de baja).
- **Verde confirmación** (exito-tinta): texto de confirmación de movimientos de stock.

### Named Rules
**La Regla de la Voz Única.** El azul marca solo acción primaria, foco y selección. Nunca decora: no se usa en títulos, divisores ni fondos de sección.

**La Regla del Color con Motivo.** Ámbar significa stock bajo y rojo significa error o baja. Ninguna fila lleva un color de estado si no está en ese estado.

**La Regla del Claro Único.** No existe tema oscuro. No se escriben variantes `dark:` ni se lee el esquema del sistema para cambiar colores.

## Typography

**Display Font:** tipografía del sistema (Roboto en Android)
**Body Font:** tipografía del sistema (Roboto en Android)

**Character:** Una sola familia del sistema, trabajada por peso y tamaño: negrita para lo que se busca (títulos, precios), media para etiquetas, regular para el resto. Familiar para el usuario de Android y nítida en pantallas chicas.

### Hierarchy
- **Headline** (700, 28 px, interlineado 34, tracking ajustado): título de pantalla con su conteo debajo ("Productos", nombre del kiosco), título de paso del onboarding.
- **Title** (600, 20 px): título de diálogo a pantalla completa (EncabezadoModal).
- **Body** (400–600, 16 px, interlineado 24): texto de botones (600), campos de texto, nombre de producto en fila (600, interlineado 21), filas de acción (500).
- **Body de fila** (400–600, 15 px, interlineado 22): filas etiqueta/valor, chips, texto de casilla, snackbar, celda de stock.
- **Label** (500, 14 px): etiqueta de campo, subtítulos, detalle de fila, texto de ayuda y de error.
- **Caption** (400, 13 px): el piso absoluto; etiquetas de la barra de pestañas y notas mínimas.
- **Precio** (700, 18 / 24 / 40 px, cifras tabulares): componente Monto; el "$" va en 500 y tinta terciaria, un paso más chico.

### Named Rules
**La Regla del Piso de 13.** Ningún texto baja de 13 sp. El texto de fila y de chip va en 15; el cuerpo, en 16.

**La Regla de la Cifra Alineada.** Precios, stock y dígitos del PIN siempre con cifras tabulares (`NumerosTabulares`), para que las columnas no bailen.

## Layout

Una pantalla, una tarea: cada pantalla principal entra en un solo viewport móvil y solo las listas dinámicas o los modales de lectura desplazan. Los flujos largos (primer ingreso, carga de producto) se dividen en pasos con la acción al pie.

- **Márgenes:** 16 px laterales de pantalla; las superficies ocupan el ancho completo dentro de ese margen. Ancho máximo de contenido 800 px.
- **Ritmo:** escala de 4 px; los saltos habituales son 4, 6, 8, 12, 16 y 20, con 32 para separar bloques grandes (estado vacío, teclado del PIN).
- **Cabecera de pantalla:** título de 28 a la izquierda con conteo de 16 debajo, acciones de ícono (48 dp) a la derecha.
- **Grupos:** rótulo de sección en 14 px, tinta secundaria y tipo oración, sobre la superficie que agrupa.
- **Pie:** FAB extendido abajo a la derecha, por encima de la barra de pestañas (`BottomTabInset`: 80 en Android); el snackbar se apila por encima del FAB.
- **Objetivos táctiles:** 48 dp mínimo en todo lo tocable; botones y campos de 52; filas de 52 a 72; teclas del PIN de 64.

## Elevation & Depth

El sistema es plano con una sola elevación suave. La profundidad se comunica por tono (blanco sobre niebla) y no por relieve: no hay biseles, degradados, brillos internos ni sombras duras.

### Shadow Vocabulary
- **Suave** (`0px 1px 2px rgba(15,23,42,0.05), 0px 4px 14px rgba(15,23,42,0.05)`): toda superficie blanca (Superficie, lista de productos), botón de ícono sobre superficie, snackbar.
- **Flotante** (`0px 2px 6px rgba(15,23,42,0.10), 0px 10px 24px rgba(30,78,140,0.20)`): solo el FAB extendido, la única acción principal de la pantalla.

### Named Rules
**La Regla de la Sombra Única.** Una superficie lleva la sombra suave y nada más: ni borde exterior ni sombra adicional. Las superficies nunca se anidan.

**La Regla del Relieve Suave.** Soft UI sí, neumorphism no: nada de sombras dobles claro/oscuro, nada de controles hundidos o en relieve, nada de desplazamientos duros.

## Shapes

Esquinas amables y consistentes por familia: 16 px en superficies, FAB y teclas del PIN; 12 px en controles (botones, campos, celda de stock, snackbar); 6 px en la casilla de verificación; píldora completa en chips, buscador, botones de ícono, indicador de pestaña y puntos del PIN. Las listas son una sola superficie redondeada arriba y abajo, con divisores de 1 px entre filas. Bordes: solo de 1 px en contorno para chips y buscador, y de 2 px para casilla vacía, puntos vacíos y estado de foco/error de los campos.

## Components

### Buttons
Material 3 plano: firme, sin elevación, con estado presionado tonal.
- **Shape:** esquinas de control (12 px), alto mínimo 52 dp, padding horizontal 20, ícono de 20 a la izquierda con separación de 8.
- **Primario:** relleno azul, texto blanco 16/600. Presionado: azul hondo.
- **Tonal:** contenedor azul suave con tinta azul; para la acción secundaria de peso.
- **Texto:** transparente con texto azul; presionado toma el relleno de campo.
- **Peligro:** transparente con texto rojo oscuro; presionado toma el rojo suave.
- **Deshabilitado:** relleno de campo y tinta terciaria. **Cargando:** indicador circular en el color del texto.
- **Botón de ícono:** círculo de 48 dp, ícono de 22; variantes plana, tonal (escaneo) y sobre superficie (con sombra suave). Siempre con etiqueta de accesibilidad.

### FAB extendido
- Alto 56, esquinas de 16, relleno azul, ícono de 24 y texto 16/600 en blanco, sombra flotante. Una sola por pantalla, abajo a la derecha.

### Chips
- **Reposo:** blanco con contorno de 1 px, texto 15/500 en tinta secundaria, píldora, alto 40 (más 4 de hitSlop).
- **Seleccionado:** contenedor azul suave con tinta azul 15/600, sin contorno visible. La variante de alerta (filtro "Stock bajo") usa el ámbar suave.

### Cards / Containers (Superficie)
- **Corner Style:** 16 px.
- **Background:** blanco sobre el fondo niebla.
- **Shadow Strategy:** sombra suave (ver Elevation & Depth); sin borde.
- **Internal Padding:** 16 px; las filas internas llevan su propio padding y divisor.

### Inputs / Fields (Campo)
- **Style:** relleno (`campo`), sin contorno en reposo, esquinas de 12, alto 52, texto 16. Etiqueta 14/500 en tinta secundaria arriba, separada 6 px. Prefijo opcional ("$") en tinta terciaria.
- **Focus:** borde de 2 px azul; cursor y selección azul.
- **Error:** borde de 2 px rojo y mensaje 14/500 en rojo oscuro debajo, anunciado como alerta. Ayuda en 14 tinta secundaria.
- **Buscador (`Buscador`):** píldora blanca de 48 con contorno de 1 px, ícono de lupa a la izquierda, botón de borrar al escribir y accesorio opcional a la derecha (botón tonal de escaneo de código de barras en Venta y Productos).

### Filas (FilaDato, FilaAccion, fila de producto)
- **FilaDato:** etiqueta 15 en tinta secundaria a la izquierda, valor 15/600 en tinta a la derecha, alto 52.
- **FilaAccion:** ícono de 22, texto 16/500, chevron en tinta terciaria, alto 56, presionado con relleno de campo.
- **Fila de producto:** nombre 16/600 (hasta dos líneas) y detalle 14 (categoría · código) a la izquierda, precio de góndola a la derecha y celda de stock tocable de 48×64 al borde. La celda solo se tiñe de ámbar cuando el stock es bajo.

### Casilla
- Cuadro de 24 con esquinas de 6: vacío con contorno de 2 px sobre blanco, marcado en azul con check blanco. Toda la fila (48 dp mínimo) es tocable; texto 15/22.

### Snackbar
- Superficie inversa, texto blanco 15, esquinas de 12, alto mínimo 48, sombra suave; sin acciones, se oculta a los 3 s. Anunciado como región viva.

### Estados de carga
- **Contenido (`Esqueleto`):** envuelve el texto o la cifra real con datos de muestra y lo tapa con un bloque de su mismo tamaño (contorno al 25 %), recorrido por una franja plana clara, sin gradiente. Queda quieto si el teléfono pide reducir movimiento. Nunca mostrar "no hay" o $0 mientras carga.
- **Campo que se completa solo (`Campo cargando`):** brillo en lugar del placeholder; se puede escribir igual.
- **Acciones (`Boton` / `BotonIcono` con `cargando`):** indicador circular sin cambiar el tamaño del botón.
- **Esperas sin forma conocida (`Cargando`):** indicador y texto, para apertura de la app y la cámara. Una tarea breve sobre la pantalla usa `Snackbar cargando`.

### Navigation
- Pestañas nativas de Material 3 (NativeTabs): barra blanca, indicador en píldora azul suave, ícono y etiqueta 13/600 en tinta azul para la activa; inactivas en tinta secundaria 13. Diálogos a pantalla completa con EncabezadoModal: cerrar a la izquierda, título 20/600 y subtítulo 14.

### Precio de góndola (Monto) — componente firma
La cifra en negrita con cifras tabulares y el "$" en tinta terciaria, peso 500 y un paso más chico. Tres tamaños: md (18) en filas, lg (24) en resúmenes, xl (40) en el dato central de un diálogo. Se lee como la etiqueta de precio de una góndola: el número primero, el símbolo después.

### Teclado del PIN
- Teclas blancas de 64 de alto con esquinas de 16, dígito 26/600 tabular, presionado con relleno de campo; tecla de borrar sin fondo. Puntos de 14 px: contorno de 2 px vacíos, azul llenos, rojo en error.

## Do's and Don'ts

### Do:
- **Do** usar solo los tokens de `@theme` en `src/global.css` vía clases de Tailwind, y `Paleta` de `src/constants/theme.ts` solo donde NativeWind no llega (tintColor de íconos, pestañas, ActivityIndicator). Mantener ambos sincronizados.
- **Do** reservar el azul para acción primaria, foco y selección; el contenedor tonal para lo seleccionado y la acción secundaria.
- **Do** agrupar listas en una sola superficie blanca con divisores de 1 px en `linea`.
- **Do** mostrar todo monto con el componente Monto y toda cifra con cifras tabulares.
- **Do** dar 48 dp mínimo a todo lo tocable y etiqueta de accesibilidad a todo botón de solo ícono.
- **Do** usar `contorno` (#7E8799) para cualquier control que necesite silueta, porque el divisor no alcanza 3:1.
- **Do** usar íconos de sistema (SF Symbols / Material Symbols) mediante el componente Icono.

### Don't:
- **Don't** agregar tema oscuro, variantes `dark:` ni colores que dependan del esquema del sistema.
- **Don't** poner borde exterior a una superficie ni apilar tarjetas con borde; tampoco anidar superficies.
- **Don't** usar degradados, biseles, brillos, sombras duras o efectos de neumorphism; la única sombra fuera de `suave` es la `flotante` del FAB.
- **Don't** escribir texto por debajo de 13 sp.
- **Don't** colorear filas con badges de estado salvo stock bajo (ámbar) o error (rojo).
- **Don't** poner más de un FAB ni más de una acción primaria rellena por pantalla.
- **Don't** introducir colores de Tailwind por defecto (`amber-*`, `blue-*`) ni hex sueltos en pantallas: todo color sale de la paleta.
