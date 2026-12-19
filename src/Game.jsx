import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  ShieldCheck,
  Zap,
  RotateCcw,
  Compass,
  ArrowDown,
  ArrowUp,
  Sparkles,
  ArrowLeft,
  Crown,
  Heart,
  Dices,
  Skull,
  TrendingUp,
  TrendingDown,
  X,
  Info,
  Download,
  Share,
  PlusSquare,
} from 'lucide-react';
import { useLang, LanguageToggle } from './i18n/index.jsx';
import { formatSquareDetail, descriptionKey } from './refText.js';
import { useInstall } from './install.js';

// --- CONSTANTS & DATA ---
const ROWS = 8;
const COLS = 9;
const TOTAL_SQUARES = ROWS * COLS;
const WINNING_SQUARES = [67, 68, 69];


const getLokaLevel = (squareNum) => Math.floor((squareNum - 1) / COLS) + 1;

// Row tint per loka — keyed by row index from bottom (0 = loka 1)
const lokaRowTints = {
  0: '#fde6c8', // brown   — Bhu-loka
  1: '#fecaca', // red     — Bhuva-loka
  2: '#fed7aa', // orange  — Svarga-loka
  3: '#fef08a', // yellow  — Mahaloka
  4: '#bbf7d0', // green   — Janaloka
  5: '#bfdbfe', // blue    — Tapa-loka
  6: '#c7d2fe', // indigo  — Satya-loka
  7: '#ddd6fe', // violet  — Brahman-loka
};




const getSquareCoords = (num, verticalOffset = 'center') => {
  const rowFromBottom = Math.floor((num - 1) / COLS);
  const colIndex = (num - 1) % COLS;
  const actualCol = rowFromBottom % 2 === 0 ? colIndex : (COLS - 1) - colIndex;

  const cellWidth = 100 / COLS;
  const cellHeight = 100 / ROWS;

  const x = actualCol * cellWidth + (cellWidth / 2);
  let yBase = (ROWS - rowFromBottom - 1) * cellHeight;

  let y;
  if (verticalOffset === 'top') y = yBase + (cellHeight * 0.2);
  else if (verticalOffset === 'bottom') y = yBase + (cellHeight * 0.8);
  else y = yBase + (cellHeight / 2);

  return { x, y };
};

// Soft-hyphen break points for long English words in the tiny board cells.
const SOFT_HYPHENS = {
  Compassion: 'Compas\u00ADsion',
  Discrimination: 'Discrimi\u00ADnation',
  Righteousness: 'Righteous\u00ADness',
  Unrighteousness: 'Unrighte\u00ADousness',
  Unrighteous: 'Unrighte\u00ADous',
};
const cellLabelEn = (label = '') => label.split(' ').map((w) => SOFT_HYPHENS[w] || w).join(' ');

const getCellColor = (num) => {
  if (WINNING_SQUARES.includes(num)) return '#fef3c7';
  const rowFromBottom = Math.floor((num - 1) / COLS);
  return rowFromBottom % 2 === 0 ? '#ffffff' : '#f8fafc';
};

const DiceFace = ({ value, className = "w-14 h-14" }) => {
  const dots = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  return (
    <div className={`${className} bg-red-600 rounded-2xl grid grid-cols-3 grid-rows-3 p-2 gap-1 shadow-inner border-2 border-red-700`}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex items-center justify-center">
          {dots[value]?.includes(i) && (
            <div className="w-full h-full max-w-[80%] max-h-[80%] bg-white rounded-full shadow-sm" />
          )}
        </div>
      ))}
    </div>
  );
};

// Resting opacity of snakes & ladders on the board; the active one goes fully opaque.
const OVERLAY_REST_OPACITY = 0.55;

const animateFor = (duration, onFrame) => new Promise((resolve) => {
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    onFrame(p);
    if (p < 1) requestAnimationFrame(step);
    else resolve();
  };
  requestAnimationFrame(step);
});

const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

// A 3D die (opposite faces add to 7). The cube's rotation decides which face
// points at the viewer; these rotations bring each value to the front.
const DIE_FACES = [
  { v: 1, t: '' },
  { v: 6, t: 'rotateY(180deg)' },
  { v: 3, t: 'rotateY(90deg)' },
  { v: 4, t: 'rotateY(-90deg)' },
  { v: 2, t: 'rotateX(90deg)' },
  { v: 5, t: 'rotateX(-90deg)' },
];
const DIE_REST = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };

const Dice3D = ({ size, anim }) => {
  const half = size / 2;
  const lift = anim.h; // 0 on the board, up to 1 at the top of a bounce
  return (
    <>
      {/* shadow on the board */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: `${anim.x}%`,
          top: `${anim.y}%`,
          width: size * 1.05,
          height: size * 0.5,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 70%)',
          transform: `translate(calc(-50% + ${size * 0.08 + lift * size * 0.35}px), calc(${lift * size * 0.45}px)) scale(${1 - lift * 0.35})`,
          opacity: 0.9 - lift * 0.45,
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          left: `${anim.x}%`,
          top: `${anim.y}%`,
          width: size,
          height: size,
          perspective: size * 7,
          transform: `translate(-50%, calc(-50% - ${lift * size * 0.9}px)) scale(${1 + lift * 0.35})`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: size,
            height: size,
            transformStyle: 'preserve-3d',
            transform: `rotateZ(${anim.rz}deg) rotateX(${anim.rx}deg) rotateY(${anim.ry}deg)`,
          }}
        >
          {/* solid core: fills the gaps at the rounded edges */}
          {!anim.settled && ['', 'rotateY(90deg)', 'rotateX(90deg)'].map((t) => (
            <div key={t || 'core'} style={{ position: 'absolute', inset: '4%', background: '#991b1b', transform: t }} />
          ))}
          {DIE_FACES.map((f) => (
            <div
              key={f.v}
              style={{ position: 'absolute', inset: 0, transform: `${f.t} translateZ(${half}px)`, backfaceVisibility: 'hidden' }}
            >
              <DiceFace value={f.v} className="w-full h-full !rounded-[16%] !border-red-800" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

const LadderComponent = ({ start, end, active }) => {
  const s = getSquareCoords(start, 'top');
  const e = getSquareCoords(end, 'bottom');
  const angle = Math.atan2(e.y - s.y, e.x - s.x);
  const dist = Math.sqrt(Math.pow(e.x - s.x, 2) + Math.pow(e.y - s.y, 2));
  const railOffset = 2.5;
  const offsetX = Math.sin(angle) * railOffset;
  const offsetY = -Math.cos(angle) * railOffset;

  const rungCount = Math.max(3, Math.floor(dist / 4));
  const rungs = [];
  for (let i = 1; i < rungCount; i++) {
    const t = i / rungCount;
    const rx = s.x + (e.x - s.x) * t;
    const ry = s.y + (e.y - s.y) * t;
    rungs.push(<line key={i} x1={rx - offsetX} y1={ry - offsetY} x2={rx + offsetX} y2={ry + offsetY} stroke="#ea580c" strokeWidth="0.8" strokeLinecap="round" />);
  }

  return (
    <g opacity={active ? 1 : OVERLAY_REST_OPACITY} className={active ? 'ladder-active' : ''} style={{ transition: 'opacity 250ms' }}>
      <line x1={s.x - offsetX} y1={s.y - offsetY} x2={e.x - offsetX} y2={e.y - offsetY} stroke="#ea580c" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={s.x + offsetX} y1={s.y + offsetY} x2={e.x + offsetX} y2={e.y + offsetY} stroke="#ea580c" strokeWidth="1.2" strokeLinecap="round" />
      {rungs}
    </g>
  );
};

// Builds a wavy, tapering snake body from head (start square) to tail (end square).
const snakeGeometry = (start, end) => {
  const s = getSquareCoords(start, 'bottom');
  const e = getSquareCoords(end, 'top');
  const midX = (s.x + e.x) / 2;
  const midY = (s.y + e.y) / 2;
  const c1 = { x: midX + (s.y - e.y) * 0.25, y: midY + (e.x - s.x) * 0.25 };
  const c2 = { x: midX - (s.y - e.y) * 0.25, y: midY - (e.x - s.x) * 0.25 };
  const bez = (t) => {
    const u = 1 - t;
    return {
      x: u * u * u * s.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * e.x,
      y: u * u * u * s.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * e.y,
    };
  };
  const N = 60;
  const normalsOf = (pts) => pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: -dy / len, y: dx / len };
  });
  const base = Array.from({ length: N + 1 }, (_, i) => bez(i / N));
  const baseN = normalsOf(base);
  const L = Math.hypot(e.x - s.x, e.y - s.y);
  const waves = Math.max(1.5, L / 16);
  const amp = Math.min(2.2, 0.5 + L * 0.04);
  const pts = base.map((p, i) => {
    const t = i / N;
    const off = amp * Math.sin(t * waves * 2 * Math.PI) * (0.5 + 0.5 * (1 - t));
    return { x: p.x + baseN[i].x * off, y: p.y + baseN[i].y * off };
  });
  const normals = normalsOf(pts);
  const halfWidth = (t) => 1.25 * (1 - t) + 0.15;
  const left = pts.map((p, i) => ({ x: p.x + normals[i].x * halfWidth(i / N), y: p.y + normals[i].y * halfWidth(i / N) }));
  const right = pts.map((p, i) => ({ x: p.x - normals[i].x * halfWidth(i / N), y: p.y - normals[i].y * halfWidth(i / N) }));
  const bodyD = 'M ' + left.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L ')
    + ' L ' + right.reverse().map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L ') + ' Z';
  const spineD = 'M ' + pts.slice(3).map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L ');
  const pointAt = (t) => pts[Math.round(Math.min(1, Math.max(0, t)) * N)];
  return { pts, bodyD, spineD, pointAt, headWidth: halfWidth(0) };
};

