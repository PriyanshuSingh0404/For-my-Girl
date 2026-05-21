// ==========================================================================
// ROMANTIC WEB APPLICATION ENGINE (app.js)
// ==========================================================================

// Global state tracking
const state = {
  partnerName: 'My Favorite Person',
  activeTab: 'music',
  isMusicPlaying: false,
  isSynthMode: true, // Web Audio API vs Mock
  currentTrackIndex: 0,
  autoScrollLyrics: true,
  games: {
    catcherScore: 0,
    catcherHigh: 100,
    catcherFinished: false,
    memoryFinished: false
  },
  unlockedGifts: {
    gift1: true,   // Copper unlocked initially
    gift2: false,  // Silver unlocked by memory game
    gift3: false   // Gold unlocked by heart catcher
  },
  openedGifts: {
    gift1: false,
    gift2: false,
    gift3: false
  }
};

// Frequency map for our physical chime synthesizer
const CHIME_FREQS = {
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
  'C6': 1046.50
};

// Songs and Syncing Lyrics metadata
const tracks = [
  {
    title: "Lover",
    artist: "Taylor Swift",
    badge: "taylor",
    color: "#ff6b8b",
    colorAccent: "#ffccd5",
    cover: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=300",
    lyrics: [
      { text: "We could leave the Christmas lights up 'til January...", time: 0 },
      { text: "And this is our place, we make the rules.", time: 4.5 },
      { text: "There's a dazzling haze, a mysterious way about you dear...", time: 9.0 },
      { text: "Have I known you twenty seconds or twenty years?", time: 13.5 },
      { text: "Can I go where you go?", time: 18.0 },
      { text: "Can we always be this close forever and ever?", time: 22.0 },
      { text: "And ah, take me out, and take me home...", time: 26.5 },
      { text: "You're my, my, my, my... Lover. ❤️", time: 31.0 }
    ],
    melody: [
      { note: 'G4', time: 0.0, dur: 0.5 }, { note: 'C5', time: 0.6, dur: 0.5 }, { note: 'E5', time: 1.2, dur: 0.5 }, { note: 'D5', time: 1.8, dur: 1.0 },
      { note: 'C5', time: 3.0, dur: 0.5 }, { note: 'B4', time: 3.6, dur: 0.5 }, { note: 'C5', time: 4.2, dur: 1.5 },
      { note: 'G4', time: 6.0, dur: 0.5 }, { note: 'C5', time: 6.6, dur: 0.5 }, { note: 'E5', time: 7.2, dur: 0.5 }, { note: 'D5', time: 7.8, dur: 1.0 },
      { note: 'C5', time: 9.0, dur: 0.5 }, { note: 'E5', time: 9.6, dur: 0.5 }, { note: 'G5', time: 10.2, dur: 1.5 },
      { note: 'A5', time: 12.0, dur: 0.5 }, { note: 'G5', time: 12.6, dur: 0.5 }, { note: 'E5', time: 13.2, dur: 0.5 }, { note: 'C5', time: 13.8, dur: 1.0 },
      { note: 'D5', time: 15.0, dur: 0.5 }, { note: 'E5', time: 15.6, dur: 0.5 }, { note: 'D5', time: 16.2, dur: 1.5 },
      { note: 'C5', time: 18.0, dur: 0.5 }, { note: 'D5', time: 18.6, dur: 0.5 }, { note: 'E5', time: 19.2, dur: 0.5 }, { note: 'G5', time: 19.8, dur: 1.0 },
      { note: 'C6', time: 21.0, dur: 0.5 }, { note: 'B5', time: 21.6, dur: 0.5 }, { note: 'A5', time: 22.2, dur: 1.5 },
      { note: 'G5', time: 24.0, dur: 0.5 }, { note: 'E5', time: 24.6, dur: 0.5 }, { note: 'C5', time: 25.2, dur: 0.5 }, { note: 'D5', time: 25.8, dur: 1.0 },
      { note: 'C5', time: 27.0, dur: 0.5 }, { note: 'D5', time: 27.6, dur: 0.5 }, { note: 'C5', time: 28.2, dur: 2.5 }
    ]
  },
  {
    title: "Enchanted",
    artist: "Taylor Swift",
    badge: "taylor",
    color: "#a78bfa",
    colorAccent: "#f3e8ff",
    cover: "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=300",
    lyrics: [
      { text: "Your eyes whispered, 'Have we met?'", time: 0 },
      { text: "Across the room your silhouette starts to make its way to me...", time: 4.0 },
      { text: "The playful conversation starts, counter all your quick remarks...", time: 8.5 },
      { text: "Like passing notes in secrecy.", time: 13.0 },
      { text: "It was enchanting to meet you...", time: 17.0 },
      { text: "All I can say is, I was enchanted to meet you. ✨", time: 21.5 },
      { text: "Please don't be in love with someone else...", time: 26.5 },
      { text: "Please don't have somebody waiting on you.", time: 31.0 }
    ],
    melody: [
      { note: 'A4', time: 0.0, dur: 0.5 }, { note: 'C#5', time: 0.6, dur: 0.5 }, { note: 'E5', time: 1.2, dur: 0.5 }, { note: 'F#5', time: 1.8, dur: 1.0 },
      { note: 'E5', time: 3.0, dur: 1.5 },
      { note: 'A4', time: 5.0, dur: 0.5 }, { note: 'C#5', time: 5.6, dur: 0.5 }, { note: 'E5', time: 6.2, dur: 0.5 }, { note: 'F#5', time: 6.8, dur: 1.0 },
      { note: 'C#5', time: 8.0, dur: 1.5 },
      { note: 'D5', time: 10.0, dur: 0.5 }, { note: 'C#5', time: 10.6, dur: 0.5 }, { note: 'B4', time: 11.2, dur: 0.5 }, { note: 'A4', time: 11.8, dur: 1.5 },
      { note: 'A4', time: 14.0, dur: 0.5 }, { note: 'B4', time: 14.6, dur: 0.5 }, { note: 'C#5', time: 15.2, dur: 2.0 },
      { note: 'E5', time: 17.5, dur: 0.5 }, { note: 'C#5', time: 18.1, dur: 0.5 }, { note: 'A5', time: 18.7, dur: 1.0 }, { note: 'G#5', time: 19.5, dur: 1.5 },
      { note: 'F#5', time: 21.5, dur: 0.5 }, { note: 'E5', time: 22.1, dur: 0.5 }, { note: 'D5', time: 22.7, dur: 1.0 }, { note: 'C#5', time: 23.5, dur: 1.5 },
      { note: 'B4', time: 26.0, dur: 0.5 }, { note: 'C#5', time: 26.6, dur: 0.5 }, { note: 'D5', time: 27.2, dur: 1.0 }, { note: 'C#5', time: 28.0, dur: 2.0 }
    ]
  },
  {
    title: "Espresso",
    artist: "Sabrina Carpenter",
    badge: "sabrina",
    color: "#d97706",
    colorAccent: "#fef3c7",
    cover: "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=300",
    lyrics: [
      { text: "Now he's thinkin' 'bout me every night, oh...", time: 0 },
      { text: "Is it that sweet? I guess so!", time: 3.5 },
      { text: "Say you can't sleep, baby, I know...", time: 7.0 },
      { text: "That's that me, espresso! ☕", time: 10.5 },
      { text: "Walked in and I dream-came-trued it for ya...", time: 14.0 },
      { text: "Soft skin and I perfumed it for ya...", time: 17.5 },
      { text: "Now he's thinkin' 'bout me every night, oh...", time: 21.0 },
      { text: "That's that me, espresso!", time: 24.5 }
    ],
    melody: [
      { note: 'A4', time: 0.0, dur: 0.3 }, { note: 'A4', time: 0.4, dur: 0.3 }, { note: 'C5', time: 0.8, dur: 0.3 }, { note: 'D5', time: 1.2, dur: 0.5 },
      { note: 'C5', time: 1.8, dur: 0.3 }, { note: 'A4', time: 2.2, dur: 0.3 }, { note: 'G4', time: 2.6, dur: 0.5 },
      { note: 'E4', time: 3.5, dur: 0.3 }, { note: 'G4', time: 3.9, dur: 0.3 }, { note: 'A4', time: 4.3, dur: 0.8 },
      { note: 'A4', time: 5.5, dur: 0.3 }, { note: 'A4', time: 5.9, dur: 0.3 }, { note: 'C5', time: 6.3, dur: 0.3 }, { note: 'D5', time: 6.7, dur: 0.5 },
      { note: 'E5', time: 7.3, dur: 0.3 }, { note: 'D5', time: 7.7, dur: 0.3 }, { note: 'C5', time: 8.1, dur: 0.8 },
      { note: 'C5', time: 9.2, dur: 0.3 }, { note: 'C5', time: 9.6, dur: 0.3 }, { note: 'A4', time: 10.0, dur: 0.3 }, { note: 'G4', time: 10.4, dur: 0.8 },
      { note: 'C5', time: 11.5, dur: 0.3 }, { note: 'A4', time: 11.9, dur: 0.3 }, { note: 'G4', time: 12.3, dur: 0.3 }, { note: 'A4', time: 12.7, dur: 1.0 }
    ]
  },
  {
    title: "Please Please Please",
    artist: "Sabrina Carpenter",
    badge: "sabrina",
    color: "#e11d48",
    colorAccent: "#ffe4e6",
    cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=300",
    lyrics: [
      { text: "Heartbreak is one thing, my ego's another...", time: 0 },
      { text: "Don't embarrass me, motherf...", time: 4.0 },
      { text: "Please, please, please...", time: 7.5 },
      { text: "Don't prove 'em right.", time: 10.5 },
      { text: "And don't shed one tear, for a change...", time: 13.5 },
      { text: "I've been crying enough for both of us.", time: 17.5 },
      { text: "Please, please, please... play nice. 🤫", time: 21.0 },
      { text: "Don't bring me to tears when I just did my makeup...", time: 25.0 }
    ],
    melody: [
      { note: 'E5', time: 0.0, dur: 0.4 }, { note: 'D5', time: 0.5, dur: 0.4 }, { note: 'E5', time: 1.0, dur: 0.4 }, { note: 'G5', time: 1.5, dur: 0.6 },
      { note: 'E5', time: 2.2, dur: 0.4 }, { note: 'D5', time: 2.7, dur: 0.4 }, { note: 'C5', time: 3.2, dur: 0.8 },
      { note: 'E5', time: 4.5, dur: 0.4 }, { note: 'D5', time: 5.0, dur: 0.4 }, { note: 'E5', time: 5.5, dur: 0.4 }, { note: 'A5', time: 6.0, dur: 0.8 },
      { note: 'G5', time: 7.5, dur: 0.8 }, { note: 'E5', time: 8.5, dur: 0.8 }, { note: 'D5', time: 9.5, dur: 1.2 },
      { note: 'E5', time: 11.2, dur: 0.4 }, { note: 'D5', time: 11.7, dur: 0.4 }, { note: 'C5', time: 12.2, dur: 1.5 }
    ]
  },
  {
    title: "Cruel Summer",
    artist: "Taylor Swift",
    badge: "taylor",
    color: "#f472b6",
    colorAccent: "#fce7f3",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300",
    lyrics: [
      { text: "Fever dream high in the quiet of the night...", time: 0 },
      { text: "You know that I caught it.", time: 3.5 },
      { text: "Bad, bad boy, shiny toy with a price...", time: 6.5 },
      { text: "You know that I bought it.", time: 9.5 },
      { text: "It's new, the shape of your body, it's blue...", time: 12.5 },
      { text: "The feeling I've got, and it's ooh...", time: 16.0 },
      { text: "It's a cruel summer with you. ☀️", time: 19.5 }
    ],
    melody: [
      { note: 'E5', time: 0.0, dur: 0.4 }, { note: 'D5', time: 0.5, dur: 0.4 }, { note: 'C5', time: 1.0, dur: 0.4 }, { note: 'A4', time: 1.5, dur: 0.6 },
      { note: 'C5', time: 2.2, dur: 0.4 }, { note: 'C5', time: 2.7, dur: 0.4 }, { note: 'D5', time: 3.2, dur: 0.8 },
      { note: 'E5', time: 4.5, dur: 0.4 }, { note: 'D5', time: 5.0, dur: 0.4 }, { note: 'C5', time: 5.5, dur: 0.4 }, { note: 'A4', time: 6.0, dur: 0.6 },
      { note: 'G5', time: 7.5, dur: 0.8 }, { note: 'E5', time: 8.5, dur: 0.8 }, { note: 'D5', time: 9.5, dur: 1.2 }
    ]
  },
  {
    title: "Nonsense",
    artist: "Sabrina Carpenter",
    badge: "sabrina",
    color: "#db2777",
    colorAccent: "#fdf2f8",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300",
    lyrics: [
      { text: "Think I only want one number in my phone...", time: 0 },
      { text: "I might change your contact name to 'Don't Leave Me Alone'...", time: 4.0 },
      { text: "You're my favorite song...", time: 8.0 },
      { text: "This is nonsense... 🤪", time: 11.0 }
    ],
    melody: [
      { note: 'G4', time: 0.0, dur: 0.3 }, { note: 'A4', time: 0.4, dur: 0.3 }, { note: 'C5', time: 0.8, dur: 0.5 },
      { note: 'C5', time: 1.5, dur: 0.3 }, { note: 'A4', time: 1.9, dur: 0.3 }, { note: 'G4', time: 2.3, dur: 0.5 },
      { note: 'A4', time: 3.0, dur: 0.3 }, { note: 'C5', time: 3.4, dur: 0.3 }, { note: 'E5', time: 3.8, dur: 0.8 },
      { note: 'D5', time: 5.0, dur: 0.3 }, { note: 'C5', time: 5.4, dur: 0.3 }, { note: 'D5', time: 5.8, dur: 0.8 }
    ]
  }
];

