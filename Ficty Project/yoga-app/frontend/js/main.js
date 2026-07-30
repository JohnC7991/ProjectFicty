/**
 * main.js — Punto de entrada del frontend (MVC: Controlador principal)
 * =====================================================================
 * Responsabilidades:
 *   - Inicializar el motor de animaciones (hero canvas, breath canvas)
 *   - Comportamiento del navbar (scroll, mobile toggle, active links)
 *   - Cargar la rutina de estiramientos desde el backend
 *   - Cargar los servicios desde el backend
 *   - Controlar el ejercicio de respiración
 *   - Manejar el formulario de contacto
 *
 * Depende de: animations.js, stretching.js, services.js
 * (todos deben cargarse antes en el HTML)
 */

'use strict';

// ═══════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════

const API_BASE = 'http://localhost:5000';

// ═══════════════════════════════════════════════════════════
// PUNTO DE ENTRADA
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initNavbar();
  initBreathing();
  loadRoutine();
  loadServices();
  initContactForm();
});

// ═══════════════════════════════════════════════════════════
// HERO — partículas flotantes en el canvas del hero
// ═══════════════════════════════════════════════════════════

/**
 * initHeroCanvas — conecta el canvas del hero al motor de animaciones.
 * Las partículas flotantes se inicializan y animan automáticamente.
 */
function initHeroCanvas() {
  const heroCanvas = document.getElementById('heroCanvas');
  if (!heroCanvas) return;

  // El motor de animaciones gestiona el resize y el loop interno
  window.animationEngine.setHeroCanvas(heroCanvas);
}

// ═══════════════════════════════════════════════════════════
// NAVBAR — scroll, hamburger, active links
// ═══════════════════════════════════════════════════════════

