# SaludWeb SaaS — Prototipo funcional (Patrón Flux)

Prototipo del Front-End de SaludWeb SaaS que implementa el patrón **Flux**
descrito en la Entrega 2 (Unidad 3 — Arquitectura Front-End). Incluye los
módulos: **Inicio de sesión**, **Agenda**, **Historia clínica** (antecedentes,
consulta y procedimientos, con modales para llamar al paciente admitido y al
profesional), **Servicios CUPS**, **Contratación** (con modal para agregar
servicios CUPS al contrato), **Profesionales**, **Admisión de usuarios** (con
modal para llamar la EAPB junto con su contrato), **Facturación** y **RIPS**.

## ¿Necesita el backend Flask?

**No.** La capa de Servicios (`src/services/*.ts`) simula las llamadas HTTP
con datos en memoria y una latencia artificial (`setTimeout`), replicando la
forma que tendría una llamada real (`fetch` a un endpoint Flask). Esto permite
ejecutar y grabar el prototipo sin tener el backend levantado. El día que el
backend exista, solo se reemplaza el contenido de esos archivos por `fetch()`
reales — el resto de la arquitectura (acciones, dispatcher, stores, vistas)
no cambia.

## Despliegue en GitHub Pages

El proyecto ya viene configurado para exportarse como sitio estático
(`output: "export"` en `next.config.js`) y publicarse automáticamente con
GitHub Actions (`.github/workflows/deploy.yml`). Pasos:

### 1. Ajustar el nombre del repositorio en `next.config.js`
Abre `next.config.js` y pon el nombre EXACTO de tu repositorio de GitHub en
la constante `NOMBRE_REPO` (por ejemplo, si tu repo es
`github.com/tu-usuario/saludweb-flux`, escribe `"saludweb-flux"`). Esto es
necesario porque GitHub Pages de proyecto sirve el sitio en
`https://tu-usuario.github.io/NOMBRE_REPO/`, y Next.js necesita saber ese
prefijo para que las rutas y los archivos `_next/...` carguen bien.

### 2. Subir el proyecto a GitHub
```bash
cd saludweb-prototype
git init
git add .
git commit -m "feat: prototipo Flux SaludWeb SaaS"
git branch -M main
git remote add origin https://github.com/tu-usuario/NOMBRE_REPO.git
git push -u origin main
```

### 3. Activar GitHub Pages con "GitHub Actions" como origen
En GitHub: **Settings → Pages → Build and deployment → Source**, selecciona
**"GitHub Actions"** (no "Deploy from a branch"). No hace falta crear nada
más: el workflow ya está en `.github/workflows/deploy.yml`.

### 4. Verificar el despliegue
Ve a la pestaña **Actions** de tu repositorio: al hacer push a `main` se
dispara automáticamente el workflow **"Desplegar en GitHub Pages"**, que:
1. Instala dependencias (`npm ci`).
2. Compila el proyecto (`npm run build`), generando el sitio estático en `/out`.
3. Agrega un archivo `.nojekyll` (necesario porque GitHub Pages usa Jekyll
   por defecto, y Jekyll ignora carpetas que empiezan con guion bajo como
   `_next`, donde Next.js pone su JS/CSS — sin este archivo el sitio se ve
   sin estilos).
4. Publica el contenido de `/out` en GitHub Pages.

Cuando el workflow termine (ícono verde ✓), tu sitio queda disponible en:
```
https://tu-usuario.github.io/NOMBRE_REPO/
```

### Notas importantes para este prototipo