// ==========================================================================
// 1. INITS & DOM REFERENCES
// ==========================================================================
let audioCtx = null;
let activeMelodyTimeoutIds = [];
let songDurationTimer = null;
let currentPlaybackTime = 0;

const dom = {
  bgCanvas: document.getElementById('bg-canvas'),
  partnerName: document.getElementById('partner-name'),
  pageTitle: document.getElementById('page-title'),
  pageSubtitle: document.getElementById('page-subtitle'),
  
  tabBtns: document.querySelectorAll('.tab-btn'),
  sections: document.querySelectorAll('.content-section'),
  
  // Player DOM
  jukeboxCard: document.getElementById('jukebox-card'),
  tonearm: document.getElementById('tonearm'),
  vinylRecord: document.getElementById('vinyl-record'),
  vinylLabel: document.getElementById('vinyl-label'),
  playerTitle: document.getElementById('player-title'),
  playerArtist: document.getElementById('player-artist'),
  btnPlay: document.getElementById('btn-play'),
  playIcon: document.getElementById('play-icon'),
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  btnToggleInstrument: document.getElementById('btn-toggle-instrument'),
  instrumentLabel: document.getElementById('instrument-label'),
  playlistTracks: document.getElementById('playlist-tracks'),
  lyricsScroller: document.getElementById('lyrics-scroller'),
  btnAutoScroll: document.getElementById('btn-auto-scroll'),
  pianoKeys: document.getElementById('piano-keys'),
  
  // Games DOM
  gameCanvas: document.getElementById('game-canvas'),
  gameOverlay: document.getElementById('game-overlay'),
  btnStartGame: document.getElementById('btn-start-game'),
  overlayText: document.getElementById('overlay-text'),
  overlayDesc: document.getElementById('overlay-desc'),
  loveScoreTxt: document.getElementById('love-score-txt'),
  loveMeterFill: document.getElementById('love-meter-fill'),
  memoryGrid: document.getElementById('memory-grid'),
  
  // Gifts DOM
  gifts: [
    { container: document.getElementById('gift-1'), btn: document.getElementById('btn-gift-1') },
    { container: document.getElementById('gift-2'), btn: document.getElementById('btn-gift-2'), desc: document.getElementById('gift-2-desc') },
    { container: document.getElementById('gift-3'), btn: document.getElementById('btn-gift-3'), desc: document.getElementById('gift-3-desc') }
  ],
  
  // Modal DOM
  surpriseModal: document.getElementById('surprise-modal'),
  modalClose: document.getElementById('modal-close'),
  modalBodyContent: document.getElementById('modal-body-content')
};

