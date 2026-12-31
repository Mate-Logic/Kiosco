<div align="center">

# Kiosco

**App móvil gratuita y 100% offline-first para kioscos monotributistas e informales en Argentina.**

[![CI y Releases](https://github.com/Mate-Logic/Kiosco/actions/workflows/build-and-release.yml/badge.svg)](https://github.com/Mate-Logic/Kiosco/actions/workflows/build-and-release.yml)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![NativeWind](https://img.shields.io/badge/NativeWind-v5%20%2B%20Tailwind%20v4-06B6D4?logo=tailwindcss&logoColor=white)](https://www.nativewind.dev)
[![SQLite](https://img.shields.io/badge/SQLite-expo--sqlite-003B57?logo=sqlite&logoColor=white)](https://docs.expo.dev/versions/latest/sdk/sqlite/)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-146C43)](./LICENSE)

</div>

---

## Acerca del proyecto

**Kiosco** está pensada para el día a día del mostrador en kioscos pequeños y familiares de Argentina: rápida, simple, diseñada en pantallas de una sola vista sin scroll innecesario y con todos los datos almacenados localmente en el teléfono.

> [!IMPORTANT]
> **Alcance y aviso legal:** esta aplicación está diseñada **exclusivamente para kioscos monotributistas y casos informales**. **No está pensada para Responsables Inscriptos ni Sociedades (SRL, SAS, SA)**, no liquida IVA ni Ganancias y **no está conectada con ARCA (ex AFIP)**. Los avisos de categorías y topes son únicamente orientativos para ayudar a mantener el orden y saber cuándo consultar a un contador. Sus creadores no se hacen responsables por el uso fiscal, contable o legal de la app.

| Régimen en Argentina | ¿Cómo funciona? | Soporte en Kiosco |
| :--- | :--- | :---: |
| **Monotributista** | Paga una cuota mensual unificada. Ideal para kioscos pequeños y familiares. | Soportado |
| **Informal** | Sin registro ante ARCA; operación interna sin facturación fiscal. | Soportado |
| **Responsable Inscripto** | Liquida IVA, Ganancias y otros impuestos según corresponda. | No contemplado |
| **Sociedad (SRL, SAS, SA)** | Opera mediante una persona jurídica / varios socios. | No contemplado |

---

## Estado actual y funcionalidades

- **Base de datos local con `expo-sqlite`:** almacenamiento 100% offline en `kiosco.db` con modo `WAL`, `foreign_keys` habilitado y migraciones atómicas versionadas por `PRAGMA user_version`.
- **Primer ingreso guiado (wizard sin scroll):**
  1. Selección de régimen impositivo con bloqueo explícito para Responsables Inscriptos y Sociedades.
  2. Carga simple del kiosco y, para Monotributistas, titular, CUIT/CUIL (validado por dígito verificador) y categoría `A`–`K` con referencia orientativa de topes y acceso directo a la [tabla oficial de ARCA](https://www.afip.gob.ar/monotributo/categorias.asp).
  3. Aviso de alcance, exención de responsabilidad, modal offline de Términos y Condiciones y doble confirmación obligatoria.
  4. Creación y confirmación de **PIN de 4 dígitos** guardado con *salt* aleatorio y hash SHA-256 (`expo-crypto`).
- **Ingreso protegido por PIN:** pantalla dedicada con teclado numérico táctil para abrir la app y botón de bloqueo rápido desde Inicio.
- **Catálogo de productos (pestaña Productos):**
  - Alta, edición y baja de productos con nombre, código de barras, categoría, precio de costo y de venta (guardados en centavos) y margen calculado al instante.
  - **Escaneo de códigos de barras con la cámara** (`expo-camera`: EAN-13/8, UPC-A/E, Code 128/39, ITF-14) para cargar productos nuevos o encontrar uno existente.
  - **Carga rápida por código de barras:** al escanear o tipear el código de un producto nuevo se completan el nombre y la categoría desde catálogos gratuitos y sin clave, en este orden: [Open Food Facts](https://world.openfoodfacts.org) (datos ODbL), Precios Claros (datos SEPA, CC BY, publicados como JSON por [superprecios-claros](https://github.com/hysmarcos/superprecios-claros)) y [UPCitemdb](https://www.upcitemdb.com). Solo se envía el código; sin internet se carga a mano.
  - **Categorías editables** (Golosinas, Bebidas, Cigarrillos, Almacén…) con filtro rápido por chips, más búsqueda por nombre o código.
  - **Control de stock con historial:** ingresos de mercadería, mermas y ajustes por conteo quedan registrados en `stock_movimientos`, con aviso de stock bajo según un mínimo por producto.
- **Diseño claro, minimalista y plano (NativeWind v5 + Tailwind CSS v4):** solo tema claro con acento azul marino, superficies blancas con sombras suaves, letra grande y objetivos táctiles de 48 dp, pensado para el mostrador y para operar con una mano en Android. Las reglas viven en [`DESIGN.md`](./DESIGN.md) y en [`AGENTS.md`](./AGENTS.md#sistema-visual-regla-obligatoria).

### Próximos módulos planificados

- [x] Catálogo de productos, precios de costo/venta y control de stock
- [ ] Pantalla de venta rápida con cálculo de vuelto y medios de pago (efectivo, QR/transferencia, tarjeta)
- [ ] Apertura y cierre de caja diaria
- [ ] Registro de fiados / cuentas corrientes de clientes
- [ ] Alertas orientativas de facturación acumulada para Monotributo

---

## Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| Framework móvil | [Expo SDK 58](https://expo.dev) · [React Native 0.88](https://reactnative.dev) · [Expo Router](https://docs.expo.dev/router/introduction/) |
| Lenguaje y runtime | TypeScript 6 · [Bun](https://bun.sh) |
| Estilos | [NativeWind v5](https://www.nativewind.dev) · Tailwind CSS v4 |
| Persistencia y seguridad | `expo-sqlite` · `expo-crypto` |
| Hardware | `expo-camera` (escaneo de códigos de barras) |
| Calidad y CI/CD | ESLint (`eslint-config-expo`) · GitHub Actions (APK Android + Releases por tag) |

---

## Cómo correrlo en Android (desarrollo)

### Requisitos

- [Bun](https://bun.sh) 1.5.0 o superior (`bun upgrade`).
- Un teléfono Android con [**Expo Go**](https://expo.dev/go) en la misma red Wi-Fi.

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/Mate-Logic/Kiosco.git
cd Kiosco

# 2. Instalar dependencias y vincular skills de Expo
bunx @expo/agent-cli@latest install

# 3. Iniciar Metro Bundler
bunx expo start --clear
```

Escaneá el código QR desde **Expo Go** en tu Android. Si tu red bloquea conexiones LAN, iniciá con `bunx expo start --tunnel`.

> **Tip:** en la terminal de Expo podés presionar **Shift + M → Open expo-sqlite** para inspeccionar la base local en vivo.

### Validaciones locales

```bash
bun check   # Verificación de tipos TypeScript
bunx expo lint      # Linter de Expo / ESLint
```

---

## Compilación de APK y Releases (GitHub Actions)

El workflow [`.github/workflows/build-and-release.yml`](./.github/workflows/build-and-release.yml) automatiza:

- **En cada Pull Request hacia `main`:** ejecuta `Lint y Typecheck` y compila un APK Android (`arm64-v8a`) acelerado con `setup-gradle@v6` (`enhanced`), `--build-cache` y `ccache`. Los PRs de solo documentación omiten la compilación nativa automáticamente.
- **En cada push a `main`:** compila el APK universal (`armeabi-v7a,arm64-v8a`) con R8 habilitado y lo sube como artefacto junto a su checksum `.sha256`.
- **Al publicar un tag (`v*`):** compila el APK universal y crea automáticamente un **GitHub Release** con notas generadas, el `.apk` y el `.sha256`:

```bash
git tag v0.1.0
git push origin v0.1.0
```

### Firma opcional con keystore de producción

Si no se configuran secrets, el APK se firma por defecto con `debug.keystore` para mantenerlo instalable. Para firmar con keystore propio, configurá en **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

---

## Contribución y flujo de trabajo

Este repositorio mantiene `main` protegida (solo se integra vía Pull Request con CI en verde).

1. Creá un **worktree aislado** desde `origin/main`:
   ```bash
   git fetch origin
   git worktree add ../Kiosco-<tema> -b feat/<tema> origin/main
   cd ../Kiosco-<tema>
   bunx @expo/agent-cli@latest install
   ```
2. Escribí todos los commits siguiendo **Conventional Commits en español** (ej. `feat(ventas): agregar cálculo de vuelto en efectivo`).
3. Validá con `bun check` y `bunx expo lint`, subí tu rama y abrí un Pull Request contra `main`.

Más detalles de arquitectura y convenciones en [`AGENTS.md`](./AGENTS.md).

---

## Licencia

Distribuido bajo licencia **MIT**. Consultá [`LICENSE`](./LICENSE) para más información.
