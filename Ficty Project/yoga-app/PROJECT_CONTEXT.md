# CONTEXTO DEL PROYECTO: yoga-app

> **Archivo optimizado para IA** — Este documento provee contexto estructurado y completo para que cualquier asistente de inteligencia artificial pueda entender, razonar y contribuir al proyecto de forma precisa sin necesidad de explorar el código desde cero.

---

## 🧠 1. Guía Conceptual de Alto Nivel

**ZenFlow** es una aplicación web de yoga y meditación orientada a principiantes. Combina un frontend SPA (Single Page Application) estático con un backend REST ligero construido en Flask.

La app no requiere autenticación, registro ni base de datos. Su objetivo es demostrar la integración de una arquitectura MVC completa en una sola pantalla: el backend expone datos estructurados de posturas y servicios, y el frontend los consume para construir una experiencia interactiva con animaciones Canvas nativas del navegador.

### Flujo principal de la aplicación

```
Usuario abre index.html
        │
        ├─► main.js inicializa todo al DOMContentLoaded
        │       ├─► Hero canvas (partículas flotantes)
        │       ├─► Navbar scroll + hamburger + active links
        │       ├─► fetch GET /api/stretching/routine  ──► StretchingController.initWithData()
        │       ├─► fetch GET /api/services            ──► ServicesController.load()
        │       ├─► Ejercicio de respiración (Canvas animado)
        │       └─► Formulario de contacto (validación client-side)
        │
        └─► Si el backend no responde → datos de fallback integrados en JS
```

### Módulos del sistema

| Módulo | Archivo | Responsabilidad |
|--------|---------|-----------------|
| Backend entry point | `backend/app.py` | Inicializa Flask, CORS, registra blueprints |
| Modelo de datos | `backend/models.py` | Clases `Ejercicio`, `Servicio`, `Rutina`; datos en memoria |
| API Estiramientos | `backend/controllers/stretching_controller.py` | Blueprint `/api/stretching/*` |
| API Servicios | `backend/controllers/services_controller.py` | Blueprint `/api/services/*` |
| Motor de animaciones | `frontend/js/animations.js` | Canvas: stickman por postura, respiración, partículas hero |
| Controlador rutina | `frontend/js/stretching.js` | Renderiza cards, spotlight, temporizador, navegación |
| Controlador servicios | `frontend/js/services.js` | Renderiza tarjetas, filtro por modalidad |
| Orquestador frontend | `frontend/js/main.js` | Inicializa todo, fetch al backend, fallback |
| Estilos | `frontend/css/styles.css` | Mobile-first, custom properties, glassmorphism |
| Vista única | `frontend/index.html` | SPA completa: hero, rutina, respiración, servicios, galería, contacto |

---

## 🕒 2. Línea de Tiempo y Fase Actual

- **Momento de creación:** Julio de 2026
- **Fase actual:** MVP funcional completado — fase de refinamiento y extensión de features

### Hitos completados

- [x] Arquitectura MVC definida (backend Flask + frontend vanilla JS)
- [x] Modelos de datos: `Ejercicio`, `Servicio`, `Rutina`
- [x] API REST: 7 endpoints documentados
- [x] Motor de animaciones Canvas: 8 posturas de yoga dibujadas como stickman
- [x] Rutina interactiva con temporizador, navegación y spotlight
- [x] Ejercicio de respiración animado (ciclo inhala/exhala 8s)
- [x] Sección de servicios con filtro por modalidad
- [x] Sistema de fallback — app funciona sin backend activo
- [x] Paleta pastel verde menta / lavanda implementada con design tokens CSS
- [x] Accesibilidad: atributos ARIA, `focus-visible`, `prefers-reduced-motion`
- [x] Responsive: mobile-first con breakpoints 640px y 900px

### Pendiente / próximos pasos sugeridos

- [ ] Persistencia de datos con base de datos (SQLite o PostgreSQL)
- [ ] Endpoint POST `/api/contact` para procesar el formulario
- [ ] Sistema de autenticación básico (registro/login de usuarios)
- [ ] Más rutinas: intermedio y avanzado
- [ ] Progreso del usuario (sesiones completadas, racha diaria)
- [ ] Modo oscuro