// ==========================================================================
// 2. CANVAS BG HEART PARTICLES
// ==========================================================================
class HeartParticle {
  constructor(canvas) {
    this.canvas = canvas;
    this.reset();
    this.y = Math.random() * canvas.height; // Stagger initial load
  }
  
  reset() {
    this.x = Math.random() * this.canvas.width;
    this.y = this.canvas.height + 20;
    this.size = Math.random() * 12 + 6;
    this.speedY = Math.random() * 1.2 + 0.4;
    this.speedX = Math.random() * 0.6 - 0.3;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.color = Math.random() > 0.5 ? '#ff6b8b' : '#f472b6';
    this.wobbleSpeed = Math.random() * 0.02 + 0.01;
    this.wobble = Math.random() * Math.PI;
  }
  
  update() {
    this.y -= this.speedY;
    this.wobble += this.wobbleSpeed;
    this.x += Math.sin(this.wobble) * 0.4 + this.speedX;
    
    if (this.y < -20 || this.x < -20 || this.x > this.canvas.width + 20) {
      this.reset();
    }
  }
  
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    
    const x = this.x;
    const y = this.y;
    const size = this.size;
    
    // Draw romantic heart shape via bezierCurves
    ctx.moveTo(x, y + size / 4);
    ctx.quadraticCurveTo(x, y, x + size / 2, y);
    ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
    ctx.quadraticCurveTo(x + size, y + size * 0.7, x, y + size * 1.1);
    ctx.quadraticCurveTo(x - size, y + size * 0.7, x - size, y + size / 3);
    ctx.quadraticCurveTo(x - size, y, x - size / 2, y);
    ctx.quadraticCurveTo(x, y, x, y + size / 4);
    
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function initBgCanvas() {
  const canvas = dom.bgCanvas;
  const ctx = canvas.getContext('2d');
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();
  
  const particles = Array.from({ length: 45 }, () => new HeartParticle(canvas));
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw(ctx);
    });
    requestAnimationFrame(animate);
  }
  
  animate();
}

// ==========================================================================
// 3. SYNTH AUDIO ENGINE (Web Audio API)
// ==========================================================================
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Plays a beautiful soft chime note
function playChime(freq, duration = 0.8, delayTime = 0) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const playTime = now + delayTime;
    
    // Master Gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, playTime);
    masterGain.gain.linearRampToValueAtTime(0.22, playTime + 0.02); // Fast attack
    masterGain.gain.exponentialRampToValueAtTime(0.001, playTime + duration); // Smooth physical chime decay
    
    // Chime utilizes 2 oscillators: Main (Triangle) & Overtones (Sine) for glass clarity
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, playTime);
    
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.01, playTime); // Slight overtone detune
    
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, playTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, playTime + duration * 0.4); // Overtones decay faster
    
    // Delay effect node to give spaciousness
    const delay = ctx.createDelay();
    delay.delayTime.setValueAtTime(0.25, playTime);
    
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.3, playTime);
    
    // Connect Delay lines
    osc1.connect(masterGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(masterGain);
    
    masterGain.connect(ctx.destination);
    
    // Connect to feedback delay
    masterGain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(ctx.destination);
    
    // Start/Stop
    osc1.start(playTime);
    osc1.stop(playTime + duration + 0.5);
    osc2.start(playTime);
    osc2.stop(playTime + duration + 0.5);
  } catch (err) {
    console.warn("Synth chime failed: ", err);
  }
}

