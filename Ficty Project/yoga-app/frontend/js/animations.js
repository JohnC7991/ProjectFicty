/**
 * animations.js — Motor de Animaciones (Capa de Vista / MVC)
 * ============================================================
 * Responsabilidades:
 *   - Dibujo de stickman en Canvas para cada postura de yoga
 *   - Animación de respiración (círculo expansivo)
 *   - Partículas flotantes en el hero
 *
 * Cada función de dibujo recibe un contexto 2D y las dimensiones
 * del canvas para ser completamente reutilizable.
 */

class AnimationEngine {
  /**
   * Constructor — inicializa el motor con referencias a canvases opcionales.
   * Se pueden pasar null y asignar los canvases luego con setCanvas().
   */
  constructor() {
    /** @type {HTMLCanvasElement|null} Canvas de postura */
    this.poseCanvas = null;
    /** @type {CanvasRenderingContext2D|null} Contexto 2D del canvas de postura */
    this.poseCtx = null;

    /** @type {HTMLCanvasElement|null} Canvas de respiración */
    this.breathCanvas = null;
    /** @type {CanvasRenderingContext2D|null} Contexto 2D del canvas de respiración */
    this.breathCtx = null;

    /** @type {HTMLCanvasElement|null} Canvas del hero (partículas) */
    this.heroCanvas = null;
    /** @type {CanvasRenderingContext2D|null} Contexto 2D del hero */
    this.heroCtx = null;

    // Estado de la animación de respiración
    this._breathAnimId = null;
    this._breathPhase  = 0;     // fase en radianes
    this._breathActive = false;

    // Partículas del hero
    this._particles   = [];
    this._heroAnimId  = null;

    // Paleta de colores compartida (debe coincidir con CSS)
    this.colors = {
      primary:   '#A8D8A8',
      secondary: '#C9B1D9',
      accent:    '#B8E0D2',
      text:      '#4A4A6A',
      highlight: '#D4B8E0',
    };
  }

  // ═══════════════════════════════════════════════════════════
  // INICIALIZACIÓN DE CANVASES
  // ═══════════════════════════════════════════════════════════

  /**
   * setPoseCanvas — asigna el canvas donde se dibujan las posturas.
   * @param {HTMLCanvasElement} canvas
   */
  setPoseCanvas(canvas) {
    this.poseCanvas = canvas;
    this.poseCtx    = canvas.getContext('2d');
  }

  /**
   * setBreathCanvas — asigna el canvas del ejercicio de respiración.
   * @param {HTMLCanvasElement} canvas
   */
  setBreathCanvas(canvas) {
    this.breathCanvas = canvas;
    this.breathCtx    = canvas.getContext('2d');
  }

  /**
   * setHeroCanvas — asigna el canvas del hero y lanza las partículas.
   * @param {HTMLCanvasElement} canvas
   */
  setHeroCanvas(canvas) {
    this.heroCanvas = canvas;
    this.heroCtx    = canvas.getContext('2d');
    this._resizeHeroCanvas();
    this._initParticles();
    this._animateHero();

    // Reajusta el canvas cuando cambia el tamaño de ventana
    window.addEventListener('resize', () => {
      this._resizeHeroCanvas();
      this._initParticles();
    });
  }

  // ═══════════════════════════════════════════════════════════
  // UTILIDADES DE DIBUJO
  // ═══════════════════════════════════════════════════════════

