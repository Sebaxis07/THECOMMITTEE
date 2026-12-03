<p align="center">
  <img src="src/img/logo-the-committee.png" alt="THE COMMITTEE" width="320" />
</p>

<h1 align="center">THE COMMITTEE</h1>

<p align="center">
  <strong>Simulador 3D Multijugador de Defensa de Título con Comisión Evaluadora IA</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-0.170-000000?logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vitest-53_tests-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>

---

## Acerca del Proyecto

**THE COMMITTEE** es un simulador interactivo 3D en primera y tercera persona diseñado para ensayar defensas de proyecto de título en un auditorio universitario virtual. Permite proyectar diapositivas reales en formato **PDF**, exponer por voz frente a una **comisión evaluadora de 3 profesores impulsados por IA (Fireworks AI)**, ensayar en equipo hasta **8 jugadores en línea** y recibir una **boleta final detallada** con análisis temporal exacto de 5 minutos (`05:00`) y calificación de rango **S–D**.

---

## Características Principales

### Escenarios y Experiencia 3D (Three.js)
- **Menú Principal 3D**: escenario de auditorio con pantalla gigante proyectada, mesa de comisión, 12 butacas, atril, listones de madera, iluminación cinematográfica y rotación interactiva de tu avatar.
- **Hall Universitario Interactivo (Lobby 3D)**: sala de espera explorable en primera persona donde los integrantes caminan, interactúan y ensayan antes de ingresar al auditorio.
- **Auditorio 3D**: proyección real de diapositivas PDF en pantalla gigante, puntero láser sincronizado en red, reacciones en vivo de los 3 profesores y cinemática de ingreso.
- **Editor de Avatar 3D**: personalización en tiempo real de apariencia, vestimenta y accesorios con vista previa y zoom de cámara.

### Modos de Juego
- **Defensa de Título *(Modo Principal)***: ensayo formal con cronómetro oficial de `05:00`, seguimiento por lámina, evaluación progresiva en vivo, ronda de preguntas de la comisión IA e informe final completo.
- **Sandbox**: modo libre con rueda de objetos con física 3D (`[B]`: tomate, zapato, avión, café), rueda de emotes 3D (`[G]`) y evento secreto desbloqueable.
- **Defensa PvP *(Próximamente)***: arquitectura base para partidas competitivas de expositores vs. jueces humanos/IA con Notebook privado.

### Multijugador, Privacidad y Sistema Social
- **Salas Públicas y Privadas (Solo Invitación)**:
  - Las salas **Públicas** aparecen en el explorador en vivo y permiten unión directa.
  - Las salas **Privadas** permanecen ocultas del buscador y el servidor bloquea (`HTTP 403`) cualquier ingreso sin invitación autorizada.
  - El anfitrión puede alternar entre Pública y Privada en tiempo real desde el Lobby.
- **Buscador de Partidas Públicas**: módulo dedicado con búsqueda por nombre/anfitrión/PDF/`#CÓDIGO`, filtros por modo, estado (`En Lobby`), capacidad (`X/8`) y botón de **Partida Rápida**.
- **Panel de Amigos (`Alias#XXXX`)**: registro e inicio de sesión, solicitudes de amistad, bloqueo de usuarios, presencia en línea, invitaciones directas a sala y solicitudes de unión (disponible en el Menú Principal y en el Lobby).
- **Sincronización en Tiempo Real**: Server-Sent Events (SSE) + señalización **WebRTC** para chat de voz entre compañeros.

### IA, Voz y Boletas
- **Comisión Evaluadora IA (Fireworks AI)**:
  - Proxy local en Vite (`/api/fireworks/chat`) que protege la `FIREWORKS_API_KEY` sin exponerla en el navegador.
  - Soporte para modelos optimizados en costo (**DeepSeek V4.1 Flash** y **Qwen 4 Max**) con tope de gasto configurable en USD por sesión.
  - Reconocimiento de voz (STT `es-CL`) y síntesis de voz de profesores (TTS) mediante Web Speech API nativa del navegador (**$0.00**).
- **Biblioteca de Presentaciones PDF**: carga y renderizado local con `pdfjs-dist` y almacenamiento persistente en **IndexedDB**.
- **Sistema de Boletas (`MIS BOLETAS`)**: guardado automático al finalizar cada defensa, actualización al completarse el análisis IA, estadísticas históricas (ensayos, mejor nota, promedio), visor completo de las 8 secciones y exportación a archivo `.txt`.

---

## Controles y Atajos de Teclado

| Contexto | Tecla | Acción |
| --- | --- | --- |
| **Movimiento 3D** | `W` `A` `S` `D` | Desplazarse por el Hall / Auditorio |
| **Interacción** | `E` | Interactuar / Tocar puerta / Avanzar lámina |
| **Presentación** | `Q` / `E` | Lámina anterior / Lámina siguiente |
| **Puntero Láser** | `L` | Activar / desactivar puntero láser |
| **Audio y Voz** | `M` / `N` / `V` | Micrófono dictado / Silenciar profesores / Chat de voz equipo |
| **Lobby 3D** | `R` | Marcar o desmarcar **Estoy Listo** |
| **Lobby 3D (Líder)** | `Enter` | **Iniciar Defensa** cuando todos están listos |
| **Ronda de Preguntas** | `Enter` / `Shift+Enter` | **Enviar Respuesta** (o **Siguiente Pregunta**) / Salto de línea |
| **Transcripción Manual** | `T` | Mostrar u ocultar editor manual durante la exposición |
| **Sandbox** | `B` / `G` | Rueda de objetos 3D / Rueda de emotes 3D |