// Plays a beautiful melody list programmatically
function playScheduledMelody(melody) {
  stopAllScheduledMelodies();
  const ctx = getAudioContext();
  
  melody.forEach(item => {
    const freq = CHIME_FREQS[item.note];
    if (freq) {
      const timeoutId = setTimeout(() => {
        if (state.isMusicPlaying) {
          playChime(freq, item.dur * 1.5);
        }
      }, item.time * 1000);
      activeMelodyTimeoutIds.push(timeoutId);
    }
  });
}

function stopAllScheduledMelodies() {
  activeMelodyTimeoutIds.forEach(id => clearTimeout(id));
  activeMelodyTimeoutIds = [];
}

// Render dynamic on-screen piano bar key trigger
function renderPianoKeys() {
  const keys = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];
  dom.pianoKeys.innerHTML = '';
  
  keys.forEach(k => {
    const isSharp = k.includes('#');
    const keyBtn = document.createElement('div');
    keyBtn.className = `piano-key ${isSharp ? 'black-key' : 'white-key'}`;
    keyBtn.innerText = k;
    
    // Keyboard mouse & touch triggers
    const triggerKey = (e) => {
      e.preventDefault();
      getAudioContext();
      const freq = CHIME_FREQS[k];
      if (freq) playChime(freq, 1.2);
      
      keyBtn.classList.add('active');
      setTimeout(() => keyBtn.classList.remove('active'), 150);
    };
    
    keyBtn.addEventListener('mousedown', triggerKey);
    keyBtn.addEventListener('touchstart', triggerKey, { passive: false });
    
    dom.pianoKeys.appendChild(keyBtn);
  });
}

// Keyboard shortcuts for testing
window.addEventListener('keydown', (e) => {
  const keyMap = {
    'a': 'C4', 's': 'D4', 'd': 'E4', 'f': 'F4', 'g': 'G4', 'h': 'A4', 'j': 'B4',
    'k': 'C5', 'l': 'D5', ';': 'E5', 'q': 'F5', 'w': 'G5', 'e': 'A5', 'r': 'B5', 't': 'C6'
  };
  
  const targetNote = keyMap[e.key.toLowerCase()];
  if (targetNote && state.activeTab === 'music') {
    const freq = CHIME_FREQS[targetNote];
    if (freq) {
      playChime(freq, 1.2);
      
      // Flash UI Key active
      const keyElems = Array.from(dom.pianoKeys.children);
      const match = keyElems.find(el => el.innerText === targetNote);
      if (match) {
        match.classList.add('active');
        setTimeout(() => match.classList.remove('active'), 150);
      }
    }
  }
});


// ==========================================================================
// 4. MUSIC JUKEBOX INTERACTION
// ==========================================================================
function renderPlaylist() {
  dom.playlistTracks.innerHTML = '';
  
  tracks.forEach((track, index) => {
    const row = document.createElement('div');
    row.className = `track-item ${index === state.currentTrackIndex ? 'active' : ''}`;
    
    row.innerHTML = `
      <span class="track-num">${String(index + 1).padStart(2, '0')}</span>
      <div class="track-details">
        <div class="track-title">${track.title}</div>
        <div class="track-artist">${track.artist}</div>
      </div>
      <span class="track-badge badge-${track.badge}">${track.badge}</span>
    `;
    
    row.addEventListener('click', () => {
      selectTrack(index);
    });
    
    dom.playlistTracks.appendChild(row);
  });
}

function selectTrack(index) {
  state.currentTrackIndex = index;
  const track = tracks[index];
  
  // Highlight track item
  const children = Array.from(dom.playlistTracks.children);
  children.forEach((c, idx) => {
    if (idx === index) c.classList.add('active');
    else c.classList.remove('active');
  });
  
  // Update Player UI
  dom.playerTitle.innerText = track.title;
  dom.playerArtist.innerText = track.artist;
  dom.vinylLabel.style.backgroundImage = `url('${track.cover}')`;
  
  // Dynamically change core custom themes depending on active track
  document.documentElement.style.setProperty('--song-color-primary', track.color);
  document.documentElement.style.setProperty('--song-color-accent', track.colorAccent);
  
  // Reload lyrics
  renderLyrics(track.lyrics);
  
  // If playing, start synth
  if (state.isMusicPlaying) {
    startPlayback();
  } else {
    resetPlayback();
  }
}

function renderLyrics(lyrics) {
  dom.lyricsScroller.innerHTML = '';
  
  lyrics.forEach((line, index) => {
    const lineEl = document.createElement('div');
    lineEl.className = `lyric-line ${index === 0 ? 'active' : ''}`;
    lineEl.innerText = line.text;
    
    lineEl.addEventListener('click', () => {
      // Seek lyric time
      currentPlaybackTime = line.time;
      updateLyricsHighlight(line.time);
      if (state.isMusicPlaying) {
        // Reschedule notes from that point
        const currentTrack = tracks[state.currentTrackIndex];
        const remainingMelody = currentTrack.melody.filter(item => item.time >= currentPlaybackTime);
        // adjust timings relative to now
        const offsetMelody = remainingMelody.map(item => ({
          ...item,
          time: item.time - currentPlaybackTime
        }));
        playScheduledMelody(offsetMelody);
      }
    });
    
    dom.lyricsScroller.appendChild(lineEl);
  });
  
  dom.lyricsScroller.scrollTop = 0;
}

function updateLyricsHighlight(time) {
  const currentTrack = tracks[state.currentTrackIndex];
  const lyricElements = dom.lyricsScroller.children;
  
  let activeIndex = 0;
  for (let i = 0; i < currentTrack.lyrics.length; i++) {
    if (time >= currentTrack.lyrics[i].time) {
      activeIndex = i;
    }
  }
  
  Array.from(lyricElements).forEach((el, index) => {
    if (index === activeIndex) {
      el.classList.add('active');
      if (state.autoScrollLyrics) {
        const parentRect = dom.lyricsScroller.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const scrollOffset = el.offsetTop - dom.lyricsScroller.offsetTop - (parentRect.height / 2) + (elRect.height / 2);
        dom.lyricsScroller.scrollTop = scrollOffset;
      }
    } else {
      el.classList.remove('active');
    }
  });
}

function togglePlayback() {
  getAudioContext();
  if (state.isMusicPlaying) {
    pausePlayback();
  } else {
    startPlayback();
  }
}