- **El estado sigue viviendo en memoria** (ver sección "Nota sobre la
  sesión" más abajo): cada vez que alguien abre el sitio o recarga la
  página, los datos vuelven a los valores de ejemplo (`admin/admin123`,
  etc.). Esto es normal y esperado para una demo sin backend.
- Cualquier cambio posterior en el código requiere un nuevo `git push` a
  `main` — el workflow se ejecuta automáticamente en cada push, no hay que
  repetir los pasos 3 y 4.
- Si prefieres publicar en la raíz de tu usuario (`tu-usuario.github.io`,
  sin subcarpeta), el repositorio debe llamarse exactamente
  `tu-usuario.github.io` y debes dejar `NOMBRE_REPO = ""` en
  `next.config.js`.

## Control de versiones

El proyecto incluye `.gitignore` con las exclusiones típicas de un proyecto
Next.js + TypeScript: `node_modules/`, `.next/` y `/out/` (build), `.env*`
(variables de entorno/credenciales), logs, `*.tsbuildinfo`, carpetas de
editor (`.vscode/`, `.idea/`) y archivos del sistema operativo (`.DS_Store`,
`Thumbs.db`). Esto evita subir al repositorio archivos generados o locales
que no aportan al código fuente — justo lo que pide el criterio de
"repositorio de código fuente documentado" de la rúbrica. Los comandos de
`git init` / `git push` están en la sección **Despliegue en GitHub Pages**
de arriba.

## Cómo ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`. Usuarios de prueba:

| Usuario     | Contraseña   | Rol            |
|-------------|--------------|----------------|
| admin       | admin123     | administrador  |
| facturador  | factura123   | facturador     |

## Mapeo con la arquitectura del documento

| Capa (documento Entrega 2) | Carpeta en el código                     |
|-----------------------------|-------------------------------------------|
| Dispatcher                  | `src/dispatcher.ts`                       |
| Acciones                    | `src/actions/*.ts`                        |
| Store (por dominio)         | `src/stores/*.ts`                         |
| Servicios (API/REST)        | `src/services/*.ts`                       |
| Vista                       | `src/app/**/page.tsx` + `src/components/` |

Cada módulo replica el mismo flujo unidireccional:

```
Vista → Acción → Dispatcher → Store → Vista actualizada
```

Por ejemplo, en Servicios CUPS: el formulario dispara `crearServicioCUPS()`
(acción) → la acción llama a `crearServicioCUPSAPI()` (servicio simulado) →
al recibir la respuesta, despacha `{ type: "CUPS_SERVICIO_CREADO" }` a través
del `dispatcher` → el `cupsStore` actualiza su lista → la vista se
re-renderiza automáticamente porque está suscrita al store con `useStore`.

## Estructura

```
src/
  dispatcher.ts            # punto único de despacho de acciones
  useStore.ts               # hook de conveniencia (React <-> store)
  services/                 # capa de datos simulada (reemplazable por fetch a Flask)
  stores/                   # un store por dominio funcional
  actions/                  # creadores de acciones (llaman al servicio y despachan)
  components/                # NavBar y RutaProtegida (guard de sesión)
  app/
    login/                  # Inicio de sesión
    dashboard/              # Panel general
    agenda/                 # Agenda de citas
    historia-clinica/       # Historia clínica (wizard: antecedentes -> consulta -> procedimientos)
    cups/                   # Configuración > Servicios CUPS
    contratos/              # Configuración > Contratación
    profesionales/          # Configuración > Profesionales
    admisiones/             # Gestión administrativa > Admisión de usuarios
    facturacion/            # Gestión administrativa > Facturación
    rips/                   # Cumplimiento normativo > Exportación de RIPS
```

## Facturación y RIPS (módulos planteados en esta iteración)

- **Facturación** (`/facturacion`): registra una factura seleccionando
  paciente y servicios CUPS prestados (mismo modal de selección que
  Contratación); calcula subtotal, permite aplicar descuentos y muestra el
  total. Cada factura tiene un `estadoDian` (`pendiente` → `enviada`) y un
  botón "Facturar (enviar a DIAN)" que dispara `enviarFacturaDian()`.
- **RIPS** (`/rips`): genera una exportación de RIPS para una EAPB
  (seleccionable con el mismo patrón de modal que en Admisiones) y un rango
  de fechas. Cada exportación queda en estado `en_proceso` y, tras un
  procesamiento simulado en segundo plano, pasa a `completado` — esto
  demuestra un flujo Flux **asíncrono**: la acción despacha un primer estado
  de inmediato y, cuando el "backend" simulado termina, despacha una segunda
  actualización sin bloquear al usuario.
- **Conexión entre módulos sin acoplamiento directo**: en la tabla de
  Facturación, el botón "Generar RIPS" de cada fila llama a
  `generarRips()` (la acción del módulo RIPS) directamente desde la Vista de
  Facturación. Ninguno de los dos stores conoce al otro — ambos solo
  dependen del `dispatcher` compartido, que es el punto único de
  coordinación entre dominios.

Ambos módulos quedan **planteados y funcionales** sobre datos simulados;
son el punto de partida para conectarlos con los endpoints reales de
facturación electrónica y RIPS del backend Flask cuando estén disponibles.

## Interfaz (menú lateral colapsable, según el wireframe de la Actividad 1)

El layout replica el wireframe del Dashboard: barra superior azul con marca
y sesión (`Header.tsx`), y menú lateral izquierdo con las secciones del
sistema (`Sidebar.tsx`). El botón ☰ del header colapsa el menú a solo
íconos, dejando más espacio al contenido — útil en pantallas angostas o
cuando el usuario quiere concentrarse en un módulo. Ambos se combinan en
`AppShell.tsx`, que envuelve el contenido de cada página protegida.

```
┌──────────────────────────────────────────────┐
│ ☰  🩺 SaludWeb SaaS      IPS: ...   👤 Salir  │  Header
├────────────┬───────────────────────────────────┤
│ 🏠 Panel   │                                   │
│ 📅 Agenda  │           Contenido               │  Sidebar + main
│ 📋 Historia│           del módulo              │
│ 🧾 CUPS    │                                   │
│ ...        │                                   │
└────────────┴───────────────────────────────────┘
```

## Modal de servicios en Contratación

En `/contratos`, el botón "Agregar servicios al contrato" abre un modal con
casillas de verificación que lista los servicios CUPS existentes
(`cupsStore`). Los servicios elegidos aparecen como chips removibles debajo
del formulario y, al guardar, se concatenan en `serviciosCubiertos`. Esto
evita escribir servicios a mano y evita inconsistencias con el catálogo
real de CUPS — mismo principio de reutilización de stores ya aplicado en
Admisiones e Historia Clínica.

## Ajustes de usabilidad de esta iteración

- **Ícono de Admisiones**: se cambió el emoji de personal médico por
  **👤➕** (usuario + signo de más), más acorde a "admitir/agregar un
  paciente nuevo" que a personal clínico.
- **Scroll en las grillas**: todas las tablas (Agenda, Historia Clínica,
  Servicios CUPS, Contratación, Profesionales, Admisiones, Facturación,
  RIPS) están envueltas en un contenedor con `maxHeight` y
  `overflowY: auto`, para que al crecer el listado se desplace dentro de su
  propio recuadro en vez de estirar la página indefinidamente.
- **Info del contrato en Admisiones**: el detalle del contrato asociado a la
  EAPB seleccionada ya no se superpone al formulario ni a la tabla — se
  muestra en una tarjeta propia (fondo azul claro) con su propio margen,
  entre el formulario y el listado.

## Modales de búsqueda (componente `Modal`)

`src/components/Modal.tsx` es un modal genérico reutilizado en dos módulos:

- **Admisiones**: el botón "Buscar EAPB / contrato" abre un modal que lista
  los contratos del `contratosStore`; al seleccionar uno, se autocompleta el
  campo EAPB y se muestra el detalle del contrato (servicios cubiertos y
  vigencia) debajo del formulario.
- **Historia clínica**: al iniciar una atención, los botones "Buscar
  paciente" y "Buscar profesional" abren modales que listan, respectivamente,
  los pacientes ya admitidos (`admisionesStore`) y los profesionales
  registrados (`profesionalesStore`). Esto evita reescribir el nombre y
  reduce errores de digitación, y de paso demuestra cómo un mismo store
  (Admisiones, Profesionales) puede ser consumido por otro módulo (Historia
  Clínica) sin acoplarlos directamente: ambos solo dependen del dispatcher
  compartido.

## Módulo de Historia Clínica (Ley de Miller)

El registro de una atención se divide en tres pasos —Antecedentes, Consulta y
Procedimientos— con indicador de progreso, siguiendo la Ley de Miller
aplicada en la Actividad 1 (fragmentar formularios largos para no saturar la
memoria de trabajo del usuario). El estado del paso actual y de la atención
activa vive en `historiaClinicaStore`; cada "Siguiente" dispara una acción
distinta (`HISTORIA_ANTECEDENTES_GUARDADOS`, `HISTORIA_CONSULTA_GUARDADA`,
`HISTORIA_PROCEDIMIENTO_AGREGADO`) que avanza el wizard sin perder los datos
de los pasos anteriores.

## Nota sobre la sesión

El estado de sesión vive en memoria (`sesionStore`), por lo que se reinicia
al recargar la página — es suficiente para demostrar el patrón en el video.
Si se requiere persistencia entre recargas, se podría añadir `localStorage`
en `servicioSesion.ts` sin tocar el resto de la arquitectura.