/**
 * initNavbar — configura todos los comportamientos del navbar:
 *   1. Clase 'scrolled' al hacer scroll
 *   2. Menú hamburger en mobile
 *   3. Link activo según la sección visible
 */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');
  const navLinks  = document.querySelectorAll('.nav-link[data-section]');

  if (!navbar) return;

  // --- 1. Clase scrolled ---
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial

  // --- 2. Hamburger toggle ---
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });

    // Cierra el menú al hacer clic en cualquier link
    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menú');
      });
    });

    // Cierra el menú al hacer clic fuera de él
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- 3. Link activo por IntersectionObserver ---
  const sections = document.querySelectorAll('section[id]');

  if (sections.length > 0 && navLinks.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle(
                'active',
                link.dataset.section === entry.target.id
              );
            });
          }
        });
      },
      { rootMargin: '-35% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

// ═══════════════════════════════════════════════════════════
// RUTINA DE ESTIRAMIENTOS — fetch + controlador
// ═══════════════════════════════════════════════════════════

/**
 * loadRoutine — obtiene la rutina desde el backend y la pasa
 * al StretchingController para que inicialice la UI.
 * Si el backend no responde, muestra un fallback con datos locales.
 */
async function loadRoutine() {
  // El controlador de estiramientos usa el motor de animaciones global
  const controller = new window.StretchingController(window.animationEngine);

  try {
    const res = await fetch(`${API_BASE}/api/stretching/routine`);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();

    if (!json.success) throw new Error(json.error || 'Error en el servidor');

    controller.initWithData(json.data);

  } catch (err) {
    console.warn('Backend no disponible para rutina, usando datos locales:', err.message);

    // Fallback con los datos estáticos (misma estructura que la API)
    controller.initWithData(getFallbackRoutine());
    controller.showError();
  }
}

/**
 * getFallbackRoutine — retorna datos estáticos de la rutina
 * cuando el backend no está disponible.
 * @returns {Object}
 */
function getFallbackRoutine() {
  return {
    id: 1,
    nombre: 'Rutina Matutina para Principiantes',
    nivel: 'principiante',
    descripcion: 'Una rutina suave de 8 posturas para comenzar el día con energía y claridad mental.',
    duracion_total: 360,
    ejercicios: [
      {
        id: 1, nombre: 'Mountain Pose', pose_key: 'mountain', duracion: 30,
        descripcion: 'Párate erguido con los pies juntos, brazos a los lados y la mirada al frente. Es la postura base del yoga de pie.',
        beneficios: ['Mejora la postura', 'Fortalece las piernas', 'Aumenta la concentración'],
        nivel: 'principiante',
      },
      {
        id: 2, nombre: 'Forward Fold', pose_key: 'forward_fold', duracion: 45,
        descripcion: 'Exhala e inclínate hacia adelante desde las caderas, dejando caer el torso sobre las piernas.',
        beneficios: ['Estira la columna', 'Alivia tensión en la nuca', 'Mejora la circulación'],
        nivel: 'principiante',
      },
      {
        id: 3, nombre: 'Cat-Cow', pose_key: 'cat_cow', duracion: 60,
        descripcion: 'A cuatro patas, alterna entre arquear la espalda hacia el techo (Cat) y hundirla hacia el suelo (Cow).',
        beneficios: ['Moviliza la columna', 'Alivia dolor lumbar', 'Mejora la respiración'],
        nivel: 'principiante',
      },
      {
        id: 4, nombre: "Child's Pose", pose_key: 'childs_pose', duracion: 60,
        descripcion: 'Arrodíllate, siéntate sobre los talones y estira los brazos al frente mientras bajas el torso.',
        beneficios: ['Relaja la espalda baja', 'Estira caderas y muslos', 'Calma el sistema nervioso'],
        nivel: 'principiante',
      },
      {
        id: 5, nombre: 'Seated Twist', pose_key: 'seated_twist', duracion: 45,
        descripcion: 'Siéntate con las piernas extendidas, dobla una rodilla y gira el torso hacia el lado de la rodilla doblada.',
        beneficios: ['Desintoxica órganos internos', 'Mejora la digestión', 'Estira la columna'],
        nivel: 'principiante',
      },
      {
        id: 6, nombre: 'Warrior I', pose_key: 'warrior_i', duracion: 45,
        descripcion: 'Da un gran paso hacia adelante, dobla esa rodilla a 90° y estira los brazos hacia arriba.',
        beneficios: ['Fortalece piernas y glúteos', 'Abre el pecho', 'Mejora el equilibrio'],
        nivel: 'principiante',
      },
      {
        id: 7, nombre: 'Tree Pose', pose_key: 'tree_pose', duracion: 30,
        descripcion: 'Párate sobre una pierna y coloca el pie de la otra sobre el muslo. Une las palmas frente al pecho.',
        beneficios: ['Mejora el equilibrio', 'Fortalece el core', 'Aumenta la concentración'],
        nivel: 'principiante',
      },
      {
        id: 8, nombre: 'Downward Dog', pose_key: 'downward_dog', duracion: 45,
        descripcion: 'Desde cuatro patas, levanta las caderas hacia el techo formando una V invertida.',
        beneficios: ['Estira isquiotibiales', 'Fortalece brazos y hombros', 'Energiza el cuerpo'],
        nivel: 'principiante',
      },
    ],
  };
}

// ═══════════════════════════════════════════════════════════
// SERVICIOS — fetch + controlador
// ═══════════════════════════════════════════════════════════

/**
 * loadServices — instancia el controlador de servicios y dispara la carga.
 * El controlador gestiona internamente el fallback y los filtros.
 */
function loadServices() {
  const controller = new window.ServicesController();
  controller.load();
}

// ═══════════════════════════════════════════════════════════
// EJERCICIO DE RESPIRACIÓN
// ═══════════════════════════════════════════════════════════

/**
 * initBreathing — configura el canvas de respiración y el botón
 * de inicio/parada de la animación guiada.
 */
function initBreathing() {
  const breathCanvas      = document.getElementById('breathCanvas');
  const breathBtn         = document.getElementById('breathBtn');
  const breathInstruction = document.getElementById('breathInstruction');

  if (!breathCanvas || !breathBtn) return;

  // Registra el canvas en el motor de animaciones
  window.animationEngine.setBreathCanvas(breathCanvas);

  let breathActive = false;

  breathBtn.addEventListener('click', () => {
    if (breathActive) {
      // Detener
      window.animationEngine.stopBreathAnimation();
      breathBtn.textContent       = 'Comenzar respiración';
      breathInstruction.textContent = 'Presiona para comenzar';
      breathActive = false;
    } else {
      // Iniciar
      window.animationEngine.startBreathAnimation((phase) => {
        if (breathInstruction) breathInstruction.textContent = phase;
      });
      breathBtn.textContent = 'Detener respiración';
      breathActive = true;
    }
  });
}

// ═══════════════════════════════════════════════════════════
// FORMULARIO DE CONTACTO
// ═══════════════════════════════════════════════════════════

/**
 * initContactForm — valida y simula el envío del formulario de contacto.
 * No hace llamada real al backend (no existe endpoint de contacto).
 */
function initContactForm() {
  const form       = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl    = document.getElementById('contactName');
    const emailEl   = document.getElementById('contactEmail');
    const messageEl = document.getElementById('contactMessage');

    // Limpiar estados de error anteriores
    [nameEl, emailEl, messageEl].forEach((el) => {
      el?.classList.remove('input-error');
    });

    let isValid = true;

    // Validación: nombre
    if (!nameEl?.value.trim()) {
      nameEl?.classList.add('input-error');
      isValid = false;
    }

    // Validación: email (HTML5 validity + vacío)
    if (!emailEl?.value.trim() || !emailEl.validity.valid) {
      emailEl?.classList.add('input-error');
      isValid = false;
    }

    // Validación: mensaje
    if (!messageEl?.value.trim()) {
      messageEl?.classList.add('input-error');
      isValid = false;
    }

    if (!isValid) {
      // Hace foco en el primer campo inválido para accesibilidad
      form.querySelector('.input-error')?.focus();
      return;
    }

    // Éxito: muestra mensaje y resetea el formulario
    if (successMsg) {
      successMsg.removeAttribute('hidden');
      // Oculta el mensaje después de 5 segundos
      setTimeout(() => successMsg.setAttribute('hidden', ''), 5000);
    }

    form.reset();
  });
}