function startPlayback() {
  state.isMusicPlaying = true;
  
  dom.vinylRecord.classList.add('playing');
  dom.vinylRecord.classList.remove('paused');
  dom.tonearm.classList.add('playing');
  
  dom.playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'; // Pause symbol
  
  const currentTrack = tracks[state.currentTrackIndex];
  
  // Start scheduling synth notes
  const remainingMelody = currentTrack.melody.filter(item => item.time >= currentPlaybackTime);
  const offsetMelody = remainingMelody.map(item => ({
    ...item,
    time: item.time - currentPlaybackTime
  }));
  
  playScheduledMelody(offsetMelody);
  
  // Timer for lyrics scroller
  clearInterval(songDurationTimer);
  const timeStep = 0.1;
  songDurationTimer = setInterval(() => {
    currentPlaybackTime += timeStep;
    updateLyricsHighlight(currentPlaybackTime);
    
    // Check loop end
    const lastLyric = currentTrack.lyrics[currentTrack.lyrics.length - 1];
    if (currentPlaybackTime > lastLyric.time + 6.0) {
      // Loop or go next
      nextTrack();
    }
  }, timeStep * 1000);
}

function pausePlayback() {
  state.isMusicPlaying = false;
  
  dom.vinylRecord.classList.add('paused');
  dom.tonearm.classList.remove('playing');
  dom.playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>'; // Play symbol
  
  stopAllScheduledMelodies();
  clearInterval(songDurationTimer);
}

function resetPlayback() {
  currentPlaybackTime = 0;
  pausePlayback();
  dom.vinylRecord.classList.remove('playing');
  dom.vinylRecord.classList.remove('paused');
  updateLyricsHighlight(0);
}

function nextTrack() {
  resetPlayback();
  let nextIdx = state.currentTrackIndex + 1;
  if (nextIdx >= tracks.length) nextIdx = 0;
  selectTrack(nextIdx);
  setTimeout(() => { if (state.isMusicPlaying) startPlayback(); }, 200);
}

function prevTrack() {
  resetPlayback();
  let prevIdx = state.currentTrackIndex - 1;
  if (prevIdx < 0) prevIdx = tracks.length - 1;
  selectTrack(prevIdx);
  setTimeout(() => { if (state.isMusicPlaying) startPlayback(); }, 200);
}


// ==========================================================================
// 5. ARCADE CORE GAME 1: HEART CATCHER (Canvas)
// ==========================================================================
let catcherGame = {
  active: false,
  canvas: null,
  ctx: null,
  basket: { x: 180, y: 260, w: 70, h: 20, speed: 20 },
  items: [],
  spawnTimer: 0,
  score: 0,
  animationId: null,
  bgHue: 0,
  touchX: 0
};

function initCatcherGame() {
  catcherGame.canvas = dom.gameCanvas;
  catcherGame.ctx = catcherGame.canvas.getContext('2d');
  
  // Bind inputs
  window.addEventListener('keydown', (e) => {
    if (!catcherGame.active) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') {
      catcherGame.basket.x = Math.max(0, catcherGame.basket.x - catcherGame.basket.speed);
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
      catcherGame.basket.x = Math.min(catcherGame.canvas.width - catcherGame.basket.w, catcherGame.basket.x + catcherGame.basket.speed);
    }
  });
  
  catcherGame.canvas.addEventListener('mousemove', (e) => {
    if (!catcherGame.active) return;
    const rect = catcherGame.canvas.getBoundingClientRect();
    const scaleX = catcherGame.canvas.width / rect.width;
    const mX = (e.clientX - rect.left) * scaleX;
    
    catcherGame.basket.x = Math.min(
      catcherGame.canvas.width - catcherGame.basket.w,
      Math.max(0, mX - catcherGame.basket.w / 2)
    );
  });
  
  catcherGame.canvas.addEventListener('touchmove', (e) => {
    if (!catcherGame.active) return;
    e.preventDefault();
    const rect = catcherGame.canvas.getBoundingClientRect();
    const scaleX = catcherGame.canvas.width / rect.width;
    const tX = (e.touches[0].clientX - rect.left) * scaleX;
    
    catcherGame.basket.x = Math.min(
      catcherGame.canvas.width - catcherGame.basket.w,
      Math.max(0, tX - catcherGame.basket.w / 2)
    );
  }, { passive: false });
}

function startCatcherGame() {
  getAudioContext();
  catcherGame.active = true;
  catcherGame.score = 0;
  catcherGame.items = [];
  catcherGame.basket.x = catcherGame.canvas.width / 2 - catcherGame.basket.w / 2;
  
  dom.gameOverlay.style.opacity = '0';
  dom.gameOverlay.style.pointerEvents = 'none';
  
  updateLoveMeter(0);
  
  if (catcherGame.animationId) cancelAnimationFrame(catcherGame.animationId);
  gameLoop();
}

function stopCatcherGame(status = 'win') {
  catcherGame.active = false;
  cancelAnimationFrame(catcherGame.animationId);
  
  dom.gameOverlay.style.opacity = '1';
  dom.gameOverlay.style.pointerEvents = 'auto';
  
  if (status === 'win') {
    dom.overlayText.innerText = "🏆 You Won! Love Meter Full!";
    dom.overlayDesc.innerText = "❤️ You unlocked the Golden Gift Box in Surprises! Go unwrap it!";
    dom.btnStartGame.innerText = "Play Again";
    
    state.unlockedGifts.gift3 = true;
    updateGiftUnlockStatus();
    
    // Shoot celebratory confetti!
    shootScreenConfetti();
    playChime(523.25, 0.4, 0); // E5
    playChime(659.25, 0.4, 0.1); // G5
    playChime(880.00, 0.8, 0.2); // C6
  } else {
    dom.overlayText.innerText = "Game Over!";
    dom.overlayDesc.innerText = "Gray storm clouds broke your combo. Try again sweetie!";
    dom.btnStartGame.innerText = "Retry Game";
  }
}

function spawnItem() {
  const types = [
    { type: 'heart', color: '#ff4e7c', points: 10, speed: 2, size: 10, symbol: '❤️' },
    { type: 'star', color: '#fbbf24', points: 20, speed: 3.5, size: 8, symbol: '✨' },
    { type: 'cloud', color: '#94a3b8', points: -15, speed: 1.5, size: 14, symbol: '☁️' }
  ];
  
  const rng = Math.random();
  let selected = types[0]; // 60% heart
  if (rng > 0.6 && rng <= 0.8) selected = types[1]; // 20% star
  else if (rng > 0.8) selected = types[2]; // 20% cloud
  
  catcherGame.items.push({
    x: Math.random() * (catcherGame.canvas.width - 30) + 15,
    y: -20,
    ...selected
  });
}