---

## 🎯 3. Problema que Resuelve

### Dolor de mercado

Las personas que quieren iniciarse en el yoga enfrentan tres barreras principales:

1. **Fragmentación del contenido** — los recursos están dispersos en YouTube, apps de pago, PDFs y sitios web sin estructura coherente.
2. **Falta de guía visual accesible** — los videos requieren parar y rebobinar; las imágenes estáticas no transmiten la dinámica de las posturas.
3. **Costo de entrada alto** — las apps premium (Calm, Headspace, Down Dog) oscilan entre $10–$70/mes, lo que disuade a principiantes indecisos.

### Qué resuelve ZenFlow

- Centraliza en una sola pantalla: rutina guiada, ejercicio de respiración, catálogo de servicios y contacto con el instructor.
- Provee representaciones visuales animadas (stickman Canvas) de cada postura, sin depender de imágenes externas ni videos.
- El temporizador por postura elimina la necesidad de mirar el reloj, permitiendo foco total en la práctica.
- La animación de respiración actúa como un "metronomo visual" que sincroniza la respiración sin texto ni audio.
- Funciona completamente offline (sin backend activo) gracias al sistema de fallback, reduciendo fricción técnica.

### Ineficiencia técnica que corrige

El proyecto demuestra cómo construir una app web interactiva de alto valor perceptivo usando exclusivamente tecnologías nativas (HTML, CSS, JavaScript vanilla, Python) sin frameworks de frontend — eliminando dependencias de npm, bundles y complejidad de build.

---

## 👥 4. Audiencia y Público Objetivo

### Usuario final

| Perfil | Descripción |
|--------|-------------|
| **Principiante absoluto** | Persona de 20–45 años sin experiencia previa en yoga, busca una entrada accesible y sin intimidación |
| **Practicante esporádico** | Alguien que practica yoga ocasionalmente y quiere una herramienta de referencia rápida para rutinas matutinas |
| **Persona con estrés / sedentarismo** | Trabajador de oficina que busca microrutinas de 6–10 minutos para incorporar en su día |

### Perfil demográfico típico

- Género: principalmente femenino (mercado objetivo del yoga online), aunque la app es inclusiva en lenguaje y diseño
- Dispositivos: mobile-first (la mayoría del tráfico yoga/wellness viene de smartphone)
- Conocimiento técnico: bajo — no se asume familiaridad con apps complejas
- Idioma: español latinoamericano

### Stakeholders del proyecto

| Rol | Interés |
|-----|---------|
| **Instructor de yoga** | Mostrar su catálogo de servicios, captar leads a través del formulario de contacto |
| **Desarrollador (tú)** | Proyecto de portafolio que demuestra fullstack (Flask + JS vanilla), MVC, Canvas API, diseño UI |
| **Estudiantes / colaboradores** | Código con arquitectura clara, bien comentado, útil como referencia o punto de partida |

---

## 🏗️ 5. Stack Técnico Completo

> Esta sección es especialmente útil para que la IA entienda los límites del entorno tecnológico.

### Backend
| Tecnología | Versión | Rol |
|-----------|---------|-----|
| Python | 3.11+ | Lenguaje del servidor |
| Flask | 3.0.3 | Framework web REST |
| Flask-CORS | 4.0.1 | Headers CORS para dev local |

- **Sin ORM, sin base de datos** — todos los datos viven en `models.py` como listas en memoria
- **Sin autenticación** — todos los endpoints son públicos
- Puerto por defecto: `5000`

### Frontend
| Tecnología | Rol |
|-----------|-----|
| HTML5 semántico | Estructura SPA única |
| CSS3 custom properties | Design tokens, mobile-first, glassmorphism |
| JavaScript ES2022 vanilla | Sin frameworks, sin npm |
| Canvas 2D API | Animaciones de posturas, respiración, partículas |
| Fetch API | Comunicación con el backend |
| IntersectionObserver API | Active nav links |

- Servido por **Apache (XAMPP)** en desarrollo local
- No requiere build step ni bundler

