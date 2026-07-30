# 🌿 ZenFlow Yoga App

Aplicación web de yoga y meditación para principiantes. Combina un backend REST con Flask y un frontend estático con animaciones Canvas, diseñada con una paleta pastel de verde menta y morado lavanda.

---

## Estructura del proyecto

```
yoga-app/
├── backend/
│   ├── app.py                        # Servidor Flask — punto de entrada
│   ├── models.py                     # Modelos de datos (Ejercicio, Servicio, Rutina)
│   ├── requirements.txt              # Dependencias Python
│   └── controllers/
│       ├── __init__.py               # Expone los blueprints
│       ├── stretching_controller.py  # Rutas /api/stretching/*
│       └── services_controller.py    # Rutas /api/services/*
│
└── frontend/
    ├── index.html                    # SPA — única página HTML
    ├── css/
    │   └── styles.css                # Estilos globales (mobile-first, custom properties)
    └── js/
        ├── animations.js             # Motor de animaciones Canvas (posturas + respiración + partículas)
        ├── stretching.js             # Controlador de la rutina de ejercicios
        ├── services.js               # Controlador de la sección de servicios
        └── main.js                   # Punto de entrada — inicializa todo
```

---

## Funcionalidades

### Frontend
- **Hero animado** — partículas flotantes sobre imagen de fondo con overlay pastel
- **Rutina de estiramientos** — 8 posturas con stickman animado en Canvas, temporizador por ejercicio y navegación anterior/siguiente
- **Ejercicio de respiración** — círculo expansivo animado con guía inhala/exhala
- **Sección de servicios** — tarjetas con filtro por modalidad (online, presencial, híbrido)
- **Galería de inspiración** — grid responsive con imágenes de Unsplash
- **Formulario de contacto** — validación client-side con feedback visual
- **Navbar adaptativo** — scroll behavior, menú hamburger en mobile, link activo por sección

### Backend (Flask)
- API REST con datos en memoria (sin base de datos)
- CORS habilitado para desarrollo local
- Datos de fallback integrados en el JS — la app funciona aunque Flask no esté corriendo

---

## Endpoints de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Health check — info general de la API |
| GET | `/api/stretching/routine` | Rutina completa con todos los ejercicios |
| GET | `/api/stretching/exercises` | Lista de ejercicios |
| GET | `/api/stretching/exercises/<id>` | Ejercicio por ID |
| GET | `/api/services` | Lista de servicios (acepta `?modalidad=online`) |
| GET | `/api/services/<id>` | Servicio por ID |
| GET | `/api/services/modalidades` | Modalidades únicas disponibles |

---

## Instalación y uso

### Requisitos previos
- [XAMPP](https://www.apachefriends.org/) (para servir el frontend por Apache)
- [Python 3.11+](https://www.python.org/downloads/) con pip

### 1. Frontend

Coloca la carpeta `yoga-app` dentro de `C:\xampp\htdocs\` y abre Apache desde el panel de XAMPP.

Luego accede en el navegador:
```
http://localhost/Ficty Project/yoga-app/frontend/index.html
```

> El frontend funciona con datos de fallback aunque el backend no esté corriendo.

### 2. Backend (opcional)

Abre una terminal en la carpeta `backend`:

```bash
pip install -r requirements.txt
python app.py
```

El servidor quedará disponible en `http://localhost:5000`.

---

## Diseño visual

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-primary` | `#9FD4A3` | Verde menta — botones, badges, acentos |
| `--color-secondary` | `#C3A9DC` | Lavanda pastel — títulos secundarios, timer |
| `--color-accent` | `#B0DECE` | Aqua mint — gradientes, canvas |
| `--color-bg` | `#F5F0FC` | Fondo general lavanda muy claro |
| `--color-text` | `#3E3A5C` | Texto — púrpura oscuro |

- Glassmorphism en tarjetas (`backdrop-filter: blur`)
- Tipografía: **Playfair Display** (títulos) + **Nunito** (cuerpo)
- Mobile-first con breakpoints en 640px y 900px

---

## Arquitectura

El proyecto sigue el patrón **MVC**:

- **Model** — `models.py` define las clases `Ejercicio`, `Servicio` y `Rutina` con datos en memoria
- **View** — `index.html` + `styles.css` + Canvas en `animations.js`
- **Controller** — `stretching_controller.py` y `services_controller.py` en el backend; `stretching.js`, `services.js` y `main.js` en el frontend

---

## Dependencias

### Backend
```
flask==3.0.3
flask-cors==4.0.1
```

### Frontend
- Sin dependencias npm — JavaScript vanilla puro
- Google Fonts: Playfair Display + Nunito (CDN)
- Imágenes: Unsplash (CDN)

---

## Notas de desarrollo

- El backend no implementa endpoint de contacto — el formulario simula el envío en el cliente
- Las animaciones Canvas respetan `prefers-reduced-motion`
- Todos los componentes interactivos tienen atributos ARIA para accesibilidad
- La app detecta automáticamente si el backend está disponible y usa fallback si no lo está