function gameLoop() {
  if (!catcherGame.active) return;
  
  const ctx = catcherGame.ctx;
  const canvas = catcherGame.canvas;
  
  // Clear canvas with romantic aesthetic sunset gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#fee2e2');
  grad.addColorStop(1, '#ffedd5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Spawn schedule
  catcherGame.spawnTimer++;
  if (catcherGame.spawnTimer > 45) {
    spawnItem();
    catcherGame.spawnTimer = 0;
  }
  
  // Draw basket / cart
  ctx.save();
  ctx.fillStyle = '#ff6b8b';
  ctx.shadowColor = 'rgba(255, 107, 139, 0.4)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  // rounded premium basket design
  ctx.roundRect(catcherGame.basket.x, catcherGame.basket.y, catcherGame.basket.w, catcherGame.basket.h, 10);
  ctx.fill();
  
  // draw basket lace ribbon
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(catcherGame.basket.x, catcherGame.basket.y + catcherGame.basket.h / 3, catcherGame.basket.w, 4);
  ctx.fillStyle = '#db2777';
  ctx.font = '11px sans-serif';
  ctx.fillText("Catch Love", catcherGame.basket.x + 8, catcherGame.basket.y + 14);
  ctx.restore();
  
  // Loop items
  for (let i = catcherGame.items.length - 1; i >= 0; i--) {
    let item = catcherGame.items[i];
    item.y += item.speed;
    
    // Draw item
    ctx.save();
    ctx.font = `${item.size * 2}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.symbol, item.x, item.y);
    ctx.restore();
    
    // Collision check
    const bottomCollision = (item.y + item.size >= catcherGame.basket.y) &&
                            (item.y - item.size <= catcherGame.basket.y + catcherGame.basket.h);
    const sideCollision = (item.x + item.size >= catcherGame.basket.x) &&
                          (item.x - item.size <= catcherGame.basket.x + catcherGame.basket.w);
    
    if (bottomCollision && sideCollision) {
      // Caught!
      catcherGame.items.splice(i, 1);
      catcherGame.score = Math.max(0, catcherGame.score + item.points);
      updateLoveMeter(catcherGame.score);
      
      // Sound chime trigger on catch
      if (item.type === 'heart') playChime(440, 0.2);
      else if (item.type === 'star') playChime(587.33, 0.3);
      else playChime(196, 0.4); // Bad cloud
      
      // Victory condition
      if (catcherGame.score >= 100) {
        stopCatcherGame('win');
        return;
      }
      continue;
    }
    
    // Remove out of bound
    if (item.y > canvas.height + 20) {
      catcherGame.items.splice(i, 1);
      if (item.type === 'heart') {
        // Playful deduction penalty for letting heart fall
        catcherGame.score = Math.max(0, catcherGame.score - 5);
        updateLoveMeter(catcherGame.score);
      }
    }
  }
  
  catcherGame.animationId = requestAnimationFrame(gameLoop);
}

function updateLoveMeter(score) {
  dom.loveScoreTxt.innerText = `${score} / 100 Hearts`;
  dom.loveMeterFill.style.width = `${score}%`;
}


// ==========================================================================
// 6. ARCADE GAME 2: LOVE MEMORY MATCH
// ==========================================================================
let memoryCards = [];
let firstFlippedCard = null;
let secondFlippedCard = null;
let lockCardFlips = false;
let matchesFound = 0;

// Romantic matching symbols
const CARD_SYMBOLS = [
  '❤️', '🌹', '💍', '💌', '🧸', '🏰', '🎈', '🍫'
];

function initMemoryGame() {
  matchesFound = 0;
  dom.memoryGrid.innerHTML = '';
  firstFlippedCard = null;
  secondFlippedCard = null;
  lockCardFlips = false;
  
  // Double deck and shuffle
  const deck = [...CARD_SYMBOLS, ...CARD_SYMBOLS];
  shuffle(deck);
  
  deck.forEach((symbol, index) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.dataset.symbol = symbol;
    card.dataset.index = index;
    
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front"></div>
        <div class="card-back">${symbol}</div>
      </div>
    `;
    
    card.addEventListener('click', () => handleMemoryCardFlip(card));
    dom.memoryGrid.appendChild(card);
  });
}

function handleMemoryCardFlip(card) {
  if (lockCardFlips) return;
  if (card === firstFlippedCard) return;
  if (card.classList.contains('matched')) return;
  
  getAudioContext();
  playChime(329.63, 0.15); // E4 flip sound
  
  card.classList.add('flipped');
  
  if (!firstFlippedCard) {
    firstFlippedCard = card;
    return;
  }
  
  secondFlippedCard = card;
  lockCardFlips = true;
  
  // Check match
  const isMatch = firstFlippedCard.dataset.symbol === secondFlippedCard.dataset.symbol;
  if (isMatch) {
    markAsMatched();
  } else {
    resetFlippedCards();
  }
}

function markAsMatched() {
  firstFlippedCard.classList.add('matched');
  secondFlippedCard.classList.add('matched');
  
  matchesFound++;
  
  playChime(493.88, 0.2); // Success chime
  playChime(587.33, 0.3, 0.05);
  
  firstFlippedCard = null;
  secondFlippedCard = null;
  lockCardFlips = false;
  
  // Win check
  if (matchesFound === CARD_SYMBOLS.length) {
    setTimeout(() => {
      state.unlockedGifts.gift2 = true;
      updateGiftUnlockStatus();
      shootScreenConfetti();
      
      // Inject completion message
      openSurpriseModal(`
        <div class="proposal-box">
          <div class="proposal-gif">🧩</div>
          <h3 class="proposal-title">Memory Complete!</h3>
          <p>You matched every symbol perfectly, sweetie!</p>
          <div class="coupon-card" style="margin-top: 1rem;">
            <div class="coupon-desc">"Every match reminded me of a reason why I love you."</div>
          </div>
          <p style="color: var(--color-primary-dark); font-weight:700;">❤️ Silver Gift Box Unlocked in Surprises! ❤️</p>
        </div>
      `);
    }, 800);
  }
}

function resetFlippedCards() {
  setTimeout(() => {
    firstFlippedCard.classList.remove('flipped');
    secondFlippedCard.classList.remove('flipped');
    
    firstFlippedCard = null;
    secondFlippedCard = null;
    lockCardFlips = false;
  }, 1000);
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}


// ==========================================================================
// 7. SURPRISE GIFTS BOX UNWRAP & CONFETTI DUSTING
// ==========================================================================
function updateGiftUnlockStatus() {
  dom.gifts.forEach((gift, idx) => {
    const unlocked = state.unlockedGifts[`gift${idx + 1}`];
    if (unlocked) {
      gift.container.classList.remove('disabled');
      gift.btn.disabled = false;
      gift.btn.innerText = state.openedGifts[`gift${idx+1}`] ? "View Surprise" : "Open Gift";
      if (gift.desc) gift.desc.innerText = "Unlocked & Ready to Unwrap!";
    } else {
      gift.container.classList.add('disabled');
      gift.btn.disabled = true;
      gift.btn.innerText = "Locked";
    }
  });
}