*(Los controles de movimiento, láser, láminas y audio son personalizables desde el panel **Controles**.)*

---

## Requisitos Previos

- **Node.js** `18+` (recomendado `20+`)
- **npm** `9+`
- Navegador moderno basado en Chromium (**Chrome** o **Edge**) para soporte completo de Web Speech API (micrófono `es-CL` y voces de profesores).
- Clave API de **Fireworks AI** (opcional para probar en modo local/demo, requerida para evaluación IA completa).

---

## Instalación y Uso Local

1. **Clona el repositorio e instala dependencias:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd defensa-3d
   npm install
   ```

2. **Configura las variables de entorno:**
   Copia `.env.example` a `.env` y agrega tu clave de Fireworks AI:
   ```env
   FIREWORKS_API_KEY=fw_tu_clave_aqui
   ```
   > También puedes ingresar una API Key temporal directamente en la configuración de sala sin editar `.env`.

3. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   *(En Windows PowerShell con política restringida de scripts, usa `npm.cmd run dev`.)*

4. **Abre la aplicación en tu navegador:**
   ```
   http://localhost:5179
   ```

---

## Scripts Disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite + middlewares locales (`/api/salas`, `/api/social`, `/api/fireworks/chat`) en el puerto `5179`. |
| `npm run typecheck` | Verifica tipos TypeScript sin emitir archivos (`tsc --noEmit`). |
| `npm run test` | Ejecuta la suite completa de pruebas unitarias con **Vitest** (`16 archivos / 53 tests`). |
| `npm run build` | Valida tipos y genera el bundle de producción optimizado en `dist/`. |
| `npm run preview` | Previsualiza el build de producción localmente. |

---

## Estructura del Proyecto

```text
defensa-3d/
├── index.html                    # Entrada principal de la app
├── landing.html                  # Página promocional standalone
├── vite.config.ts                # Configuración Vite + proxy Fireworks/Salas/Social
├── public/                       # Assets públicos y favicon
└── src/
    ├── App.tsx                   # Orquestador principal de fases y estado
    ├── img/                      # Logo, tarjetas de modo y recursos gráficos
    ├── components/
    │   ├── PantallaBienvenida.tsx        # Login y registro de cuentas sociales
    │   ├── MenuPartidas.tsx              # Menú principal, selector de modos y briefing
    │   ├── BuscadorPartidasPublicas.tsx  # Explorador de partidas públicas con filtros
    │   ├── LobbySala.tsx                 # HUD del lobby interactivo 3D
    │   ├── HudDefensa.tsx                # HUD de exposición, cronómetro y preguntas
    │   ├── ResumenDefensaModal.tsx       # Boleta final de 8 secciones
    │   ├── PanelBoletas.tsx              # Historial, estadísticas y exportación de boletas
    │   ├── PanelProyectos.tsx            # Biblioteca de presentaciones PDF
    │   ├── PanelAmigos.tsx               # Sistema social, amigos e invitaciones
    │   ├── PanelAvatar.tsx               # Editor visual de avatar 3D
    │   └── PanelControles.tsx            # Configuración de teclas y sensibilidad
    ├── scene/
    │   ├── EscenaMenu3D.tsx              # Escena 3D viva del menú principal
    │   ├── escenaMenuDecoracionBuilder.ts# Escenografía 3D (pantalla, butacas, mesa, atril)
    │   ├── Auditorio3D.tsx               # Escena 3D del Hall y Auditorio de defensa
    │   ├── hallUniversitarioBuilder.ts   # Constructor del Hall Universitario interactivo
    │   ├── avatar3dBuilder.ts            # Constructor y animador de avatares 3D
    │   └── juez3dBuilder.ts              # Constructor de profesores evaluadores 3D
    └── lib/
        ├── salasMiddleware.ts / salasCliente.ts / salasTipos.ts   # Motor de salas y privacidad
        ├── socialMiddleware.ts / socialCliente.ts / socialTipos.ts# Cuentas, amigos e invitaciones
        ├── fireworksCliente.ts           # Integración Fireworks AI y control de presupuesto
        ├── pdfLector.ts / proyectosStorage.ts                     # Lector PDF e IndexedDB
        ├── boletasStorage.ts             # Guardado y exportación de boletas
        ├── tiemposDefensa.ts             # Cálculo temporal y distribución 300s
        ├── vozNavegador.ts / vozEquipoWebRtc.ts                   # STT/TTS y voz WebRTC
        └── *.test.ts                     # Pruebas unitarias Vitest
```

---

## Seguridad y Buenas Prácticas

- Nunca subas tu archivo `.env` ni `.social-data.json` con datos reales (asegúrate de mantenerlos en `.gitignore`).
- La clave `FIREWORKS_API_KEY` se consume exclusivamente desde el middleware del servidor en `vite.config.ts` y nunca se incrusta en el código cliente.

---

## Autor

**Sebastián Vásquez**  
*Ingeniero Informático*
