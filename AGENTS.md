This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
bunx @expo/agent-cli@latest install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions AND links package agent skills
bunx @expo/agent-cli@latest install            # install lockfile dependencies and link agent skills in a fresh clone or worktree
bunx @expo/agent-cli@latest skills:list        # list linked Expo package skills
bunx @expo/agent-cli@latest skills:show <name> # read a linked Expo package skill before writing code
bunx expo start                                # start the dev server
bunx expo lint                                 # lint
bunx tsc --noEmit                              # typecheck
bunx expo-doctor                               # diagnose dependency and config issues
bunx expo install --fix                        # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Git y Commits

Todos los commits deben seguir estrictamente la especificación **Conventional Commits** y redactarse **completamente en español**:

- **Formato:** `<tipo>(<alcance opcional>): <descripción>` (usa `!` antes de `:` para cambios incompatibles / breaking changes).
- **Tipos permitidos:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Idioma:** El alcance (si aplica), la descripción, el cuerpo y los pies de commit deben estar siempre en **español**.
- **Estilo:** Redactar la descripción en imperativo/infinitivo conciso, en minúsculas y sin punto final.
- **Ejemplos:**
  - `feat(productos): agregar búsqueda por código de barras`
  - `fix(ventas): corregir cálculo del vuelto en pagos en efectivo`
  - `refactor(navegacion): simplificar layout de pestañas principales`
  - `chore: actualizar dependencias de Expo`

## Flujo de trabajo con Worktrees y Pull Requests

- **Rama `main` protegida:** Nunca realizar commits ni `git push` directo sobre `main`. Todo cambio debe integrarse exclusivamente mediante un **Pull Request** dirigido a `main` con las validaciones de CI aprobadas.
- **Trabajo aislado con `git worktree`:** Para cada tarea, funcionalidad o corrección, crear una rama nueva en un worktree separado partiendo de `origin/main` actualizado:
  ```bash
  git fetch origin
  git worktree add ../Kiosco-<nombre> -b <tipo>/<descripcion-corta> origin/main
  ```
- **Convención de ramas:** Usar prefijos descriptivos alineados al tipo de cambio (por ejemplo: `feat/<tema>`, `fix/<tema>`, `refactor/<tema>`, `docs/<tema>`, `chore/<tema>`, `ci/<tema>`).
- **Integración:** Desarrollar y probar en el worktree (`bunx @expo/agent-cli@latest install` al crearlo para sincronizar dependencias y skills, luego `bunx tsc --noEmit` y `bunx expo lint`), commitear siguiendo Conventional Commits en español, subir la rama (`git push -u origin <rama>`) y abrir el Pull Request contra `main` (`gh pr create --base main`).
- **Limpieza:** Una vez mergeado el PR, actualizar `main` y limpiar el worktree y la rama local (`git worktree remove ../Kiosco-<nombre>` y `git branch -d <rama>`).

## Skills de paquetes Expo (`@expo/agent-cli`)

- **Instalación obligatoria con skills:** Siempre instalar dependencias de Expo usando `bunx @expo/agent-cli@latest install <paquete>` (por ejemplo, `bunx @expo/agent-cli@latest install expo-sqlite`) en lugar de `bun add` o `expo install` directo, para instalar la versión compatible con el SDK y vincular automáticamente las skills oficiales del paquete en `.agents/skills/` y `.claude/skills/`.
- **Sincronización en clones o worktrees nuevos:** Al preparar un worktree o clon nuevo, ejecutar `bunx @expo/agent-cli@latest install` para instalar dependencias del lockfile y regenerar los enlaces de skills.
- **Lectura previa obligatoria:** Antes de escribir código que use un paquete de Expo con skill vinculada (como `expo-sqlite`), listar y leer su skill mediante `bunx @expo/agent-cli@latest skills:list` / `bunx @expo/agent-cli@latest skills:show <nombre>` (o leyendo `.agents/skills/<nombre>/SKILL.md` y sus `references/`).
- **No commitear symlinks generados:** Respetar el bloque `# @generated expo skills start ... end` administrado automáticamente en `.gitignore`.

## Skill de GitHub CLI (`gh`)

Es de **uso obligatorio** contar con la skill oficial de GitHub CLI (`gh`) y seguir sus patrones (`SKILL.md`) al interactuar con GitHub:

- **Instalación (alcance de usuario):**
  ```bash
  gh skill install cli/cli gh --scope user
  ```
  (En modo no interactivo, especificar el agente objetivo con `--agent`, por ejemplo `--agent antigravity-cli`).
- **Alcance habilitado obligatorio:** Usar la skill de `gh` para:
  - **Consultar información de repositorios:** metadatos, ramas, archivos y directorios remotos sin clonar (`gh repo view`, `gh repo read-file`, `gh repo read-dir`).
  - **Investigar Issues y PRs:** listar, inspeccionar comentarios, diffs y estado de revisiones (`gh issue list/view`, `gh pr list/view/diff`, `gh search issues/prs`, y `gh api` para hilos de review).
  - **Buscar código en otros repositorios:** búsquedas cross-repo con `gh search code` pasando cada calificador como token separado (`repo:`, `owner:`, etc.).
  - **Consultar información de GitHub Actions:** workflows, ejecuciones, logs y checks de PR (`gh run list/view`, `gh workflow list`, `gh pr checks`, `gh event listen`).
- **Buenas prácticas de la skill:** Preferir salida estructurada (`--json` + `--jq`), respetar límites de paginación (`-L` / `--paginate`), apuntar explícitamente con `--repo OWNER/REPO` cuando corresponda y recurrir a `gh api` para campos no expuestos en los subcomandos tipados.

## Diseño y UX (una sola pantalla, mínimo scroll)

- **Pantallas sin scroll vertical innecesario:** Toda pantalla principal, formulario, onboarding, panel de control o flujo de cobro debe diseñarse para entrar en **una sola pantalla móvil** (un viewport) con el **menor movimiento de scroll vertical posible** (idealmente sin scroll en pantallas estándar).
- **Dividir en pasos en lugar de apilar:** Cuando un flujo tenga varios bloques (por ejemplo, onboarding o carga guiada), dividirlo en **pasos cortos enfocados (wizard/stepper)** con acciones claras al pie en vez de crear formularios largos scrolleables.
- **Información secundaria bajo demanda:** Mover textos extensos, ayudas detalladas, recordatorios largos o textos legales (como Términos y Condiciones o tablas de referencia) a **modales/sheets** accesibles con un toque, manteniendo la vista principal limpia y compacta.
- **Cuándo sí se permite scroll:** Únicamente en listas dinámicas de longitud variable (ej. catálogo de productos, historial de ventas, listado de fiados) o lectura de documentos largos dentro de un modal, y como respaldo defensivo solo cuando el teclado virtual está abierto o en pantallas muy pequeñas.
- **Estilos con Tailwind CSS (NativeWind v5):** Preferir siempre clases utilitarias de Tailwind CSS mediante `className` (incluyendo variantes `dark:` y estados `active:`) en lugar de escribir hojas `StyleSheet.create(...)` extensas o paletas duplicadas a mano. Reservar la prop `style` únicamente para valores dinámicos en tiempo de ejecución (animaciones con Reanimated, insets o cálculos dinámicos) o propiedades que NativeWind no cubra.
