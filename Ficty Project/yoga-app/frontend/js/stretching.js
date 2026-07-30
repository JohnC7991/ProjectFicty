/**
 * stretching.js — Controlador de Estiramientos (MVC: Controlador de Vista)
 * =========================================================================
 * Responsabilidades:
 *   - Renderizar las tarjetas de ejercicios en el DOM
 *   - Controlar el ejercicio "en foco" (spotlight) con animación Canvas
 *   - Gestionar el temporizador de cada ejercicio
 *   - Navegar entre ejercicios (anterior / siguiente)
 *
 * Patrón MVC:
 *   - Model: datos recibidos del backend (array de ejercicios)
 *   - View:  manipulación del DOM (cards, spotlight, timer)
 *   - Controller: lógica de navegación y estado
 */

class StretchingController {
  /**
   * Constructor — inyecta el motor de animaciones y referencias al DOM.
   * @param {AnimationEngine} animEngine — instancia del motor de animaciones
   */
  constructor(animEngine) {
    /** @type {AnimationEngine} */
    this.animEngine = animEngine;

    /** @type {Array} Lista de ejercicios cargados desde el backend */
    this.exercises = [];

    /** @type {number} Índice del ejercicio actualmente en foco */
    this.currentIndex = 0;

    // Estado del temporizador
    this._timerInterval = null;
    this._timerRunning  = false;
    this._timerRemaining = 0;

    // Referencias a elementos del DOM
    this.$grid      = document.getElementById('exercisesGrid');
    this.$spotlight = document.getElementById('exerciseSpotlight');
    this.$controls  = document.getElementById('routineControls');
    this.$meta      = document.getElementById('routineMeta');
    this.$loading   = document.getElementById('routineLoading');
    this.$error     = document.getElementById('routineError');
    this.$counter   = document.getElementById('exerciseCounter');

    // Spotlight elements
    this.$name     = document.getElementById('spotlightName');
    this.$desc     = document.getElementById('spotlightDesc');
    this.$benefits = document.getElementById('spotlightBenefits');
    this.$timer    = document.getElementById('timerText');
    this.$timerFill = document.getElementById('timerFill');
    this.$startBtn  = document.getElementById('startTimer');

    // Meta elements
    this.$routineName     = document.getElementById('routineName');
    this.$routineDuration = document.getElementById('routineDuration');
    this.$routineLevel    = document.getElementById('routineLevel');

    this._bindControls();
  }

  // ═══════════════════════════════════════════════════════════
  // INICIALIZACIÓN Y CARGA DE DATOS
  // ═══════════════════════════════════════════════════════════

  /**
   * _bindControls — conecta los botones de navegación y el temporizador
   * con sus manejadores de evento correspondientes.
   */
  _bindControls() {
    document.getElementById('prevExercise')
      ?.addEventListener('click', () => this.prevExercise());

    document.getElementById('nextExercise')
      ?.addEventListener('click', () => this.nextExercise());

    this.$startBtn?.addEventListener('click', () => {
      if (this._timerRunning) {
        this._stopTimer();
        this.$startBtn.textContent = '▶ Iniciar';
      } else {
        this.startTimer(this.exercises[this.currentIndex]?.duracion || 30);
        this.$startBtn.textContent = '⏹ Detener';
      }
    });
  }

  /**
   * initWithData — inicializa el controlador con datos ya cargados.
   * Llamado desde main.js una vez que el fetch al backend completa.
   * @param {Object} routineData — objeto con {nombre, nivel, duracion_total, ejercicios}
   */
  initWithData(routineData) {
    this.exercises    = routineData.ejercicios || [];
    this.currentIndex = 0;

    // Muestra metadata de la rutina
    this._showMeta(routineData);

    // Renderiza todas las tarjetas
    this.renderRoutine(this.exercises);

    // Muestra el primer ejercicio en el spotlight
    this._showSpotlight(0);

    // Conecta el canvas de pose al motor de animaciones
    const poseCanvas = document.getElementById('poseCanvas');
    if (poseCanvas) {
      this.animEngine.setPoseCanvas(poseCanvas);
      this.animEngine.renderPose(this.exercises[0]?.pose_key || 'mountain');
    }

    // Muestra controles
    this.$controls?.removeAttribute('hidden');
    this.$loading?.setAttribute('hidden', '');
  }

  /**
   * showError — muestra el mensaje de error y oculta el spinner.
   */
  showError() {
    this.$loading?.setAttribute('hidden', '');
    this.$error?.removeAttribute('hidden');
  }

  // ═══════════════════════════════════════════════════════════
  // RENDERIZADO DE TARJETAS
  // ═══════════════════════════════════════════════════════════