  /**
   * _clear — limpia el canvas dado.
   * @param {CanvasRenderingContext2D} ctx
   * @param {HTMLCanvasElement} canvas
   */
  _clear(ctx, canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /**
   * _drawStickmanBase — dibuja las partes comunes del stickman:
   * cabeza (círculo), cuerpo, brazos y piernas usando coordenadas relativas.
   *
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} pose — coordenadas normalizadas [0,1] para cada segmento
   *   {
   *     head: {x, y, r},           // centro y radio de la cabeza
   *     shoulderL: {x, y},
   *     shoulderR: {x, y},
   *     hip:       {x, y},
   *     elbowL:    {x, y},
   *     elbowR:    {x, y},
   *     handL:     {x, y},
   *     handR:     {x, y},
   *     kneeL:     {x, y},
   *     kneeR:     {x, y},
   *     footL:     {x, y},
   *     footR:     {x, y},
   *     torsoEnd:  {x, y}           // extremo inferior del torso
   *   }
   * @param {number} W — ancho del canvas
   * @param {number} H — alto del canvas
   */
  _drawStickman(ctx, pose, W, H) {
    // Convierte coordenadas normalizadas a píxeles
    const px = (p) => ({ x: p.x * W, y: p.y * H });

    const head      = px(pose.head);
    const shoulderL = px(pose.shoulderL);
    const shoulderR = px(pose.shoulderR);
    const torsoEnd  = px(pose.torsoEnd);
    const elbowL    = px(pose.elbowL);
    const elbowR    = px(pose.elbowR);
    const handL     = px(pose.handL);
    const handR     = px(pose.handR);
    const hip       = px(pose.hip);
    const kneeL     = px(pose.kneeL);
    const kneeR     = px(pose.kneeR);
    const footL     = px(pose.footL);
    const footR     = px(pose.footR);

    ctx.save();
    ctx.strokeStyle = this.colors.text;
    ctx.lineWidth   = 3.5;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';

    // --- Cabeza ---
    ctx.beginPath();
    ctx.arc(head.x, head.y, pose.head.r * Math.min(W, H), 0, Math.PI * 2);
    ctx.fillStyle = this.colors.accent;
    ctx.fill();
    ctx.stroke();

    // --- Torso (cuello → cadera) ---
    this._line(ctx, shoulderL.x, shoulderL.y, shoulderR.x, shoulderR.y); // hombros
    this._line(ctx,
      (shoulderL.x + shoulderR.x) / 2, (shoulderL.y + shoulderR.y) / 2,
      torsoEnd.x, torsoEnd.y
    );

    // --- Brazo izquierdo ---
    this._line(ctx, shoulderL.x, shoulderL.y, elbowL.x, elbowL.y);
    this._line(ctx, elbowL.x, elbowL.y, handL.x, handL.y);

    // --- Brazo derecho ---
    this._line(ctx, shoulderR.x, shoulderR.y, elbowR.x, elbowR.y);
    this._line(ctx, elbowR.x, elbowR.y, handR.x, handR.y);

    // --- Pierna izquierda ---
    this._line(ctx, hip.x, hip.y, kneeL.x, kneeL.y);
    this._line(ctx, kneeL.x, kneeL.y, footL.x, footL.y);

    // --- Pierna derecha ---
    this._line(ctx, hip.x, hip.y, kneeR.x, kneeR.y);
    this._line(ctx, kneeR.x, kneeR.y, footR.x, footR.y);

    ctx.restore();
  }

  /**
   * _line — traza una línea entre dos puntos.
   */
  _line(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  /**
   * _bgGradient — fondo suave con gradiente para los canvases de postura.
   */
  _bgGradient(ctx, W, H) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(168,216,168,0.18)');
    grad.addColorStop(1, 'rgba(201,177,217,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // ═══════════════════════════════════════════════════════════
  // POSTURAS DE YOGA — cada método dibuja una postura específica
  // ═══════════════════════════════════════════════════════════

  /**
   * drawMountainPose — Mountain Pose (Tadasana)
   * De pie, brazos a los lados, cuerpo erguido.
   */
  drawMountainPose(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.50, y: 0.13, r: 0.08 },
      shoulderL: { x: 0.38, y: 0.28 },
      shoulderR: { x: 0.62, y: 0.28 },
      torsoEnd:  { x: 0.50, y: 0.55 },
      elbowL:    { x: 0.30, y: 0.42 },
      elbowR:    { x: 0.70, y: 0.42 },
      handL:     { x: 0.29, y: 0.57 },
      handR:     { x: 0.71, y: 0.57 },
      hip:       { x: 0.50, y: 0.55 },
      kneeL:     { x: 0.43, y: 0.73 },
      kneeR:     { x: 0.57, y: 0.73 },
      footL:     { x: 0.42, y: 0.92 },
      footR:     { x: 0.58, y: 0.92 },
    }, W, H);
    this._labelPose(ctx, 'Mountain Pose', W, H);
  }

