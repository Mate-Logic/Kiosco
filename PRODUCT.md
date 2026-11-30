# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Dueño/a de un kiosco chico o familiar en Argentina, monotributista o informal, que atiende el mostrador en persona (solo o con familia) y usa la app entre cliente y cliente. Hay un único PIN de acceso; no hay roles ni usuarios separados.

## Product Purpose

Llevar el día a día del kiosco desde el teléfono, 100% offline y gratis: catálogo de productos con precios y stock, y próximamente venta rápida con vuelto, caja diaria, fiados y avisos orientativos de topes del Monotributo. El éxito es que una operación de mostrador (consultar un precio, cargar mercadería, cobrar) se resuelva en pocos toques sin trabarse.

## Positioning

Pensada exclusivamente para kioscos monotributistas e informales: no factura, no liquida IVA ni Ganancias y no se conecta con ARCA (ex AFIP). Todos los datos quedan en el teléfono (SQLite), sin cuenta ni internet.

## Operating Context

- Mostrador con mucha luz ambiente (natural o tubos), uso apurado y frecuentemente con una sola mano.
- Teléfonos Android de gama media o baja, pantallas chicas.
- Usuarios de todas las edades, a veces sin anteojos.
- Flujos actuales: primer ingreso guiado (régimen, datos del kiosco, aviso legal, PIN), desbloqueo con PIN, inicio con perfil del kiosco, catálogo de productos con escaneo de códigos de barras, categorías de productos y movimientos de stock.

## Capabilities and Constraints

- Expo SDK 58 + React Native, Expo Router con pestañas nativas, NativeWind v5 (Tailwind CSS v4), expo-sqlite, expo-camera.
- Regla del repositorio: cada pantalla principal entra en un solo viewport, sin scroll vertical salvo listas dinámicas, modales de lectura o teclado abierto; flujos largos se dividen en pasos.
- Montos en pesos argentinos (guardados en centavos), formato es-AR.
- Toda la interfaz está en español rioplatense (voseo).

## Brand Commitments

- Nombre: **Kiosco**.
- Interfaz solo en tema claro (decisión del usuario, 2026-11-29).
- Pautas visuales vinculantes pedidas por el usuario: Clean UI, Light Theme, Minimalist UI, Soft UI (sombras suaves opcionales, no neumorphism) y Flat Design.
- Color de acento: azul marino profesional (decisión del usuario).

## Evidence on Hand

No hay testimonios, métricas de uso ni clientes reales registrados; no inventarlos. Los topes del Monotributo en la app son orientativos y remiten a la tabla oficial de ARCA.

## Product Principles

1. El mostrador manda: cada acción frecuente se resuelve en pocos toques y al alcance del pulgar.
2. Legible antes que lindo: contraste alto y texto grande ganan sobre sutilezas.
3. Offline y privado por defecto: nada sale del teléfono.
4. Honestidad fiscal: avisos orientativos, nunca asesoramiento ni promesas de cumplimiento.
5. Una pantalla, una tarea: lo secundario va a modales o pasos.

## Accessibility & Inclusion

Objetivos táctiles grandes (mínimo 48 dp en acciones principales), texto base grande y contraste alto pensado para luz fuerte, respeto del tamaño de fuente del sistema, y etiquetas de accesibilidad en botones de solo ícono.
