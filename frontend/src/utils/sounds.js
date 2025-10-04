// Sistema de sonidos usando Web Audio API
class SoundManager {
  constructor() {
    this.audioContext = null;
    this.isMuted = false;
    this.tickTockInterval = null;
  }

  // Inicializar el contexto de audio (debe llamarse después de una interacción del usuario)
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Verificar si está silenciado
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted && this.tickTockInterval) {
      clearInterval(this.tickTockInterval);
      this.tickTockInterval = null;
    }
    return this.isMuted;
  }

  // Crear un oscilador básico
  createOscillator(frequency, type = 'sine') {
    this.init();
    if (this.isMuted) return null;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    return { oscillator, gainNode };
  }

  // Sonido 'ding' - cuando alguien adivina correctamente
  playDing() {
    if (this.isMuted) return;
    this.init();

    const now = this.audioContext.currentTime;

    // Primera nota (más aguda)
    const ding1 = this.createOscillator(800, 'sine');
    if (!ding1) return;

    ding1.gainNode.gain.setValueAtTime(0.3, now);
    ding1.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    ding1.oscillator.start(now);
    ding1.oscillator.stop(now + 0.3);

    // Segunda nota (complementaria)
    const ding2 = this.createOscillator(1000, 'sine');
    if (!ding2) return;

    ding2.gainNode.gain.setValueAtTime(0.2, now + 0.1);
    ding2.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    ding2.oscillator.start(now + 0.1);
    ding2.oscillator.stop(now + 0.4);
  }

  // Sonido 'tick-tock' - para los últimos 10 segundos
  playTickTock() {
    if (this.isMuted) return;
    this.init();

    const now = this.audioContext.currentTime;

    // Tick (sonido más agudo)
    const tick = this.createOscillator(600, 'square');
    if (!tick) return;

    tick.gainNode.gain.setValueAtTime(0.15, now);
    tick.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    tick.oscillator.start(now);
    tick.oscillator.stop(now + 0.1);
  }

  // Iniciar el tick-tock continuo
  startTickTock() {
    if (this.tickTockInterval) return;

    this.playTickTock();
    this.tickTockInterval = setInterval(() => {
      this.playTickTock();
    }, 1000);
  }

  // Detener el tick-tock
  stopTickTock() {
    if (this.tickTockInterval) {
      clearInterval(this.tickTockInterval);
      this.tickTockInterval = null;
    }
  }

  // Sonido 'fanfarria' - cuando termina el juego con ganador
  playFanfare() {
    if (this.isMuted) return;
    this.init();

    const now = this.audioContext.currentTime;

    // Secuencia de notas ascendentes (Do-Mi-Sol-Do)
    const notes = [
      { freq: 523.25, time: 0 },     // Do
      { freq: 659.25, time: 0.15 },  // Mi
      { freq: 783.99, time: 0.3 },   // Sol
      { freq: 1046.50, time: 0.45 }  // Do (octava alta)
    ];

    notes.forEach(note => {
      const osc = this.createOscillator(note.freq, 'triangle');
      if (!osc) return;

      const startTime = now + note.time;
      osc.gainNode.gain.setValueAtTime(0.25, startTime);
      osc.gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      osc.oscillator.start(startTime);
      osc.oscillator.stop(startTime + 0.3);
    });

    // Acorde final
    const finalChord = [523.25, 659.25, 783.99];
    finalChord.forEach(freq => {
      const osc = this.createOscillator(freq, 'sine');
      if (!osc) return;

      const startTime = now + 0.6;
      osc.gainNode.gain.setValueAtTime(0.2, startTime);
      osc.gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
      osc.oscillator.start(startTime);
      osc.oscillator.stop(startTime + 0.8);
    });
  }

  // Sonido 'whoosh' - cuando aparece el mensaje "cerca"
  playWhoosh() {
    if (this.isMuted) return;
    this.init();

    const now = this.audioContext.currentTime;

    // Barrido de frecuencia descendente (efecto whoosh)
    const whoosh = this.createOscillator(800, 'sawtooth');
    if (!whoosh) return;

    whoosh.oscillator.frequency.setValueAtTime(800, now);
    whoosh.oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.3);
    whoosh.gainNode.gain.setValueAtTime(0.2, now);
    whoosh.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    whoosh.oscillator.start(now);
    whoosh.oscillator.stop(now + 0.3);
  }

  // Sonido 'transition' - cambio de turno
  playTransition() {
    if (this.isMuted) return;
    this.init();

    const now = this.audioContext.currentTime;

    // Secuencia corta de dos tonos (transición suave)
    const note1 = this.createOscillator(440, 'sine');
    if (!note1) return;

    note1.gainNode.gain.setValueAtTime(0.15, now);
    note1.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    note1.oscillator.start(now);
    note1.oscillator.stop(now + 0.15);

    const note2 = this.createOscillator(550, 'sine');
    if (!note2) return;

    note2.gainNode.gain.setValueAtTime(0.15, now + 0.1);
    note2.gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    note2.oscillator.start(now + 0.1);
    note2.oscillator.stop(now + 0.3);
  }
}

// Instancia global del manejador de sonidos
export const soundManager = new SoundManager();