function handleGiftOpen(boxNum) {
  getAudioContext();
  const gift = dom.gifts[boxNum - 1];
  
  if (state.openedGifts[`gift${boxNum}`]) {
    // Already opened, just show modal
    showGiftSurprise(boxNum);
    return;
  }
  
  // Unopened, trigger open animation sequence
  gift.container.classList.add('opened');
  state.openedGifts[`gift${boxNum}`] = true;
  gift.btn.innerText = "View Surprise";
  
  // Confetti explosion from center of gift element
  const rect = gift.container.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  
  // Sound sequence
  playChime(261.63, 0.15, 0); // C4
  playChime(329.63, 0.15, 0.08); // E4
  playChime(392.00, 0.15, 0.16); // G4
  playChime(523.25, 0.4, 0.24); // C5
  
  setTimeout(() => {
    shootConfettiFromCoord(x, y);
    showGiftSurprise(boxNum);
  }, 600);
}

function showGiftSurprise(boxNum) {
  let content = '';
  
  if (boxNum === 1) {
    // Copper Box: Romantic customized love letter
    content = `
      <div>
        <div style="font-size: 3rem; margin-bottom: 0.5rem;">💌</div>
        <h3 class="proposal-title" style="margin-bottom: 1rem;">A Letter For You</h3>
        <div style="font-family: var(--font-cursive); font-size: 2.2rem; line-height: 1.2; text-align: left; background: #fffdf5; padding: 2rem; border-radius: 16px; border: 1.5px solid #fef08a; box-shadow: inset 0 2px 10px rgba(0,0,0,0.03); color: #7c2d12;">
          Dearest ${state.partnerName},<br><br>
          I wanted to make something truly special to show you how much you mean to me. You bring so much color, songs, and happiness into my life. <br><br>
          Whether we're catching hearts, jamming to Sabrina Carpenter, or laughing at Taylor Swift lyrics, every second with you is my absolute favorite.<br><br>
          Thank you for being my person. Always.<br><br>
          With all my love ❤️
        </div>
      </div>
    `;
  } else if (boxNum === 2) {
    // Silver Box: Digital Coupon sheet selection
    content = `
      <div>
        <div style="font-size: 3rem; margin-bottom: 0.5rem;">🎟️</div>
        <h3 class="proposal-title">Your Love Vouchers</h3>
        <p style="font-size: 0.85rem; color:#64748b; margin-bottom:1rem;">Select a coupon to redeem it instantly!</p>
        
        <div style="display:flex; flex-direction:column; gap:0.75rem;" id="coupon-list">
          <div class="coupon-card" style="cursor:pointer; transition:all 0.3s;" onclick="redeemCoupon(this, 'Unlimited Warm Hugs & Cuddles')">
            <div class="coupon-value">✨ Infinite Warm Hugs ✨</div>
            <div class="coupon-desc">Good for a warm embrace anytime, anywhere, no questions asked.</div>
            <div class="coupon-expiry">No Expiry | Tap to Redeem</div>
          </div>
          <div class="coupon-card" style="cursor:pointer; transition:all 0.3s;" onclick="redeemCoupon(this, 'A Movie Night Choice of Your Liking')">
            <div class="coupon-value">🍿 Movie Selection Rights 🍿</div>
            <div class="coupon-desc">You choose the movie, and I will gladly buy the snacks and watch without complaining!</div>
            <div class="coupon-expiry">1 Use Left | Tap to Redeem</div>
          </div>
          <div class="coupon-card" style="cursor:pointer; transition:all 0.3s;" onclick="redeemCoupon(this, 'A Special Dinner Date of Choice')">
            <div class="coupon-value">🕯️ Magical Dinner Date 🕯️</div>
            <div class="coupon-desc">Redeemable for a gorgeous dinner date at any restaurant you desire.</div>
            <div class="coupon-expiry">1 Use Left | Tap to Redeem</div>
          </div>
        </div>
      </div>
    `;
  } else if (boxNum === 3) {
    // Golden Box: Cute Proposal box with a moving "No" button
    content = `
      <div class="proposal-box" id="proposal-box-wrapper">
        <div class="proposal-gif">💖</div>
        <h3 class="proposal-title">I have one final question...</h3>
        <p class="proposal-subtitle">Will you be my forever partner?</p>
        
        <div class="proposal-buttons">
          <button class="proposal-btn btn-yes" id="proposal-yes">YES! ❤️</button>
          <button class="proposal-btn btn-no" id="proposal-no">No 💔</button>
        </div>
      </div>
    `;
  }
  
  openSurpriseModal(content);
  
  // Bind events if box 3 proposal
  if (boxNum === 3) {
    setTimeout(bindProposalEvents, 100);
  }
}

// Global coupon redeemer
window.redeemCoupon = function(cardEl, name) {
  getAudioContext();
  playChime(523.25, 0.1);
  playChime(659.25, 0.4, 0.05);
  
  cardEl.style.transform = 'scale(0.95)';
  cardEl.style.opacity = '0.75';
  cardEl.style.pointerEvents = 'none';
  cardEl.style.borderColor = '#10b981';
  cardEl.style.background = '#f0fdf4';
  
  const expiryEl = cardEl.querySelector('.coupon-expiry');
  if (expiryEl) {
    expiryEl.innerText = "🎉 REDEEMED SUCCESSFULLY! 🎉";
    expiryEl.style.color = '#10b981';
  }
  
  shootScreenConfetti();
};

function bindProposalEvents() {
  const btnYes = document.getElementById('proposal-yes');
  const btnNo = document.getElementById('proposal-no');
  const wrapper = document.getElementById('proposal-box-wrapper');
  
  if (!btnYes || !btnNo || !wrapper) return;
  
  // Yes click triggers ultimate happiness
  btnYes.addEventListener('click', () => {
    shootScreenConfetti();
    playChime(523.25, 0.5, 0);
    playChime(659.25, 0.5, 0.1);
    playChime(783.99, 0.5, 0.2);
    playChime(1046.50, 1.2, 0.3);
    
    wrapper.innerHTML = `
      <div style="text-align: center; animation: float 3s infinite ease-in-out;">
        <div style="font-size: 5rem; margin-bottom: 1rem;">🎉</div>
        <h3 class="proposal-title" style="color: var(--color-primary-dark);">YAAAAAY!</h3>
        <p class="proposal-subtitle" style="margin-top: 0.5rem;">My heart belongs to you!</p>
        <p style="color: #64748b; font-size: 0.95rem; margin-top: 1rem;">This coupon for lifetime joy is officially signed and stamped.</p>
        <div style="margin-top: 2rem; padding: 1.5rem; border: 2px solid #34d399; background:#ecfdf5; border-radius:16px;">
          <h4 style="color:#065f46;">❤️ Official Player 2 Certificate ❤️</h4>
          <p style="font-size: 0.8rem; color:#047857; margin-top:0.5rem;">Congratulations! You have completed the magical world!</p>
        </div>
      </div>
    `;
  });
  
  // Make "No" button move away on hover or touch!
  const avoidNo = () => {
    // Get boundary coordinates of modal box
    const modalContent = document.querySelector('.modal-content');
    const modalRect = modalContent.getBoundingClientRect();
    
    // Choose random spot inside modal borders
    // Let's keep it safe so it doesn't escape outside modal
    const margin = 70;
    const maxX = modalRect.width - margin * 2;
    const maxY = modalRect.height - margin * 2;
    
    const randomX = Math.random() * maxX + margin - modalRect.width/2;
    const randomY = Math.random() * maxY + margin - modalRect.height/2;
    
    btnNo.style.transform = `translate(${randomX}px, ${randomY}px)`;
    playChime(196, 0.1); // funny fail boop sound
  };
  
  btnNo.addEventListener('mouseover', avoidNo);
  btnNo.addEventListener('touchstart', avoidNo, { passive: true });
}


