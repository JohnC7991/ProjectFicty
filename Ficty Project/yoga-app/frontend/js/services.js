/**
 * services.js — Controlador de Servicios (MVC: Controlador de Vista)
 * ===================================================================
 * Responsabilidades:
 *   - Obtener servicios del backend via fetch
 *   - Renderizar tarjetas de servicios en el DOM
 *   - Gestionar el filtrado por modalidad
 *
 * Patrón MVC:
 *   - Model: datos recibidos del backend (array de servicios)
 *   - View:  manipulación del DOM (cards, filtros, loading)
 *   - Controller: lógica de filtrado y estado
 */

class ServicesController {
  /**
   * Constructor — inicializa referencias al DOM y conecta los filtros.
   */
  constructor() {
    /** @type {Array} Cache de todos los servicios cargados */
    this._allServices = [];

    /** @type {string} Filtro activo actualmente */
    this._activeFilter = 'all';

    // Referencias al DOM
    this.$grid    = document.getElementById('servicesGrid');
    this.$loading = document.getElementById('servicesLoading');

    this._bindFilters();
  }

  // ═══════════════════════════════════════════════════════════
  // INICIALIZACIÓN
  // ═══════════════════════════════════════════════════════════

  /**
   * _bindFilters — conecta los botones de filtro con su manejador.
   */
  _bindFilters() {
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        // Actualiza estado visual de los botones
        document.querySelectorAll('.filter-btn').forEach((b) =>
          b.classList.remove('active')
        );
        btn.classList.add('active');

        // Aplica el filtro seleccionado
        this._applyFilter(btn.dataset.filter);
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  // CARGA DE DATOS
  // ═══════════════════════════════════════════════════════════

  /**
   * load — obtiene los servicios del backend y renderiza el grid.
   * Si el fetch falla, muestra un mensaje de error en el grid.
   */
  async load() {
    try {
      const res = await fetch('http://localhost:5000/api/services');

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();

      if (!json.success) throw new Error(json.error || 'Error desconocido');

      this._allServices = json.data || [];
      this._applyFilter('all');

    } catch (err) {
      console.warn('Backend no disponible, usando datos locales:', err.message);
      // Fallback: datos estáticos para que la UI siempre muestre contenido
      this._allServices = this._getFallbackData();
      this._applyFilter('all');
    } finally {
      // Siempre ocultamos el spinner al terminar
      this.$loading?.setAttribute('hidden', '');
    }
  }

  // ═══════════════════════════════════════════════════════════
  // FILTRADO
  // ═══════════════════════════════════════════════════════════

  /**
   * _applyFilter — filtra el array de servicios y re-renderiza el grid.
   * @param {string} filter — 'all' | 'online' | 'presencial' | 'híbrido'
   */
  _applyFilter(filter) {
    this._activeFilter = filter;

    const filtered =
      filter === 'all'
        ? this._allServices
        : this._allServices.filter(
            (s) => s.modalidad.toLowerCase() === filter.toLowerCase()
          );

    this._render(filtered);
  }

  // ═══════════════════════════════════════════════════════════
  // RENDERIZADO
  // ═══════════════════════════════════════════════════════════

  /**
   * _render — genera y monta las tarjetas de servicio en el DOM.
   * @param {Array} services — lista de objetos servicio a renderizar
   */
  _render(services) {
    if (!this.$grid) return;

    if (services.length === 0) {
      this.$grid.innerHTML = `
        <p class="services-empty" role="status">
          No hay servicios disponibles para este filtro.
        </p>`;
      return;
    }

    this.$grid.innerHTML = services
      .map((s) => this._buildCard(s))
      .join('');

    // Animación de entrada en cascada para las tarjetas
    this.$grid.querySelectorAll('.service-card').forEach((card, i) => {
      card.style.animationDelay = `${i * 80}ms`;
      card.classList.add('card-enter');
    });
  }

  /**
   * _buildCard — construye el HTML de una tarjeta de servicio.
   * @param {Object} s — objeto servicio del modelo
   * @returns {string} HTML string de la tarjeta
   */
  _buildCard(s) {
    const badgeClass = this._getBadgeClass(s.modalidad);
    const modalidadLabel = this._getModalidadLabel(s.modalidad);

    return `
      <article
        class="service-card"
        role="listitem"
        data-id="${s.id}"
        data-modalidad="${s.modalidad}"
        aria-label="${s.nombre} – ${s.modalidad}"
      >
        <span class="service-icon" aria-hidden="true">${s.icono}</span>
        <h3 class="service-title">${s.nombre}</h3>
        <p class="service-desc">${s.descripcion}</p>
        <div class="service-meta">
          <span class="service-price">${s.precio}</span>
          <span class="service-duration" aria-label="Duración: ${s.duracion_sesion}">
            ⏱ ${s.duracion_sesion}
          </span>
        </div>
        <span class="service-badge ${badgeClass}" aria-label="Modalidad: ${modalidadLabel}">
          ${modalidadLabel}
        </span>
      </article>`;
  }

  /**
   * _getBadgeClass — retorna la clase CSS del badge según la modalidad.
   * @param {string} modalidad
   * @returns {string}
   */
  _getBadgeClass(modalidad) {
    const map = {
      online:     'service-badge--online',
      presencial: 'service-badge--presencial',
      híbrido:    'service-badge--híbrido',
    };
    return map[modalidad?.toLowerCase()] || 'service-badge--online';
  }

  /**
   * _getModalidadLabel — capitaliza la etiqueta de modalidad.
   * @param {string} modalidad
   * @returns {string}
   */
  _getModalidadLabel(modalidad) {
    if (!modalidad) return '';
    return modalidad.charAt(0).toUpperCase() + modalidad.slice(1);
  }

  // ═══════════════════════════════════════════════════════════
  // FALLBACK DATA — se usa si el backend no está disponible
  // ═══════════════════════════════════════════════════════════

  /**
   * _getFallbackData — retorna datos estáticos idénticos al modelo del backend.
   * Garantiza que la UI funcione aunque Flask no esté corriendo.
   * @returns {Array}
   */
  _getFallbackData() {
    return [
      {
        id: 1, nombre: 'Clases Online en Vivo',
        descripcion: 'Sesiones de yoga en tiempo real con instructores certificados. Interactúa, recibe correcciones y practica desde casa.',
        precio: '$15/clase', icono: '🧘', duracion_sesion: '60 min', modalidad: 'online',
      },
      {
        id: 2, nombre: 'Meditación Guiada',
        descripcion: 'Sesiones de mindfulness y meditación para reducir el estrés, mejorar el sueño y cultivar la paz interior.',
        precio: '$10/sesión', icono: '🌸', duracion_sesion: '30 min', modalidad: 'online',
      },
      {
        id: 3, nombre: 'Yoga para Principiantes',
        descripcion: 'Programa de 4 semanas diseñado especialmente para quienes comienzan su viaje en el yoga.',
        precio: '$49/mes', icono: '🌱', duracion_sesion: '45 min', modalidad: 'online',
      },
      {
        id: 4, nombre: 'Retiro de Fin de Semana',
        descripcion: 'Retiro presencial de 2 días con yoga, meditación, alimentación saludable y conexión con la naturaleza.',
        precio: '$180/retiro', icono: '🏔️', duracion_sesion: '2 días', modalidad: 'presencial',
      },
      {
        id: 5, nombre: 'Yoga Restaurativo',
        descripcion: 'Práctica suave con posturas sostenidas y props. Ideal para la recuperación y el alivio del estrés crónico.',
        precio: '$12/clase', icono: '🌙', duracion_sesion: '75 min', modalidad: 'híbrido',
      },
      {
        id: 6, nombre: 'Breathwork y Pranayama',
        descripcion: 'Técnicas de respiración consciente para aumentar la energía, reducir la ansiedad y conectar mente-cuerpo-espíritu.',
        precio: '$8/sesión', icono: '🌬️', duracion_sesion: '20 min', modalidad: 'online',
      },
    ];
  }
}

// La instancia se crea en main.js
window.ServicesController = ServicesController;