### Diseño
| Token CSS | Valor | Descripción |
|-----------|-------|-------------|
| `--color-primary` | `#9FD4A3` | Verde menta principal |
| `--color-secondary` | `#C3A9DC` | Lavanda pastel |
| `--color-accent` | `#B0DECE` | Aqua mint |
| `--color-bg` | `#F5F0FC` | Fondo lavanda muy claro |
| `--color-text` | `#3E3A5C` | Texto púrpura oscuro |
| `--font-display` | Playfair Display | Títulos (serif elegante) |
| `--font-body` | Nunito | Cuerpo (sans-serif amigable) |

---

## 🔌 6. API Reference Rápida

Base URL en desarrollo: `http://localhost:5000`

```
GET  /                                → Health check + endpoints disponibles
GET  /api/stretching/routine          → Rutina completa { id, nombre, nivel, duracion_total, ejercicios[] }
GET  /api/stretching/exercises        → Array de ejercicios
GET  /api/stretching/exercises/<id>   → Ejercicio por ID
GET  /api/services                    → Array de servicios (acepta ?modalidad=online|presencial|híbrido)
GET  /api/services/<id>               → Servicio por ID
GET  /api/services/modalidades        → Array de modalidades únicas disponibles
```

### Estructura de un Ejercicio

```json
{
  "id": 1,
  "nombre": "Mountain Pose",
  "descripcion": "...",
  "duracion": 30,
  "beneficios": ["Mejora la postura", "Fortalece las piernas", "Aumenta la concentración"],
  "nivel": "principiante",
  "pose_key": "mountain"
}
```

### pose_key válidos para el motor de animaciones

`mountain` | `forward_fold` | `cat_cow` | `childs_pose` | `seated_twist` | `warrior_i` | `tree_pose` | `downward_dog`

### Estructura de un Servicio

```json
{
  "id": 1,
  "nombre": "Clases Online en Vivo",
  "descripcion": "...",
  "precio": "$15/clase",
  "icono": "🧘",
  "duracion_sesion": "60 min",
  "modalidad": "online"
}
```

---

## ⚠️ 7. Decisiones de Diseño y Restricciones Conocidas

| Decisión | Razón | Consecuencia |
|----------|-------|-------------|
| Sin base de datos | Simplicidad del MVP, proyecto de portafolio | No hay persistencia; reinicar el servidor resetea cualquier cambio de datos |
| Datos duplicados en fallback JS | Resiliencia — app funciona sin backend | Si se actualizan datos en `models.py`, hay que actualizar manualmente `getFallbackRoutine()` en `main.js` y `_getFallbackData()` en `services.js` |
| Sin endpoint POST /contact | MVP sin backend de emails | El formulario simula el éxito en el cliente; ningún mensaje llega realmente |
| JavaScript vanilla sin bundler | Cero dependencias, máxima legibilidad | No hay tree-shaking; a escala el script crecería sin modularización nativa |
| Canvas API para animaciones | Sin dependencias de librerías de animación | Las posturas son stickman minimalistas, no figuras realistas |
| CORS abierto (`"*"`) | Facilidad en desarrollo local | Debe restringirse a dominio específico antes de producción |

---

## 📁 8. Árbol de Archivos Completo

```
yoga-app/
├── README.md                              ← Documentación de usuario
├── PROJECT_CONTEXT.md                     ← Este archivo (contexto para IA)
│
├── backend/
│   ├── app.py                             ← Flask entry point, CORS, blueprints
│   ├── models.py                          ← Clases Ejercicio / Servicio / Rutina + datos
│   ├── requirements.txt                   ← flask==3.0.3, flask-cors==4.0.1
│   └── controllers/
│       ├── __init__.py                    ← Expone stretching_bp, services_bp
│       ├── stretching_controller.py       ← /api/stretching/* (3 endpoints)
│       └── services_controller.py         ← /api/services/* (3 endpoints)
│
└── frontend/
    ├── index.html                         ← SPA única, 7 secciones
    ├── css/
    │   └── styles.css                     ← ~980 líneas, 22 secciones
    └── js/
        ├── animations.js                  ← AnimationEngine class (canvas)
        ├── stretching.js                  ← StretchingController class
        ├── services.js                    ← ServicesController class
        └── main.js                        ← Orquestador, fetch, fallback
```