  /**
   * renderRoutine — genera las tarjetas HTML para cada ejercicio
   * y las inserta en el grid del DOM.
   * @param {Array} exercises — lista de ejercicios del modelo
   */
  renderRoutine(exercises) {
    if (!this.$grid) return;

    this.$grid.innerHTML = exercises.map((ex, i) => `
      <article
        class="exercise-card${i === 0 ? ' active' : ''}"
        role="listitem"
        data-index="${i}"
        tabindex="0"
        aria-label="Ejercicio ${i + 1}: ${ex.nombre}"
      >
        <div class="card-number">${String(i + 1).padStart(2, '0')}</div>
        <h3 class="card-title">${ex.nombre}</h3>
        <span class="card-duration">⏱ ${ex.duracion}s</span>
        <p class="card-desc">${ex.descripcion}</p>
      </article>
    `).join('');

    // Agrega listener de clic a cada tarjeta
    this.$grid.querySelectorAll('.exercise-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.index, 10);
        this._goTo(idx);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const idx = parseInt(card.dataset.index, 10);
          this._goTo(idx);
        }
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  // NAVEGACIÓN ENTRE EJERCICIOS
  // ═══════════════════════════════════════════════════════════

  /**
   * nextExercise — avanza al siguiente ejercicio en la rutina.
   * Hace wrap-around al llegar al final.
   */
  nextExercise() {
    const next = (this.currentIndex + 1) % this.exercises.length;
    this._goTo(next);
  }

  /**
   * prevExercise — retrocede al ejercicio anterior en la rutina.
   * Hace wrap-around al llegar al principio.
   */
  prevExercise() {
    const prev = (this.currentIndex - 1 + this.exercises.length) % this.exercises.length;
    this._goTo(prev);
  }

  /**
   * _goTo — navega a un índice específico de ejercicio.
   * Actualiza el spotlight, la animación de pose y el estado de las cards.
   * @param {number} index — índice del ejercicio destino
   */
  _goTo(index) {
    if (index < 0 || index >= this.exercises.length) return;

    // Detiene el temporizador anterior si está corriendo
    this._stopTimer();
    if (this.$startBtn) this.$startBtn.textContent = '▶ Iniciar';

    this.currentIndex = index;
    this._showSpotlight(index);
    this._updateActiveCard(index);
    this._updateCounter();

    // Renderiza la animación de la nueva postura
    const exercise = this.exercises[index];
    this.animEngine.renderPose(exercise?.pose_key || 'mountain');
  }

  /**
   * _updateActiveCard — marca la tarjeta del ejercicio activo con clase CSS.
   * @param {number} index
   */
  _updateActiveCard(index) {
    this.$grid?.querySelectorAll('.exercise-card').forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });

    // Hace scroll suave hacia la tarjeta activa
    const activeCard = this.$grid?.querySelector('.exercise-card.active');
    activeCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  /**
   * _updateCounter — actualiza el indicador "N / Total" en los controles.
   */
  _updateCounter() {
    if (this.$counter) {
      this.$counter.textContent = `${this.currentIndex + 1} / ${this.exercises.length}`;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // SPOTLIGHT — detalle del ejercicio activo
  // ═══════════════════════════════════════════════════════════

  /**
   * _showSpotlight — rellena el panel de detalle con los datos del ejercicio.
   * @param {number} index — índice del ejercicio a mostrar
   */
  _showSpotlight(index) {
    const ex = this.exercises[index];
    if (!ex) return;

    if (this.$name)     this.$name.textContent = ex.nombre;
    if (this.$desc)     this.$desc.textContent = ex.descripcion;

    if (this.$benefits) {
      this.$benefits.innerHTML = (ex.beneficios || [])
        .map(b => `<li>${b}</li>`)
        .join('');
    }

    // Resetea el texto del timer
    if (this.$timer) this.$timer.textContent = `${ex.duracion}s`;
    this._resetTimerRing();

    // Muestra el spotlight si estaba oculto
    this.$spotlight?.removeAttribute('hidden');
  }

  /**
   * _showMeta — muestra los badges de metadata de la rutina.
   * @param {Object} routineData
   */
  _showMeta(routineData) {
    if (this.$routineName)
      this.$routineName.textContent = routineData.nombre || 'Rutina';

    if (this.$routineDuration) {
      const mins = Math.round((routineData.duracion_total || 0) / 60);
      this.$routineDuration.textContent = `⏱ ~${mins} min`;
    }

    if (this.$routineLevel)
      this.$routineLevel.textContent = `📊 ${routineData.nivel || 'principiante'}`;

    this.$meta?.removeAttribute('hidden');
  }

  // ═══════════════════════════════════════════════════════════
  // TEMPORIZADOR
  // ═══════════════════════════════════════════════════════════

  /**
   * startTimer — inicia la cuenta regresiva para el ejercicio actual.
   * Actualiza el texto y el anillo SVG de progreso cada segundo.
   * @param {number} duration — duración en segundos
   */
  startTimer(duration) {
    this._stopTimer();
    this._timerRunning   = true;
    this._timerRemaining = duration;

    // Circunferencia del círculo SVG (r=42 → 2π×42 ≈ 264)
    const circumference = 264;

    const tick = () => {
      if (!this._timerRunning) return;

      if (this.$timer) this.$timer.textContent = `${this._timerRemaining}s`;

      // Actualiza el anillo de progreso
      const progress = this._timerRemaining / duration;
      const offset   = circumference * (1 - progress);
      if (this.$timerFill) this.$timerFill.style.strokeDashoffset = offset;

      if (this._timerRemaining <= 0) {
        this._onTimerComplete();
        return;
      }

      this._timerRemaining--;
      this._timerInterval = setTimeout(tick, 1000);
    };

    tick();
  }

  /**
   * _stopTimer — detiene el temporizador sin resetear el display.
   */
  _stopTimer() {
    clearTimeout(this._timerInterval);
    this._timerRunning = false;
  }

  /**
   * _resetTimerRing — resetea visualmente el anillo SVG al estado inicial.
   */
  _resetTimerRing() {
    if (this.$timerFill) this.$timerFill.style.strokeDashoffset = 0;
  }

  /**
   * _onTimerComplete — callback ejecutado cuando el temporizador llega a 0.
   * Avanza automáticamente al siguiente ejercicio después de una pausa breve.
   */
  _onTimerComplete() {
    this._timerRunning = false;
    if (this.$timer) this.$timer.textContent = '✓';
    if (this.$startBtn) this.$startBtn.textContent = '▶ Iniciar';

    // Avanza al siguiente ejercicio después de 1.5 segundos
    setTimeout(() => {
      if (this.currentIndex < this.exercises.length - 1) {
        this.nextExercise();
      }
    }, 1500);
  }
}

// La instancia se crea en main.js una vez que el DOM está listo
window.StretchingController = StretchingController;