  /**
   * drawForwardFold — Forward Fold (Uttanasana)
   * Torso doblado 90° hacia adelante desde las caderas.
   */
  drawForwardFold(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.50, y: 0.55, r: 0.08 },
      shoulderL: { x: 0.38, y: 0.42 },
      shoulderR: { x: 0.62, y: 0.42 },
      torsoEnd:  { x: 0.50, y: 0.42 },  // torso horizontal → mismo Y que hombros
      elbowL:    { x: 0.38, y: 0.55 },
      elbowR:    { x: 0.62, y: 0.55 },
      handL:     { x: 0.38, y: 0.66 },
      handR:     { x: 0.62, y: 0.66 },
      hip:       { x: 0.50, y: 0.42 },
      kneeL:     { x: 0.43, y: 0.62 },
      kneeR:     { x: 0.57, y: 0.62 },
      footL:     { x: 0.42, y: 0.88 },
      footR:     { x: 0.58, y: 0.88 },
    }, W, H);
    // Línea extra para la espalda horizontal
    ctx.save();
    ctx.strokeStyle = this.colors.text;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    this._line(ctx, W * 0.50, H * 0.42, W * 0.50, H * 0.55);
    ctx.restore();
    this._labelPose(ctx, 'Forward Fold', W, H);
  }

  /**
   * drawCatCow — Cat-Cow Pose (a cuatro patas, espalda arqueada)
   */
  drawCatCow(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    ctx.save();
    ctx.strokeStyle = this.colors.text;
    ctx.lineWidth   = 3.5;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';

    // Cabeza
    ctx.beginPath();
    ctx.arc(W * 0.22, H * 0.52, W * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.accent;
    ctx.fill();
    ctx.stroke();

    // Cuello
    this._line(ctx, W*0.28, H*0.50, W*0.35, H*0.42);
    // Espalda arqueada hacia arriba (Cat)
    ctx.beginPath();
    ctx.moveTo(W*0.35, H*0.42);
    ctx.quadraticCurveTo(W*0.50, H*0.22, W*0.72, H*0.42);
    ctx.stroke();
    // Cadera/cola
    this._line(ctx, W*0.72, H*0.42, W*0.80, H*0.36);

    // Brazo izq (adelante)
    this._line(ctx, W*0.35, H*0.42, W*0.32, H*0.62);
    this._line(ctx, W*0.32, H*0.62, W*0.30, H*0.80);
    // Brazo der (atrás)
    this._line(ctx, W*0.60, H*0.36, W*0.62, H*0.56);
    this._line(ctx, W*0.62, H*0.56, W*0.60, H*0.78);

    // Pierna izq (adelante)
    this._line(ctx, W*0.45, H*0.45, W*0.43, H*0.65);
    this._line(ctx, W*0.43, H*0.65, W*0.42, H*0.83);
    // Pierna der (atrás)
    this._line(ctx, W*0.68, H*0.42, W*0.68, H*0.62);
    this._line(ctx, W*0.68, H*0.62, W*0.66, H*0.80);

    ctx.restore();
    this._labelPose(ctx, 'Cat-Cow', W, H);
  }

  /**
   * drawChildsPose — Child's Pose (Balasana)
   * Arrodillado, torso hacia adelante en el suelo.
   */
  drawChildsPose(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    ctx.save();
    ctx.strokeStyle = this.colors.text;
    ctx.lineWidth   = 3.5;
    ctx.lineCap     = 'round';

    // Cabeza al frente, casi en el suelo
    ctx.beginPath();
    ctx.arc(W * 0.22, H * 0.72, W * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.accent;
    ctx.fill();
    ctx.stroke();

    // Brazos extendidos al frente
    this._line(ctx, W*0.30, H*0.68, W*0.14, H*0.65);
    this._line(ctx, W*0.30, H*0.68, W*0.12, H*0.72);

    // Espalda baja (casi horizontal)
    this._line(ctx, W*0.30, H*0.68, W*0.60, H*0.62);

    // Cadera elevada ligeramente
    this._line(ctx, W*0.60, H*0.62, W*0.66, H*0.58);

    // Rodillas en el suelo
    this._line(ctx, W*0.60, H*0.62, W*0.56, H*0.82);
    this._line(ctx, W*0.66, H*0.58, W*0.68, H*0.80);

    // Pies
    this._line(ctx, W*0.56, H*0.82, W*0.74, H*0.84);
    this._line(ctx, W*0.68, H*0.80, W*0.74, H*0.84);

    ctx.restore();
    this._labelPose(ctx, "Child's Pose", W, H);
  }

  /**
   * drawSeatedTwist — Seated Spinal Twist (Ardha Matsyendrasana)
   * Sentado, una rodilla doblada, torso girado.
   */
  drawSeatedTwist(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.55, y: 0.14, r: 0.08 },   // Cabeza girada → +x
      shoulderL: { x: 0.38, y: 0.30 },
      shoulderR: { x: 0.62, y: 0.28 },             // Hombro derecho más alto (twist)
      torsoEnd:  { x: 0.50, y: 0.55 },
      elbowL:    { x: 0.26, y: 0.38 },             // Brazo izq extendido al lado
      elbowR:    { x: 0.72, y: 0.38 },
      handL:     { x: 0.18, y: 0.30 },
      handR:     { x: 0.78, y: 0.46 },
      hip:       { x: 0.50, y: 0.55 },
      kneeL:     { x: 0.36, y: 0.72 },             // Pierna izq extendida
      kneeR:     { x: 0.62, y: 0.62 },             // Pierna der doblada
      footL:     { x: 0.28, y: 0.88 },
      footR:     { x: 0.74, y: 0.55 },
    }, W, H);

    // Pie derecho cruzado sobre la pierna izquierda
    ctx.save();
    ctx.strokeStyle = this.colors.primary;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    this._line(ctx, W*0.62, H*0.62, W*0.56, H*0.74);
    ctx.restore();
    this._labelPose(ctx, 'Seated Twist', W, H);
  }

  /**
   * drawWarriorI — Warrior I (Virabhadrasana I)
   * Una pierna adelante en lunge, brazos arriba extendidos.
   */
  drawWarriorI(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.50, y: 0.08, r: 0.07 },
      shoulderL: { x: 0.39, y: 0.22 },
      shoulderR: { x: 0.61, y: 0.22 },
      torsoEnd:  { x: 0.50, y: 0.50 },
      elbowL:    { x: 0.34, y: 0.10 },             // Brazos arriba
      elbowR:    { x: 0.66, y: 0.10 },
      handL:     { x: 0.32, y: 0.02 },
      handR:     { x: 0.68, y: 0.02 },
      hip:       { x: 0.50, y: 0.50 },
      kneeL:     { x: 0.38, y: 0.68 },             // Pierna adelante doblada
      kneeR:     { x: 0.64, y: 0.64 },             // Pierna atrás casi recta
      footL:     { x: 0.30, y: 0.90 },
      footR:     { x: 0.76, y: 0.84 },
    }, W, H);
    this._labelPose(ctx, 'Warrior I', W, H);
  }

  /**
   * drawTreePose — Tree Pose (Vrksasana)
   * De pie sobre una pierna, otra doblada apoyada en el muslo, manos unidas.
   */
  drawTreePose(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.50, y: 0.10, r: 0.07 },
      shoulderL: { x: 0.38, y: 0.25 },
      shoulderR: { x: 0.62, y: 0.25 },
      torsoEnd:  { x: 0.50, y: 0.55 },
      elbowL:    { x: 0.44, y: 0.35 },             // Manos unidas al pecho
      elbowR:    { x: 0.56, y: 0.35 },
      handL:     { x: 0.49, y: 0.44 },
      handR:     { x: 0.51, y: 0.44 },
      hip:       { x: 0.50, y: 0.55 },
      kneeL:     { x: 0.37, y: 0.67 },             // Pierna doblada hacia afuera
      kneeR:     { x: 0.52, y: 0.72 },             // Pierna de apoyo recta
      footL:     { x: 0.42, y: 0.60 },             // Pie apoyado en muslo der
      footR:     { x: 0.52, y: 0.92 },
    }, W, H);
    this._labelPose(ctx, 'Tree Pose', W, H);
  }

  /**
   * drawDownwardDog — Downward Facing Dog (Adho Mukha Svanasana)
   * Forma de V invertida: cadera arriba, manos y pies en el suelo.
   */
  drawDownwardDog(ctx, W, H) {
    this._bgGradient(ctx, W, H);
    this._drawStickman(ctx, {
      head:      { x: 0.28, y: 0.68, r: 0.07 },
      shoulderL: { x: 0.30, y: 0.58 },
      shoulderR: { x: 0.40, y: 0.55 },
      torsoEnd:  { x: 0.50, y: 0.28 },             // Cadera = punto más alto (V invertida)
      elbowL:    { x: 0.22, y: 0.72 },
      elbowR:    { x: 0.20, y: 0.82 },
      handL:     { x: 0.16, y: 0.88 },
      handR:     { x: 0.22, y: 0.88 },
      hip:       { x: 0.50, y: 0.28 },
      kneeL:     { x: 0.62, y: 0.50 },
      kneeR:     { x: 0.70, y: 0.52 },
      footL:     { x: 0.70, y: 0.85 },
      footR:     { x: 0.78, y: 0.86 },
    }, W, H);
    this._labelPose(ctx, 'Downward Dog', W, H);
  }

  /**
   * _labelPose — escribe el nombre de la postura debajo del stickman.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} name
   * @param {number} W
   * @param {number} H
   */
  _labelPose(ctx, name, W, H) {
    ctx.save();
    ctx.font        = `600 ${Math.max(12, W * 0.055)}px 'Nunito', sans-serif`;
    ctx.fillStyle   = this.colors.secondary;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(name, W / 2, H - 6);
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════
  // MAPA DE POSTURAS — relaciona pose_key con su función de dibujo
  // ═══════════════════════════════════════════════════════════

  /**
   * renderPose — renderiza la postura indicada por su clave en el poseCanvas.
   * @param {string} poseKey — clave de postura (p. ej. "mountain", "warrior_i")
   */
  renderPose(poseKey) {
    if (!this.poseCtx) return;
    const ctx = this.poseCtx;
    const W   = this.poseCanvas.width;
    const H   = this.poseCanvas.height;

    this._clear(ctx, this.poseCanvas);

    // Mapa de claves a funciones de dibujo
    const poseMap = {
      mountain:     () => this.drawMountainPose(ctx, W, H),
      forward_fold: () => this.drawForwardFold(ctx, W, H),
      cat_cow:      () => this.drawCatCow(ctx, W, H),
      childs_pose:  () => this.drawChildsPose(ctx, W, H),
      seated_twist: () => this.drawSeatedTwist(ctx, W, H),
      warrior_i:    () => this.drawWarriorI(ctx, W, H),
      tree_pose:    () => this.drawTreePose(ctx, W, H),
      downward_dog: () => this.drawDownwardDog(ctx, W, H),
    };

    const drawFn = poseMap[poseKey];
    if (drawFn) {
      drawFn();
    } else {
      // Postura desconocida: dibuja Mountain Pose como fallback
      this.drawMountainPose(ctx, W, H);
    }
  }

  // ═══════════════════════════════════════════════════════════
  // ANIMACIÓN DE RESPIRACIÓN
  // ═══════════════════════════════════════════════════════════

  /**
   * startBreathAnimation — lanza el ciclo de respiración animada.
   * Círculo que se expande (inhala) y contrae (exhala) con texto guía.
   * @param {Function} onPhaseChange — callback(phase: 'inhala'|'exhala'|'retén')
   */
  startBreathAnimation(onPhaseChange) {
    if (this._breathActive) return;
    this._breathActive = true;
    this._breathPhase  = 0;
    this._animateBreath(onPhaseChange);
  }

  /**
   * stopBreathAnimation — detiene la animación de respiración.
   */
  stopBreathAnimation() {
    this._breathActive = false;
    if (this._breathAnimId) {
      cancelAnimationFrame(this._breathAnimId);
      this._breathAnimId = null;
    }
    if (this.breathCtx) {
      this._clear(this.breathCtx, this.breathCanvas);
    }
  }

  /**
   * _animateBreath — loop principal de la animación de respiración.
   * Ciclo de 8 segundos: 4s inhala, 4s exhala.
   * @param {Function} onPhaseChange
   */
  _animateBreath(onPhaseChange) {
    if (!this._breathActive || !this.breathCtx) return;

    const ctx  = this.breathCtx;
    const W    = this.breathCanvas.width;
    const H    = this.breathCanvas.height;
    const cx   = W / 2;
    const cy   = H / 2;

    // Duración de un ciclo completo: 8 segundos
    const cycleDuration = 8000;
    const now           = performance.now();
    const t             = (now % cycleDuration) / cycleDuration; // [0, 1)

    // Radio mínimo y máximo del círculo de respiración
    const minR = Math.min(W, H) * 0.18;
    const maxR = Math.min(W, H) * 0.40;

    // t ∈ [0, 0.5] → inhala; t ∈ [0.5, 1] → exhala
    let radius, phase;
    if (t < 0.5) {
      const progress = t / 0.5;                         // [0, 1]
      radius = minR + (maxR - minR) * progress;
      phase  = 'Inhala...';
    } else {
      const progress = (t - 0.5) / 0.5;                // [0, 1]
      radius = maxR - (maxR - minR) * progress;
      phase  = 'Exhala...';
    }

    // Notifica al controlador del cambio de fase
    if (onPhaseChange) onPhaseChange(phase);

    this._clear(ctx, this.breathCanvas);

    // Halo exterior pulsante
    const haloR = radius * 1.35;
    const haloGrad = ctx.createRadialGradient(cx, cy, radius, cx, cy, haloR);
    haloGrad.addColorStop(0, 'rgba(201,177,217,0.22)');
    haloGrad.addColorStop(1, 'rgba(201,177,217,0)');
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    // Círculo principal con gradiente radial
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, 'rgba(184,224,210,0.9)');
    grad.addColorStop(0.6, 'rgba(168,216,168,0.75)');
    grad.addColorStop(1, 'rgba(201,177,217,0.8)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Borde
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(74,74,106,0.25)';
    ctx.lineWidth   = 2;
    ctx.stroke();

    this._breathAnimId = requestAnimationFrame(() => this._animateBreath(onPhaseChange));
  }

  // ═══════════════════════════════════════════════════════════
  // PARTÍCULAS FLOTANTES — hero section
  // ═══════════════════════════════════════════════════════════

  /**
   * _resizeHeroCanvas — ajusta el canvas del hero al tamaño de la ventana.
   */
  _resizeHeroCanvas() {
    if (!this.heroCanvas) return;
    this.heroCanvas.width  = window.innerWidth;
    this.heroCanvas.height = window.innerHeight;
  }

  /**
   * _initParticles — crea el array inicial de partículas flotantes.
   * Cada partícula tiene posición, velocidad, tamaño y opacidad aleatoria.
   */
  _initParticles() {
    const count = Math.min(60, Math.floor(window.innerWidth / 20));
    this._particles = Array.from({ length: count }, () => ({
      x:    Math.random() * (this.heroCanvas?.width  || 800),
      y:    Math.random() * (this.heroCanvas?.height || 600),
      r:    1 + Math.random() * 3,
      vx:   (Math.random() - 0.5) * 0.4,
      vy:   -0.3 - Math.random() * 0.5,
      alpha: 0.15 + Math.random() * 0.5,
    }));
  }

  /**
   * _animateHero — loop de animación de las partículas del hero.
   * Las partículas suben y se reinician al salir por arriba.
   */
  _animateHero() {
    if (!this.heroCtx) return;

    const ctx = this.heroCtx;
    const W   = this.heroCanvas.width;
    const H   = this.heroCanvas.height;

    ctx.clearRect(0, 0, W, H);

    for (const p of this._particles) {
      // Actualiza posición
      p.x += p.vx;
      p.y += p.vy;

      // Rebote lateral
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;

      // Reinicia si sale por arriba
      if (p.y < -10) {
        p.y = H + 5;
        p.x = Math.random() * W;
      }

      // Dibuja la partícula como pequeño círculo brillante
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
      ctx.fill();
    }

    this._heroAnimId = requestAnimationFrame(() => this._animateHero());
  }
}

// Exporta una instancia global del motor de animaciones
window.animationEngine = new AnimationEngine();