const SnakeComponent = ({ start, end, color, active, bulgeT, mouthOpen }) => {
  const g = snakeGeometry(start, end);
  const h = g.pts[0];
  const n2 = g.pts[3];
  const dl = Math.hypot(h.x - n2.x, h.y - n2.y) || 1;
  const d = { x: (h.x - n2.x) / dl, y: (h.y - n2.y) / dl };   // direction the head points
  const n = { x: -d.y, y: d.x };
  const at = (fwd, side) => ({ x: h.x + d.x * fwd + n.x * side, y: h.y + d.y * fwd + n.y * side });
  const pt = (p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  const k = mouthOpen ? 1.35 : 1;
  const head = [at(-0.6, g.headWidth * 0.95), at(1.1 * k, 1.9 * k), at(3.4 * k, 0), at(1.1 * k, -1.9 * k), at(-0.6, -g.headWidth * 0.95)];
  const tip = at(3.4 * k, 0);
  const tongueBase = at(3.4 * k + 1.2, 0);
  const bulge = bulgeT != null ? g.pointAt(bulgeT) : null;

  return (
    <g opacity={active ? 1 : OVERLAY_REST_OPACITY} style={{ transition: 'opacity 250ms' }}>
      <path d={g.bodyD} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="0.25" strokeLinejoin="round" />
      <path d={g.spineD} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.45" strokeDasharray="0.9,1.3" strokeLinecap="round" />
      {bulge && <ellipse cx={bulge.x} cy={bulge.y} rx="2.3" ry="2.3" fill={color} stroke="rgba(0,0,0,0.4)" strokeWidth="0.3" />}
      <polygon points={head.map(pt).join(' ')} fill={color} stroke="rgba(0,0,0,0.45)" strokeWidth="0.3" strokeLinejoin="round" />
      {mouthOpen && <polygon points={[at(1.6 * k, 0.9), tip, at(1.6 * k, -0.9)].map(pt).join(' ')} fill="#450a0a" />}
      {[1, -1].map((side) => {
        const eye = at(1.3 * k, side * 0.95 * k);
        return (
          <g key={side}>
            <circle cx={eye.x} cy={eye.y} r="0.5" fill="#fef9c3" />
            <ellipse cx={eye.x} cy={eye.y} rx="0.14" ry="0.38" fill="#111" transform={`rotate(${(Math.atan2(d.y, d.x) * 180) / Math.PI} ${eye.x} ${eye.y})`} />
          </g>
        );
      })}
      <polyline
        className="snake-tongue"
        points={[tip, tongueBase, at(3.4 * k + 2, 0.55)].map(pt).join(' ') + ' ' + [tongueBase, at(3.4 * k + 2, -0.55)].map(pt).join(' ')}
        fill="none" stroke="#dc2626" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"
      />
    </g>
  );
};

// Original player character: a little pilgrim with a saffron turban.
const PilgrimMarker = () => (
  <svg viewBox="0 0 32 32" className="w-full h-full animate-pilgrim-bob drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]" aria-label="Player">
    <ellipse cx="16" cy="30.5" rx="7" ry="1.3" fill="rgba(0,0,0,0.25)" />
    {/* legs */}
    <rect x="12" y="24" width="3" height="5.5" rx="1.2" fill="#7c2d12" />
    <rect x="17" y="24" width="3" height="5.5" rx="1.2" fill="#7c2d12" />
    <ellipse cx="13.2" cy="29.6" rx="2.2" ry="1" fill="#451a03" />
    <ellipse cx="18.8" cy="29.6" rx="2.2" ry="1" fill="#451a03" />
    {/* robe */}
    <path d="M9.5 25 Q10 16 16 15.5 Q22 16 22.5 25 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="0.6" />
    <path d="M16 15.8 L13.5 25 M16 15.8 L18.5 25" stroke="#facc15" strokeWidth="0.8" />
    {/* arms */}
    <path d="M11.5 17.5 Q9.5 20 10 22.5" stroke="#f2c29b" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M20.5 17.5 Q22.5 20 22 22.5" stroke="#f2c29b" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* head */}
    <circle cx="16" cy="11" r="5" fill="#f2c29b" stroke="#c98d63" strokeWidth="0.5" />
    {/* turban */}
    <path d="M10.6 10.2 Q10.5 4 16 4 Q21.5 4 21.4 10.2 Q16 7.6 10.6 10.2 Z" fill="#f97316" stroke="#c2410c" strokeWidth="0.6" />
    <path d="M11.5 8 Q16 5.8 20.5 8" stroke="#fdba74" strokeWidth="0.7" fill="none" />
    <circle cx="16" cy="6.4" r="1" fill="#facc15" stroke="#b45309" strokeWidth="0.3" />
    {/* face */}
    <circle cx="14.2" cy="11.6" r="0.75" fill="#1f2937" />
    <circle cx="17.8" cy="11.6" r="0.75" fill="#1f2937" />
    <circle cx="14.4" cy="11.3" r="0.25" fill="#fff" />
    <circle cx="18" cy="11.3" r="0.25" fill="#fff" />
    <circle cx="16" cy="9.6" r="0.45" fill="#dc2626" />
    <path d="M14.3 13.8 Q16 15.2 17.7 13.8" stroke="#7c2d12" strokeWidth="0.6" fill="none" strokeLinecap="round" />
    <circle cx="12.9" cy="13.2" r="0.8" fill="#fca5a5" opacity="0.6" />
    <circle cx="19.1" cy="13.2" r="0.8" fill="#fca5a5" opacity="0.6" />
  </svg>
);

export default function Game({ layout = 'mobile' }) {
  const { t, setLang, askLanguage } = useLang();
  const { mode: installMode, install, installed } = useInstall();
  // Opened from the website's "Install the app" button (?install=1).
  const [installAsk, setInstallAsk] = useState(() => new URLSearchParams(window.location.search).has('install'));
  useEffect(() => {
    if (!installAsk) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('install');
    window.history.replaceState(null, '', url);
  }, [installAsk]);
  const isDesktop = layout === 'desktop';
  const { ui, squaresData, lokasData, ladders, snakes, squareDetails, lokaDetails } = t;
  const getLoka = (squareNum) => lokasData.find((l) => l.level === getLokaLevel(squareNum));

  const [playerPosition, setPlayerPosition] = useState(1);
  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [win, setWin] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [highestLokaLevel, setHighestLokaLevel] = useState(1);
  const [celebratingRow, setCelebratingRow] = useState(null);
  const [lokaCelebration, setLokaCelebration] = useState(null); // { level, name, sanskrit, pos }
  const celebrationTimer = useRef(null);
  const [diceAnim, setDiceAnim] = useState(null); // { x, y, h, rx, ry, rz }
  // Board animation: marker position override, plus which snake/ladder is active.
  const [markerAnim, setMarkerAnim] = useState(null); // { x, y, scale }
  const [activeLadder, setActiveLadder] = useState(null);
  const [activeSnake, setActiveSnake] = useState(null); // { from, bulgeT, mouthOpen }

  const climbLadder = async (from, to) => {
    const s = getSquareCoords(from);
    const e = getSquareCoords(to);
    const dist = Math.hypot(e.x - s.x, e.y - s.y);
    const rungs = Math.max(3, Math.round(dist / 4));
    setActiveLadder(from);
    await animateFor(300, () => {});
    await animateFor(500 + dist * 28, (p) => {
      const hop = Math.sin(((p * rungs) % 1) * Math.PI) * 1.6;
      setMarkerAnim({ x: s.x + (e.x - s.x) * p, y: s.y + (e.y - s.y) * p - hop, scale: 1.15 });
    });
    setPlayerPosition(to);
    setMarkerAnim(null);
    await animateFor(250, () => {});
    setActiveLadder(null);
  };

  const swallowBySnake = async (from, to) => {
    const g = snakeGeometry(from, to);
    const start = getSquareCoords(from);
    const head = g.pts[0];
    const tail = getSquareCoords(to);
    setActiveSnake({ from, bulgeT: null, mouthOpen: true });
    await animateFor(350, () => {});
    await animateFor(450, (p) => {
      const q = easeInOut(p);
      setMarkerAnim({ x: start.x + (head.x - start.x) * q, y: start.y + (head.y - start.y) * q, scale: 1 - q });
    });
    setActiveSnake({ from, bulgeT: 0, mouthOpen: false });
    await animateFor(1300, (p) => {
      setActiveSnake({ from, bulgeT: easeInOut(p), mouthOpen: false });
    });
    setActiveSnake({ from, bulgeT: null, mouthOpen: false });
    await animateFor(300, (p) => {
      setMarkerAnim({ x: tail.x, y: tail.y, scale: p });
    });
    setPlayerPosition(to);
    setMarkerAnim(null);
    await animateFor(250, () => {});
    setActiveSnake(null);
  };

  const startReadingPause = () => {
    setFlashing(true);
    setTimeout(() => {
      setFlashing(false);
      setIsAnimating(false);
    }, 2000);
  };

  // After a move: celebrate a newly reached loka, console a fall to a lower
  // loka (snake), then show the square card.
  // Reaching a liberation square: big board celebration, then the win screen.
  const triggerWin = (pos) => {
    setWin(true);
    setHighestLokaLevel(getLokaLevel(pos));
    setLokaCelebration({ mood: 'win', level: getLokaLevel(pos), pos });
    celebrationTimer.current = setTimeout(() => {
      celebrationTimer.current = null;
      setLokaCelebration(null);
      setModalData({ type: 'win', ...squaresData[pos] });
    }, 3400);
  };

  const continueAfterWin = () => {
    setModalData(null);
    setWin(false);
    setIsAnimating(false);
  };

  const settle = (finalPos, fromPos) => {
    if (WINNING_SQUARES.includes(finalPos)) {
      triggerWin(finalPos);
      return;
    }
    const newLevel = getLokaLevel(finalPos);
    const fellToLowerLoka = fromPos != null && getLokaLevel(fromPos) > newLevel;
    const mood = newLevel > highestLokaLevel ? 'celebrate' : fellToLowerLoka ? 'console' : null;
    if (!mood) {
      setModalData({ type: 'detail', num: finalPos, auto: true });
      return;
    }
    const loka = getLoka(finalPos);
    if (mood === 'celebrate') {
      setHighestLokaLevel(newLevel);
      setCelebratingRow(newLevel - 1);
    }
    setLokaCelebration({ mood, level: newLevel, name: loka?.name, sanskrit: loka?.sanskrit, pos: finalPos });
    celebrationTimer.current = setTimeout(() => {
      celebrationTimer.current = null;
      setLokaCelebration(null);
      setCelebratingRow(null);
      setModalData({ type: 'detail', num: finalPos, auto: true });
    }, 2400);
  };

  // Cards on the board (square / ladder / snake / loka) don't block the dice:
  // rolling dismisses them and moves on.
  const boardCardOpen =
    lokaCelebration != null ||
    (modalData != null && (
      modalData.type === 'ladder' || modalData.type === 'snake' || modalData.type === 'loka' ||
      (modalData.type === 'detail' && (modalData.auto || isDesktop))
    ));
  const canRoll = !isRolling && !win && (boardCardOpen || (!isAnimating && !flashing));

  // Skip whatever is left of the current turn's popups, keeping its outcome.
  const fastForward = () => {
    if (celebrationTimer.current) {
      clearTimeout(celebrationTimer.current);
      celebrationTimer.current = null;
    }
    const pos = (modalData?.type === 'ladder' || modalData?.type === 'snake') ? modalData.to : playerPosition;
    setPlayerPosition(pos);
    const level = getLokaLevel(pos);
    if (level > highestLokaLevel) setHighestLokaLevel(level);
    setLokaCelebration(null);
    setCelebratingRow(null);
    setModalData(null);
    setFlashing(false);
    return pos;
  };

  // ✕ on a board card: skip the rest of this turn's cards so the player can
  // look at the board. The move's outcome is kept and the dice stays ready.
  const hideBoardCards = () => {
    fastForward();
    setActiveLadder(null);
    setActiveSnake(null);
    setIsAnimating(false);
  };

  // Throw the 3D die across the board: it tumbles, bounces with shrinking hops,
  // slides to a stop and rests showing `roll` face up.
  const throwDice = async (roll) => {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const fromLeft = Math.random() < 0.5;
    const x0 = fromLeft ? rnd(6, 20) : rnd(80, 94);
    const y0 = rnd(85, 96);
    const x1 = rnd(38, 62);
    const y1 = rnd(38, 58);
    const [rxEnd, ryEnd] = DIE_REST[roll];
    const rzEnd = rnd(-25, 25);
    const spin = (turns) => (Math.random() < 0.5 ? -1 : 1) * 360 * turns;
    const rx0 = rxEnd + spin(Math.round(rnd(2, 4)));
    const ry0 = ryEnd + spin(Math.round(rnd(2, 4)));
    const rz0 = rzEnd + spin(rnd(0.5, 1.5));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    // Three bounces, each lower and shorter than the last.
    const bounces = [[0, 0.34, 1], [0.34, 0.6, 0.45], [0.6, 0.78, 0.18]];
    const height = (p) => {
      for (const [a, b, amp] of bounces) {
        if (p >= a && p < b) return amp * Math.sin(((p - a) / (b - a)) * Math.PI);
      }
      return 0;
    };
    await animateFor(1500, (p) => {
      const move = easeOut(p);
      const turn = easeOut(Math.min(1, p / 0.85));
      setDiceAnim({
        x: x0 + (x1 - x0) * move,
        y: y0 + (y1 - y0) * move,
        h: height(p),
        rx: rx0 + (rxEnd - rx0) * turn,
        ry: ry0 + (ryEnd - ry0) * turn,
        rz: rz0 + (rzEnd - rz0) * turn,
      });
    });
    setDiceAnim((a) => ({ ...a, h: 0, rx: rxEnd, ry: ryEnd, rz: rzEnd, settled: true }));
    await animateFor(450, () => {});
  };

  const handleRoll = async () => {
    if (!canRoll) return;
    const startPos = boardCardOpen ? fastForward() : playerPosition;
    setIsAnimating(true);
    setIsRolling(true);

    const roll = Math.floor(Math.random() * 6) + 1;
    await throwDice(roll);
    setDiceValue(roll);

    setIsRolling(false);
    setDiceAnim(null);
    let currentPos = startPos;
    let target = Math.min(currentPos + roll, TOTAL_SQUARES);

    setIsAnimating(true);
    for (let i = currentPos + 1; i <= target; i++) {
      setPlayerPosition(i);
      await new Promise(r => setTimeout(r, 120));
    }

    if (WINNING_SQUARES.includes(target)) {
      triggerWin(target);
    } else if (ladders[target]) {
      const lad = ladders[target];
      await climbLadder(target, lad.to);
      setModalData({ type: 'ladder', from: target, ...lad });
    } else if (snakes[target]) {
      const snk = snakes[target];
      await swallowBySnake(target, snk.to);
      setModalData({ type: 'snake', from: target, ...snk });
    } else {
      settle(target);
    }
  };

  const closeModal = () => {
    const data = modalData;
    setModalData(null);
    if (data?.type === 'detail' && data.auto) {
      // End of turn: the player has read about the square they landed on.
      setIsAnimating(false);
      return;
    }
    if (data?.type === 'detail' || data?.type === 'lokaDetail') {
      return;
    }
    if (data?.type === 'loka') {
      setCelebratingRow(null);
      setModalData({ type: 'detail', num: playerPosition, auto: true });
      return;
    }
    if (data?.type === 'win') {
      handleReset();
      return;
    }
    if (data?.to) {
      setPlayerPosition(data.to);
      settle(data.to, data.from);
    } else {
      startReadingPause();
    }
  };

  const handleReset = () => {
    setDiceAnim(null);
    if (celebrationTimer.current) {
      clearTimeout(celebrationTimer.current);
      celebrationTimer.current = null;
    }
    setLokaCelebration(null);
    setMarkerAnim(null);
    setActiveLadder(null);
    setActiveSnake(null);
    setPlayerPosition(1);
    setWin(false);
    setModalData(null);
    setIsAnimating(false);
    setFlashing(false);
    setHighestLokaLevel(1);
    setCelebratingRow(null);
  };

  const currentSq = squaresData[playerPosition];

  // Square information card. Shown on the board itself after a move (and on
  // desktop when a square is clicked); full screen for the mobile "More" button.
  const detailOnBoard = modalData?.type === 'detail' && (modalData.auto || isDesktop);
  const renderSquareCard = (onBoard) => {
    const sq = squaresData[modalData.num];
    const detailHtml = formatSquareDetail(squareDetails[descriptionKey(modalData.num)], t);
    const compact = onBoard && !isDesktop;
    return (
      <div
        className={`relative w-full bg-white shadow-2xl border-blue-200 flex flex-col overflow-hidden ${onBoard ? (isDesktop ? 'max-w-md rounded-3xl border-[3px] animate-card-in' : 'rounded-2xl border-2 animate-card-in') : 'max-w-sm rounded-[2rem] border-[3px]'}`}
        style={{ maxHeight: onBoard ? '100%' : '85vh' }}
      >
        <button
          onClick={modalData.auto ? hideBoardCards : closeModal}
          className={`absolute z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-90 transition-transform ${compact ? 'top-2.5 right-2.5' : 'top-4 right-4'}`}
          aria-label="Close"
        >
          <X className="w-4 h-4 text-slate-600" strokeWidth={3} />
        </button>

        <div className={`border-b border-slate-100 bg-gradient-to-br from-blue-50 to-white ${compact ? 'px-4 pt-3 pb-2.5' : 'px-6 pt-6 pb-4'}`}>
          <div className="text-[10px] font-black text-blue-600 uppercase tracking-[0.25em]">{ui.square} {modalData.num}</div>
          <div className={`font-black text-blue-950 mt-0.5 leading-tight pr-8 ${compact ? 'text-xl' : 'text-3xl'}`}>{sq?.name}</div>
          <div className={`font-bold text-amber-700 mt-0.5 uppercase tracking-wide ${compact ? 'text-xs' : 'text-sm'}`}>{sq?.translation}</div>
          {sq?.meaning && <p className={`font-semibold text-slate-700 leading-snug ${compact ? 'text-xs mt-1' : 'text-sm mt-2'}`}>{sq.meaning}</p>}
        </div>

        <div className={`flex-1 overflow-y-auto ${compact ? 'px-4 py-3' : 'px-6 py-5'}`}>
          {detailHtml ? (
            <div
              className={`square-detail-body text-slate-700 leading-relaxed ${compact ? 'text-[12px]' : 'text-[13px]'}`}
              dangerouslySetInnerHTML={{ __html: detailHtml }}
            />
          ) : (
            <p className="text-[13px] text-slate-500 italic">{ui.noCommentary}</p>
          )}
        </div>

        {modalData.auto ? (
          <div className={`border-t border-slate-100 flex items-center justify-center gap-2 font-black text-blue-700 uppercase tracking-widest ${compact ? 'px-4 py-2 text-[10px]' : 'px-6 py-3.5 text-xs'}`}>
            <Dices className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2.5} />
            <span>{ui.rollToContinue}</span>
          </div>
        ) : (
          <div className={`border-t border-slate-100 ${compact ? 'px-4 pb-3 pt-2' : 'px-6 pb-5 pt-3'}`}>
            <button
              onClick={closeModal}
              className={`w-full bg-blue-800 text-white font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform ${compact ? 'py-2.5 text-xs' : 'py-3.5 text-sm'}`}
            >
              {ui.close}
            </button>
          </div>
        )}
      </div>
    );
  };

  // Ladder / snake result cards, shown on the board like the square card.
  const renderMoveCard = () => {
    const isLadder = modalData.type === 'ladder';
    const color = isLadder ? '#059669' : modalData.color;
    const Icon = isLadder ? TrendingUp : Skull;
    const ArrowIcon = isLadder ? TrendingUp : TrendingDown;
    const d = isDesktop;
    return (
      <div
        className={`relative w-full flex flex-col overflow-hidden text-center shadow-2xl animate-card-in ${d ? 'max-w-md rounded-3xl border-[3px]' : 'rounded-2xl border-2'}`}
        style={{
          maxHeight: '100%',
          borderColor: isLadder ? '#6ee7b7' : color,
          background: isLadder ? '#ffffff' : 'linear-gradient(to bottom right, #fef2f2, #ffe4e6)',
        }}
      >
        <button
          onClick={hideBoardCards}
          className={`absolute z-10 p-1.5 rounded-full bg-white/80 hover:bg-white active:scale-90 transition-transform shadow ${d ? 'top-4 right-4' : 'top-2.5 right-2.5'}`}
          aria-label="Close"
        >
          <X className="w-4 h-4 text-slate-600" strokeWidth={3} />
        </button>
        <div className={`flex-1 overflow-y-auto ${d ? 'px-8 pt-7 pb-4' : 'px-4 pt-4 pb-2'}`}>
          <div
            className={`mx-auto w-fit rounded-full border-4 border-white shadow-xl ${d ? 'p-3.5 mb-3' : 'p-2 mb-2'} ${isLadder ? 'bg-gradient-to-br from-emerald-500 to-sky-600 animate-bounce' : ''}`}
            style={isLadder ? undefined : { backgroundColor: color }}
          >
            <Icon className={`text-white ${d ? 'w-8 h-8' : 'w-5 h-5'}`} strokeWidth={isLadder ? 3 : 2.5} />
          </div>

          <div className={`font-black uppercase tracking-[0.3em] ${d ? 'text-[11px]' : 'text-[9px]'}`} style={{ color: isLadder ? '#047857' : color }}>
            {isLadder ? ui.aLadderAppears : ui.serpentStrikes}
          </div>
          <div className={`font-black text-slate-500 uppercase tracking-widest mt-0.5 ${d ? 'text-xs' : 'text-[10px]'}`}>
            {isLadder ? ui.youHaveClimbed : ui.bittenBy}
          </div>

          <div className={`font-black leading-none ${d ? 'text-4xl mt-4' : 'text-2xl mt-2.5'} ${isLadder ? 'text-emerald-900' : 'text-red-950'}`}>{modalData.sanskrit}</div>
          <div className={`font-black text-blue-950 uppercase tracking-widest ${d ? 'text-base mt-2' : 'text-xs mt-1'}`}>{modalData.name}</div>

          <div
            className={`inline-flex items-center gap-2 border-2 rounded-2xl ${d ? 'px-3 py-2 mt-4' : 'px-2.5 py-1 mt-2.5'}`}
            style={isLadder ? { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' } : { backgroundColor: '#fee2e2', borderColor: '#fca5a5' }}
          >
            <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: isLadder ? '#047857' : color }}>
              {isLadder ? ui.lifted : ui.pulledDown}
            </span>
            <span className="text-xs font-black text-slate-900">{modalData.from}</span>
            <ArrowIcon className="w-3 h-3" style={{ color: isLadder ? '#047857' : color }} strokeWidth={3} />
            <span className="text-xs font-black text-slate-900">{modalData.to}</span>
          </div>

          <p className={`text-slate-700 leading-relaxed font-medium ${d ? 'text-[14px] mt-4' : 'text-[12px] mt-2.5'}`}>"{modalData.signifies}"</p>
        </div>

        <div className={d ? 'px-8 pb-6 pt-2' : 'px-4 pb-3 pt-1'}>
          <button
            onClick={closeModal}
            className={`w-full text-white font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform ${d ? 'py-3.5 text-sm' : 'py-2.5 text-xs'} ${isLadder ? 'bg-gradient-to-r from-emerald-500 to-sky-600' : ''}`}
            style={isLadder ? undefined : { background: `linear-gradient(to right, ${color}, #7f1d1d)` }}
          >
            {isLadder ? ui.riseContinue : ui.endureContinue}
          </button>
        </div>
      </div>
    );
  };

  const moveCardOverlay = (modalData?.type === 'ladder' || modalData?.type === 'snake') && (
    <div
      className={`absolute inset-0 z-[50] flex items-center justify-center overflow-hidden ${isDesktop ? 'p-8' : 'p-2.5'} ${modalData.type === 'ladder' ? 'bg-gradient-to-br from-emerald-600/45 via-sky-600/40 to-amber-500/45' : 'bg-gradient-to-br from-red-950/60 via-rose-950/55 to-black/60'} backdrop-blur-[1.5px]`}
    >
      {modalData.type === 'ladder'
        ? Array.from({ length: 12 }).map((_, i) => (
            <Sparkles
              key={i}
              className="absolute text-yellow-200 animate-pulse pointer-events-none"
              style={{
                left: `${(i * 41) % 100}%`,
                top: `${(i * 29) % 100}%`,
                width: `${10 + (i * 3) % 14}px`,
                height: `${10 + (i * 3) % 14}px`,
                animationDelay: `${(i * 0.15) % 1.4}s`,
              }}
            />
          ))
        : Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="absolute top-0 rounded-b-full animate-drip pointer-events-none"
              style={{
                left: `${4 + i * 11}%`,
                width: `${3 + (i % 3) * 2}px`,
                height: `${22 + (i * 13) % 38}%`,
                background: 'linear-gradient(to bottom, #b91c1c 0%, #7f1d1d 60%, transparent 100%)',
                animationDelay: `${(i * 0.27) % 1.6}s`,
                animationDuration: `${2.4 + (i % 3) * 0.4}s`,
                opacity: 0.8,
              }}
            />
          ))}
      {renderMoveCard()}
    </div>
  );

  const boardEl = (
          <div className={`relative w-full mx-auto aspect-square border-blue-950 overflow-hidden bg-white shadow-2xl ${isDesktop ? 'border-[6px] rounded-3xl' : 'max-w-sm border-[4px] rounded-2xl'}`}
            style={isDesktop ? { maxWidth: 'min(100%, calc(100vh - 7rem))' } : undefined}>
            <div className="absolute inset-0 grid grid-cols-9 grid-rows-8">
              {(() => {
                const playerRow = Math.floor((playerPosition - 1) / COLS);
                return Array.from({ length: ROWS * COLS }, (_, idx) => {
                  const r = ROWS - 1 - Math.floor(idx / COLS);
                  const c = Math.floor(idx / COLS) % 2 === 0 ? (COLS - 1 - (idx % COLS)) : (idx % COLS);
                  const num = r * COLS + c + 1;
                  const isPlayerRow = r === playerRow;
                  const isCelebrating = celebratingRow !== null && r === celebratingRow;
                  // Middle column (5, 14, 23 … 68) carries a faint tint of its loka's colour.
                  const isLokaColumn = c === Math.floor(COLS / 2);
                  const bg = isPlayerRow
                    ? (WINNING_SQUARES.includes(num) ? '#fef3c7' : lokaRowTints[r])
                    : isLokaColumn
                      ? `${lokaRowTints[r]}99`
                      : WINNING_SQUARES.includes(num) ? '#fef3c7' : getCellColor(num);
                  return (
                    <div
                      key={num}
                      style={{ backgroundColor: bg, transition: 'background-color 300ms' }}
                      onClick={isDesktop && !isAnimating && !isRolling && !modalData ? () => setModalData({ type: 'detail', num }) : undefined}
                      className={`border-[0.5px] border-slate-100 flex flex-col items-center justify-center overflow-hidden px-[1px] ${isDesktop ? 'cursor-pointer hover:brightness-95' : ''} ${isCelebrating ? 'animate-pulse' : ''}`}
                    >
                      <span className={`${isDesktop ? 'text-xs' : 'text-[8px]'} leading-none font-black ${WINNING_SQUARES.includes(num) ? 'text-amber-700' : 'text-slate-400'}`}>{num}</span>
                      <span lang={t.code} className={`${isDesktop ? (t.code === 'en' ? 'text-[11px] leading-tight' : 'text-base leading-tight') : (t.code === 'en' ? 'text-[6px] leading-[1.1] [hyphens:auto]' : 'text-[8px] leading-[1.15]')} font-bold text-center break-words w-full mt-[1px] ${WINNING_SQUARES.includes(num) ? 'text-amber-900' : 'text-blue-950/80'}`}>{t.code === 'en' ? cellLabelEn(squaresData[num]?.translation) : squaresData[num]?.name}</span>
                    </div>
                  );
                });
              })()}
            </div>

            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
              {Object.entries(ladders).map(([start, data]) => <LadderComponent key={start} start={parseInt(start)} end={data.to} active={activeLadder === parseInt(start)} />)}
              {Object.entries(snakes).map(([start, data]) => {
                const isActive = activeSnake?.from === parseInt(start);
                return (
                  <SnakeComponent
                    key={start}
                    start={parseInt(start)}
                    end={data.to}
                    color={data.color}
                    active={isActive}
                    bulgeT={isActive ? activeSnake.bulgeT : null}
                    mouthOpen={isActive && activeSnake.mouthOpen}
                  />
                );
              })}
            </svg>

            {(() => {
              const coords = markerAnim || getSquareCoords(playerPosition);
              return (
                <div
                  className={`absolute z-40 flex items-center justify-center ${isDesktop ? 'w-16 h-16 -ml-8 -mt-12' : 'w-8 h-8 -ml-4 -mt-6'}`}
                  style={{
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                    transform: `scale(${markerAnim ? markerAnim.scale : 1})`,
                    transition: markerAnim ? 'none' : 'left 300ms, top 300ms',
                  }}
                >
                  <div className={`w-full h-full ${lokaCelebration ? (lokaCelebration.mood === 'console' ? 'animate-pilgrim-sway' : 'animate-pilgrim-jump') : ''}`}>
                    <PilgrimMarker />
                  </div>
                </div>
              );
            })()}

            {isRolling && diceAnim && (
              <div className="absolute inset-0 z-[45] bg-blue-950/10 pointer-events-none">
                <Dice3D size={isDesktop ? 96 : 52} anim={diceAnim} />
              </div>
            )}

            {lokaCelebration?.mood === 'win' && (
              <div className="absolute inset-0 z-[46] pointer-events-none overflow-hidden">
                <div className="absolute inset-0 animate-win-glow" />
                {Array.from({ length: 48 }).map((_, i) => {
                  const colors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#a855f7', '#ec4899', '#facc15'];
                  return (
                    <div
                      key={i}
                      className="absolute top-0 animate-confetti"
                      style={{
                        left: `${(i * 37) % 100}%`,
                        width: isDesktop ? 10 : 6,
                        height: isDesktop ? 16 : 9,
                        backgroundColor: colors[i % colors.length],
                        borderRadius: i % 3 === 0 ? '50%' : '2px',
                        '--drift': `${((i * 23) % 60) - 30}px`,
                        '--spin': `${360 + (i * 47) % 540}deg`,
                        animationDelay: `${(i * 0.07) % 1.6}s`,
                        animationDuration: `${2 + (i % 5) * 0.3}s`,
                      }}
                    />
                  );
                })}
                {Array.from({ length: 24 }).map((_, i) => {
                  const c = getSquareCoords(lokaCelebration.pos);
                  const ang = (i / 24) * Math.PI * 2;
                  const dist = isDesktop ? 200 + (i % 3) * 50 : 90 + (i % 3) * 25;
                  return (
                    <Sparkles
                      key={`s${i}`}
                      className="absolute text-amber-300 animate-loka-burst"
                      style={{
                        left: `${c.x}%`,
                        top: `${c.y}%`,
                        width: isDesktop ? 28 : 14,
                        height: isDesktop ? 28 : 14,
                        '--dx': `${Math.cos(ang) * dist}px`,
                        '--dy': `${Math.sin(ang) * dist}px`,
                        animationDelay: `${(i % 6) * 0.15}s`,
                        animationIterationCount: 2,
                      }}
                    />
                  );
                })}
                <div className="absolute left-1/2 top-1/2 animate-win-banner">
                  <div className={`flex flex-col items-center bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white rounded-3xl shadow-[0_10px_50px_rgba(0,0,0,0.45)] border-4 border-white whitespace-nowrap ${isDesktop ? 'px-12 py-6' : 'px-6 py-3'}`}>
                    <Crown className={`fill-white ${isDesktop ? 'w-14 h-14' : 'w-8 h-8'}`} />
                    <div className={`font-black uppercase tracking-[0.3em] text-amber-100 ${isDesktop ? 'text-sm mt-2' : 'text-[9px] mt-1'}`}>{ui.mokshaTagline}</div>
                    <div className={`font-black tracking-tight ${isDesktop ? 'text-4xl mt-1' : 'text-lg'}`}>{ui.ultimateLiberation}</div>
                  </div>
                </div>
              </div>
            )}

            {lokaCelebration && lokaCelebration.mood !== 'win' && (() => {
              const consoling = lokaCelebration.mood === 'console';
              const row = lokaCelebration.level - 1;
              const top = ((ROWS - 1 - row) * 100) / ROWS;
              const h = 100 / ROWS;
              const c = getSquareCoords(lokaCelebration.pos);
              const bannerAbove = row < ROWS - 2;
              return (
                <>
                  <div
                    className={`absolute left-0 right-0 z-30 pointer-events-none overflow-hidden ${consoling ? 'animate-console-band' : 'animate-loka-band'}`}
                    style={{ top: `${top}%`, height: `${h}%` }}
                  >
                    {!consoling && <div className="absolute inset-0 animate-loka-sweep bg-gradient-to-r from-transparent via-yellow-200/90 to-transparent" />}
                  </div>
                  {!consoling && (
                    <div className="absolute inset-0 z-[45] pointer-events-none">
                      {Array.from({ length: 16 }).map((_, i) => {
                        const ang = (i / 16) * Math.PI * 2;
                        const dist = isDesktop ? 120 + (i % 3) * 30 : 55 + (i % 3) * 15;
                        return (
                          <Sparkles
                            key={i}
                            className="absolute text-amber-400 animate-loka-burst"
                            style={{
                              left: `${c.x}%`,
                              top: `${c.y}%`,
                              width: isDesktop ? 22 : 12,
                              height: isDesktop ? 22 : 12,
                              '--dx': `${Math.cos(ang) * dist}px`,
                              '--dy': `${Math.sin(ang) * dist}px`,
                              animationDelay: `${(i % 4) * 0.08}s`,
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                  <div
                    className="absolute left-1/2 z-[46] pointer-events-none animate-loka-banner"
                    style={{ top: bannerAbove ? `${top - h * (consoling ? 1.25 : 0.9)}%` : `${top + h * 1.1}%` }}
                  >
                    {consoling ? (
                      <div className={`flex flex-col items-center bg-gradient-to-r from-sky-700 to-indigo-700 text-white rounded-2xl shadow-2xl border-2 border-white whitespace-nowrap ${isDesktop ? 'px-6 py-2.5' : 'px-3 py-1.5'}`}>
                        <div className={`flex items-center gap-2 font-black ${isDesktop ? 'text-xl' : 'text-xs'}`}>
                          <Heart className={`fill-current text-rose-200 ${isDesktop ? 'w-5 h-5' : 'w-3 h-3'}`} strokeWidth={3} />
                          <span>{ui.backTo(lokaCelebration.name)}</span>
                        </div>
                        <div className={`font-semibold text-sky-100 ${isDesktop ? 'text-sm mt-0.5' : 'text-[9px]'}`}>{ui.consoleMsg}</div>
                      </div>
                    ) : (
                      <div className={`flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-white font-black rounded-full shadow-2xl border-2 border-white whitespace-nowrap ${isDesktop ? 'px-6 py-2.5 text-xl' : 'px-3 py-1 text-xs'}`}>
                        <Crown className={isDesktop ? 'w-6 h-6' : 'w-3.5 h-3.5'} strokeWidth={3} />
                        <span>{ui.lokaOf(lokaCelebration.level)} · {lokaCelebration.name}</span>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            {moveCardOverlay}

            {detailOnBoard && (
              <div className={`absolute inset-0 z-[50] bg-blue-950/35 backdrop-blur-[1.5px] flex items-center justify-center ${isDesktop ? 'p-8' : 'p-2.5'}`}>
                {renderSquareCard(true)}
              </div>
            )}
          </div>
  );

  const dicePanelEl = (() => {
            return (
              <div className={`${isDesktop ? 'p-6' : 'mt-4 p-4'} flex flex-col items-center gap-2 bg-white rounded-3xl border-2 border-blue-900/5 shadow-xl`}>
                <button
                  onClick={handleRoll}
                  disabled={!canRoll}
                  aria-label={ui.roll}
                  className={`rounded-2xl active:scale-90 transition-transform disabled:opacity-40 ${canRoll ? 'animate-dice-ready' : ''}`}
                >
                  <DiceFace value={diceValue} className={isDesktop ? 'w-24 h-24' : 'w-16 h-16'} />
                </button>
                <div className="text-center">
                  <div className={`flex items-center justify-center gap-1.5 font-black leading-snug transition-opacity ${canRoll ? 'text-blue-800' : 'text-slate-400 opacity-60'} ${isDesktop ? 'text-base' : 'text-[15px]'}`}>
                    <ArrowUp className="w-4 h-4 flex-none animate-bounce" strokeWidth={3} />
                    <span>{isDesktop ? ui.clickDice : ui.tapDice}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-bold text-slate-400 italic">{ui.movementKarma}</div>
                </div>
              </div>
            );
          })();

  const currentCardEl = (
        <div key={`${playerPosition}-${flashing}`} className={`flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 ${flashing ? 'animate-flash' : ''}`}>
          <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md flex-none">
            {playerPosition}
          </div>
          <div className="flex-1 overflow-hidden min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-black text-slate-900 uppercase truncate tracking-tight">{currentSq?.name}</span>
              <span className="text-[10px] font-black text-blue-700">{currentSq?.translation}</span>
            </div>
            <p className="text-[10px] text-slate-500 font-bold truncate">{currentSq?.meaning}</p>
          </div>
          <button
            onClick={() => setModalData({ type: 'detail', num: playerPosition })}
            className="flex-none flex items-center gap-1 px-3 py-2 bg-blue-700 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow active:scale-95 transition-transform"
            aria-label="More details about this square"
          >
            <Info className="w-3 h-3" strokeWidth={3} /> {ui.more}
          </button>
        </div>
  );

  const realmsEl = (
          <div className="mt-8 pt-8 border-t-2 border-slate-200">
            <h3 className="text-sm font-black text-blue-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
              <Compass className="w-5 h-5" /> {ui.spiritualRealms}
            </h3>
            <div className="space-y-4">
              {lokasData.map(l => {
                const palette = {
                  1: { bg: '#fdf6e9', border: '#78350f', num: '#78350f', name: '#451a03' },
                  2: { bg: '#fef2f2', border: '#dc2626', num: '#b91c1c', name: '#7f1d1d' },
                  3: { bg: '#fff7ed', border: '#ea580c', num: '#c2410c', name: '#7c2d12' },
                  4: { bg: '#fefce8', border: '#ca8a04', num: '#a16207', name: '#713f12' },
                  5: { bg: '#f0fdf4', border: '#16a34a', num: '#15803d', name: '#14532d' },
                  6: { bg: '#eff6ff', border: '#2563eb', num: '#1d4ed8', name: '#1e3a8a' },
                  7: { bg: '#eef2ff', border: '#4f46e5', num: '#4338ca', name: '#312e81' },
                  8: { bg: '#f5f3ff', border: '#7c3aed', num: '#6d28d9', name: '#4c1d95' },
                }[l.level];
                return (
                  <button
                    type="button"
                    key={l.level}
                    onClick={() => setModalData({ type: 'lokaDetail', level: l.level })}
                    className="block w-full text-left rounded-2xl shadow-sm border-l-[6px] border-y-2 border-r-2 border-slate-100 overflow-hidden active:scale-[0.98] hover:shadow-md transition"
                    style={{ backgroundColor: palette.bg, borderLeftColor: palette.border }}
                  >
                    <div className="p-5 flex gap-4 items-start">
                      <span className="font-black text-2xl flex-none" style={{ color: palette.num }}>{l.level}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[11px] font-black uppercase tracking-wide underline decoration-2 underline-offset-2" style={{ color: palette.name, textDecorationColor: palette.border }}>{l.name}</span>
                          <span className="text-[9px] font-bold text-slate-400">{ui.cells} {l.cells}</span>
                        </div>
                        <div className="text-[10px] text-slate-600 leading-snug font-medium mt-1">{l.description}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <a
              href="https://nitidesh.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 mb-12 block w-full py-4 px-6 bg-blue-800 text-white text-center rounded-2xl shadow-lg active:scale-95 transition-transform"
            >
              <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-blue-200">{ui.forFeedback}</span>
              <span className="block text-xs font-black uppercase tracking-widest mt-0.5">{ui.authorLine}</span>
            </a>
          </div>
  );

  const realmsDesktopEl = (
          <div>
            <h3 className="text-sm font-black text-blue-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
              <Compass className="w-5 h-5" /> {ui.spiritualRealms}
            </h3>
            <div className="space-y-4">
              {lokasData.map(l => {
                const palette = {
                  1: { bg: '#fdf6e9', border: '#78350f', num: '#78350f', name: '#451a03' },
                  2: { bg: '#fef2f2', border: '#dc2626', num: '#b91c1c', name: '#7f1d1d' },
                  3: { bg: '#fff7ed', border: '#ea580c', num: '#c2410c', name: '#7c2d12' },
                  4: { bg: '#fefce8', border: '#ca8a04', num: '#a16207', name: '#713f12' },
                  5: { bg: '#f0fdf4', border: '#16a34a', num: '#15803d', name: '#14532d' },
                  6: { bg: '#eff6ff', border: '#2563eb', num: '#1d4ed8', name: '#1e3a8a' },
                  7: { bg: '#eef2ff', border: '#4f46e5', num: '#4338ca', name: '#312e81' },
                  8: { bg: '#f5f3ff', border: '#7c3aed', num: '#6d28d9', name: '#4c1d95' },
                }[l.level];
                return (
                  <button
                    type="button"
                    key={l.level}
                    onClick={() => setModalData({ type: 'lokaDetail', level: l.level })}
                    className="block w-full text-left rounded-2xl shadow-sm border-l-[6px] border-y-2 border-r-2 border-slate-100 overflow-hidden active:scale-[0.98] hover:shadow-md transition"
                    style={{ backgroundColor: palette.bg, borderLeftColor: palette.border }}
                  >
                    <div className="p-5 flex gap-4 items-start">
                      <span className="font-black text-2xl flex-none" style={{ color: palette.num }}>{l.level}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[11px] font-black uppercase tracking-wide underline decoration-2 underline-offset-2" style={{ color: palette.name, textDecorationColor: palette.border }}>{l.name}</span>
                          <span className="text-[9px] font-bold text-slate-400">{ui.cells} {l.cells}</span>
                        </div>
                        <div className="text-[10px] text-slate-600 leading-snug font-medium mt-1">{l.description}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <a
              href="https://nitidesh.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 mb-12 block w-full py-4 px-6 bg-blue-800 text-white text-center rounded-2xl shadow-lg active:scale-95 transition-transform"
            >
              <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-blue-200">{ui.forFeedback}</span>
              <span className="block text-xs font-black uppercase tracking-widest mt-0.5">{ui.authorLine}</span>
            </a>
          </div>
  );

  return (
    <div className="fixed inset-0 bg-white flex flex-col font-sans overflow-hidden">
      <header className="flex-none h-14 bg-white border-b-2 border-slate-100 flex items-center justify-between px-4 z-50">
        <a
          href={t.code === 'mr' ? 'https://nitidesh.com/mokshapat/mr/' : 'https://nitidesh.com/mokshapat/'}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 active:opacity-70 transition-opacity min-w-0"
        >
          <Star className="w-5 h-5 text-blue-700 fill-current flex-none" />
          <span className="font-black text-blue-900 tracking-tighter text-sm italic uppercase truncate">{ui.title}</span>
        </a>
        <div className="flex items-center gap-2 flex-none">
          <LanguageToggle />
          <button onClick={handleReset} className="p-2 text-slate-600 active:scale-90 transition-transform" aria-label="Reset">
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 relative bg-slate-50 overflow-y-auto overflow-x-hidden">
        {isDesktop ? (
          <div className="max-w-7xl mx-auto px-8 py-6 grid grid-cols-[minmax(0,1fr)_380px] gap-8 items-start">
            <div>{boardEl}</div>
            <div className="flex flex-col gap-5">
              {dicePanelEl}
              {currentCardEl}
              {realmsDesktopEl}
            </div>
          </div>
        ) : (
          <div className="p-4 flex flex-col min-h-full">
            {boardEl}
            {dicePanelEl}
          <div className="mt-8 flex flex-col items-center gap-2 text-slate-400">
            <div className="text-[10px] font-black uppercase tracking-widest">{ui.learnAboutRealms}</div>
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </div>
            {realmsEl}
          </div>
        )}

        {modalData && modalData.type === 'detail' && !detailOnBoard && (
          <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-blue-950/90 backdrop-blur-md">
            {renderSquareCard(false)}
          </div>
        )}

        {modalData && modalData.type === 'lokaDetail' && (() => {
          const d = lokaDetails[modalData.level];
          const palette = {
            8: { border: '#7c3aed', accent: '#6d28d9', tint: '#f5f3ff' },
            7: { border: '#4f46e5', accent: '#4338ca', tint: '#eef2ff' },
            6: { border: '#2563eb', accent: '#1d4ed8', tint: '#eff6ff' },
            5: { border: '#16a34a', accent: '#15803d', tint: '#f0fdf4' },
            4: { border: '#ca8a04', accent: '#a16207', tint: '#fefce8' },
            3: { border: '#ea580c', accent: '#c2410c', tint: '#fff7ed' },
            2: { border: '#dc2626', accent: '#b91c1c', tint: '#fef2f2' },
            1: { border: '#78350f', accent: '#78350f', tint: '#fdf6e9' },
          }[modalData.level];
          if (!d) return null;
          return (
            <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-blue-950/90 backdrop-blur-md">
              <div
                className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl flex flex-col overflow-hidden border-[3px]"
                style={{ borderColor: palette.border, maxHeight: '88vh' }}
              >
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-90 transition-transform"
                  aria-label="Close"
                >
                  <X className="w-4 h-4 text-slate-600" strokeWidth={3} />
                </button>

                <div className="px-6 pt-6 pb-4 border-b" style={{ backgroundColor: palette.tint, borderColor: palette.border + '33' }}>
                  <div className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
                    {ui.lokaOf(`0${d.num}`)} · {d.cellsRange}
                  </div>
                  <div className="text-2xl font-black mt-1 leading-tight pr-8" style={{ color: palette.accent }}>{d.name}</div>
                  <div className="text-base font-bold text-slate-600 mt-0.5">{d.sanskrit}</div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 square-detail-body">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-1.5">{ui.essence}</div>
                    <p
                      className="text-[13px] text-slate-700 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: d.essence }}
                    />
                  </div>

                  {d.theme && (
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-1.5">{ui.theme}</div>
                      <p
                        className="text-[13px] text-slate-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: d.theme }}
                      />
                    </div>
                  )}

                  {d.keyCells && d.keyCells.length > 0 && (
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-2">{ui.keyCells}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {d.keyCells.map(c => {
                          const chipColor = c.kind === 'virtues' ? '#15803d' : c.kind === 'vices' ? '#b91c1c' : '#64748b';
                          const chipBg = c.kind === 'virtues' ? '#f0fdf4' : c.kind === 'vices' ? '#fef2f2' : '#f1f5f9';
                          return (
                            <span
                              key={c.n}
                              className="inline-flex items-baseline gap-1 px-2 py-1 rounded-full text-[11px] font-medium border"
                              style={{ borderColor: chipColor + '55', backgroundColor: chipBg, color: '#1e293b' }}
                            >
                              <span className="font-black text-[10px]" style={{ color: chipColor }}>{c.n}</span>
                              <span className="italic">{c.name}</span>
                              {c.label && (
                                <span className="font-bold" style={{ color: chipColor }}>· {c.label}</span>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {d.wayOut && (
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-1.5">{ui.wayOut}</div>
                      <p
                        className="text-[13px] text-slate-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: d.wayOut }}
                      />
                    </div>
                  )}
                </div>

                <div className="px-6 pb-5 pt-3 border-t border-slate-100">
                  <button
                    onClick={closeModal}
                    className="w-full py-3.5 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
                    style={{ backgroundColor: palette.accent }}
                  >
                    {ui.close}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {modalData && modalData.type === 'win' && (
          <div className="fixed inset-0 z-[70] flex justify-center px-5 pt-14 pb-6 bg-gradient-to-br from-amber-500 via-orange-600 to-rose-700 overflow-x-hidden overflow-y-auto">
            {Array.from({ length: 18 }).map((_, i) => {
              const left = (i * 53) % 100;
              const top = (i * 37) % 100;
              const delay = (i * 0.13) % 1.6;
              const size = 8 + ((i * 5) % 18);
              return (
                <Sparkles
                  key={i}
                  className="absolute text-yellow-200 animate-ping"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                    animationDelay: `${delay}s`,
                    animationDuration: '1.6s',
                    opacity: 0.85,
                  }}
                />
              );
            })}

            <div className="relative my-auto w-full max-w-xs bg-white rounded-[2.5rem] px-7 pt-9 pb-7 text-center shadow-[0_20px_80px_rgba(0,0,0,0.5)] border-[3px] border-amber-300">
              <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full p-4 shadow-2xl border-4 border-white animate-bounce">
                <Crown className="w-9 h-9 text-white fill-white" />
              </div>

              <div className="mt-3 mb-5">
                <div className="text-[11px] font-black text-amber-700 uppercase tracking-[0.3em] mb-2">{ui.mokshaTagline}</div>
                <div className="text-3xl font-black text-blue-950 tracking-tight leading-tight">{ui.ultimateLiberation}</div>
                <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-2">{ui.youHaveAttained}</div>
              </div>

              <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-5 mb-5 border-2 border-amber-200">
                <div className="text-5xl font-black text-amber-900 leading-none">{modalData.name}</div>
                <div className="text-base font-black text-blue-950 uppercase tracking-widest mt-2">{modalData.translation}</div>
                <div className="mt-3 inline-block bg-blue-950 text-amber-300 text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full">
                  {ui.brahmanLokaCaption}
                </div>
              </div>

              <p className="text-[13px] text-slate-700 mb-2 px-1 leading-relaxed font-medium">"{modalData.meaning}"</p>
              <p className="text-[11px] text-amber-700 font-black uppercase tracking-widest mb-6">
                {ui.soulMerged}
              </p>

              <div className="space-y-2.5">
                <button
                  onClick={closeModal}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-base font-black rounded-2xl uppercase tracking-widest shadow-2xl active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> {ui.playAgain}
                </button>
                <button
                  onClick={continueAfterWin}
                  className="w-full py-3.5 bg-white text-amber-700 text-sm font-black rounded-2xl uppercase tracking-widest border-2 border-amber-300 active:scale-95 transition-transform"
                >
                  {ui.continueJourney}
                </button>
              </div>

              {installMode && (
                <div className="mt-5 pt-4 border-t-2 border-dashed border-amber-200">
                  <p className="text-[12px] text-slate-600 font-medium leading-snug mb-3">{ui.installPitch}</p>
                  {installMode === 'prompt' ? (
                    <button
                      onClick={install}
                      className="w-full py-3 bg-blue-800 text-white text-sm font-black rounded-2xl tracking-wide shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" strokeWidth={3} /> {ui.installApp}
                    </button>
                  ) : (
                    <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl px-3 py-2.5 text-[12px] font-bold text-blue-900 leading-relaxed">
                      {ui.installIosSteps(
                        <Share key="s" className="inline w-4 h-4 -mt-1 text-blue-600" strokeWidth={2.5} />,
                        <PlusSquare key="a" className="inline w-4 h-4 -mt-1 text-blue-600" strokeWidth={2.5} />,
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {askLanguage && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-gradient-to-br from-blue-800 to-indigo-950">
            <div className="w-full max-w-sm text-center">
              <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" className="w-24 h-24 mx-auto rounded-3xl shadow-2xl" />
              <div className="mt-5 text-3xl font-black text-white tracking-tight">Mokshapat · मोक्षपट</div>
              <div className="mt-3 text-lg font-bold text-blue-100 leading-snug">
                Choose your language
                <br />
                भाषा निवडा
              </div>
              <div className="mt-7 space-y-4">
                <button
                  onClick={() => setLang('en')}
                  className="w-full py-5 bg-white text-blue-950 text-2xl font-black rounded-3xl shadow-xl active:scale-95 transition-transform"
                >
                  English
                </button>
                <button
                  onClick={() => setLang('mr')}
                  lang="mr"
                  className="w-full py-5 bg-amber-400 text-blue-950 text-3xl font-black rounded-3xl shadow-xl active:scale-95 transition-transform"
                >
                  मराठी
                </button>
              </div>
              <p className="mt-6 text-sm font-semibold text-blue-200 leading-snug">
                You can change it later at the top · नंतर वरून बदलता येईल
              </p>
            </div>
          </div>
        )}

        {installAsk && !installed && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-5 bg-blue-950/50 backdrop-blur-[2px]">
            <div className="relative w-full max-w-xs bg-white rounded-[2rem] px-6 pt-7 pb-5 text-center shadow-2xl border-[3px] border-blue-200 animate-card-in">
              <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" className="w-16 h-16 mx-auto rounded-2xl shadow-lg" />
              <div className="mt-3 text-xl font-black text-blue-950 leading-tight">{ui.installApp}</div>
              <p className="mt-2 mb-4 text-[13px] text-slate-600 font-medium leading-snug">{ui.installPitch}</p>
              {installMode === 'prompt' ? (
                <button
                  onClick={async () => { await install(); setInstallAsk(false); }}
                  className="w-full py-3 bg-blue-800 text-white text-sm font-black rounded-2xl tracking-wide shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" strokeWidth={3} /> {ui.installApp}
                </button>
              ) : (
                <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl px-3 py-2.5 text-[12px] font-bold text-blue-900 leading-relaxed">
                  {installMode === 'ios'
                    ? ui.installIosSteps(
                        <Share key="s" className="inline w-4 h-4 -mt-1 text-blue-600" strokeWidth={2.5} />,
                        <PlusSquare key="a" className="inline w-4 h-4 -mt-1 text-blue-600" strokeWidth={2.5} />,
                      )
                    : ui.installFallback}
                </div>
              )}
              <button
                onClick={() => setInstallAsk(false)}
                className="mt-3 w-full py-2.5 text-blue-800 text-sm font-black rounded-2xl active:scale-95 transition-transform"
              >
                {ui.playNow}
              </button>
            </div>
          </div>
        )}

      </main>

      {!isDesktop && (
        <footer className="flex-none bg-white border-t-2 border-slate-100 p-4">
          {currentCardEl}
        </footer>
      )}
    </div>
  );
}