// Confetti explosion generator (Particle-based)
function shootConfettiFromCoord(coordX, coordY) {
  // Spawn temporary absolute element container for debris
  const total = 50;
  for (let i = 0; i < total; i++) {
    const el = document.createElement('div');
    el.style.position = 'fixed';
    el.style.left = `${coordX}px`;
    el.style.top = `${coordY}px`;
    el.style.width = `${Math.random() * 8 + 6}px`;
    el.style.height = `${Math.random() * 8 + 6}px`;
    
    const colors = ['#ff4e7c', '#f472b6', '#a78bfa', '#fbbf24', '#38bdf8', '#34d399'];
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    el.style.zIndex = '999';
    el.style.pointerEvents = 'none';
    
    // physics velocities
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 8 + 4;
    let velX = Math.cos(angle) * speed;
    let velY = Math.sin(angle) * speed - 3; // slight upward force
    
    document.body.appendChild(el);
    
    let lifespan = 100;
    let rotation = Math.random() * 360;
    const rotSpeed = Math.random() * 10 - 5;
    
    const updateConfetti = () => {
      lifespan--;
      velY += 0.2; // gravity
      velX *= 0.98; // air drag
      
      const left = parseFloat(el.style.left) + velX;
      const top = parseFloat(el.style.top) + velY;
      rotation += rotSpeed;
      
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.transform = `rotate(${rotation}deg)`;
      el.style.opacity = `${lifespan / 100}`;
      
      if (lifespan > 0) {
        requestAnimationFrame(updateConfetti);
      } else {
        el.remove();
      }
    };
    
    requestAnimationFrame(updateConfetti);
  }
}

// Shoots celebratory full-screen confetti
function shootScreenConfetti() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  
  shootConfettiFromCoord(w * 0.2, h * 0.4);
  shootConfettiFromCoord(w * 0.5, h * 0.3);
  shootConfettiFromCoord(w * 0.8, h * 0.4);
}


// ==========================================================================
// 8. TABS CONTROLLER & MODALS
// ==========================================================================
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Highlight tab buttons
  dom.tabBtns.forEach(btn => {
    if (btn.dataset.tab === tabId) btn.classList.add('active');
    else btn.classList.remove('active');
  });
  
  // Swap sections
  dom.sections.forEach(sec => {
    if (sec.id === `${tabId}-section`) sec.classList.add('active');
    else sec.classList.remove('active');
  });
  
  // Game lifecycle management
  if (tabId !== 'games') {
    if (catcherGame.active) stopCatcherGame('abort');
  }
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openSurpriseModal(htmlContent) {
  dom.modalBodyContent.innerHTML = htmlContent;
  dom.surpriseModal.classList.add('active');
}

function closeSurpriseModal() {
  dom.surpriseModal.classList.remove('active');
  // Pause any game overlay triggers that were waiting
  if (catcherGame.score >= 100 && catcherGame.active) {
    stopCatcherGame('win');
  }
}


// ==========================================================================
// 9. EVENT LISTENERS SETUP & BOOTSTRAPPING
// ==========================================================================
function bindMainEvents() {
  
  // Tab change
  dom.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  
  // Partner name customization scroller
  dom.partnerName.addEventListener('input', (e) => {
    const val = e.target.value.trim() || 'My Favorite Person';
    state.partnerName = val;
    dom.pageSubtitle.innerText = `A little world made just for you, ${val}`;
  });
  
  // Jukebox Controls
  dom.btnPlay.addEventListener('click', togglePlayback);
  dom.btnNext.addEventListener('click', nextTrack);
  dom.btnPrev.addEventListener('click', prevTrack);
  
  dom.btnToggleInstrument.addEventListener('click', () => {
    getAudioContext();
    // Fun toggle message or simple chime preview
    playChime(523.25, 0.5);
    playChime(659.25, 0.5, 0.08);
  });
  
  dom.btnAutoScroll.addEventListener('click', () => {
    state.autoScrollLyrics = !state.autoScrollLyrics;
    dom.btnAutoScroll.innerText = `Auto-Scroll: ${state.autoScrollLyrics ? 'ON' : 'OFF'}`;
  });
  
  // Games
  dom.btnStartGame.addEventListener('click', startCatcherGame);
  
  // Gifts
  dom.gifts[0].btn.addEventListener('click', () => handleGiftOpen(1));
  dom.gifts[1].btn.addEventListener('click', () => handleGiftOpen(2));
  dom.gifts[2].btn.addEventListener('click', () => handleGiftOpen(3));
  
  dom.gifts[0].container.addEventListener('click', () => handleGiftOpen(1));
  dom.gifts[1].container.addEventListener('click', () => {
    if (state.unlockedGifts.gift2) handleGiftOpen(2);
  });
  dom.gifts[2].container.addEventListener('click', () => {
    if (state.unlockedGifts.gift3) handleGiftOpen(3);
  });
  
  // Modals
  dom.modalClose.addEventListener('click', closeSurpriseModal);
  dom.surpriseModal.addEventListener('click', (e) => {
    if (e.target === dom.surpriseModal) closeSurpriseModal();
  });
}

// Initial application bootstrap
function bootstrap() {
  initBgCanvas();
  renderPianoKeys();
  renderPlaylist();
  selectTrack(0); // Load track 1 Lover
  
  initCatcherGame();
  initMemoryGame();
  
  updateGiftUnlockStatus();
  bindMainEvents();
  
  // Welcome log console message
  console.log("%cMade with ❤️ for a special person.", "color: #ff6b8b; font-size: 20px; font-weight: bold;");
}

window.addEventListener('DOMContentLoaded', bootstrap);
