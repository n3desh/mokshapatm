import React, { useState, useEffect } from 'react';
import {
  Star,
  ShieldCheck,
  Zap,
  RotateCcw,
  Compass,
  ArrowDown,
  Sparkles,
  BookOpen,
  ArrowLeft,
  Crown,
  Skull,
  TrendingUp,
  TrendingDown,
  X,
  Info
} from 'lucide-react';
import { useLang, LanguageToggle } from './i18n/index.jsx';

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

const LadderComponent = ({ start, end }) => {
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
    rungs.push(<line key={i} x1={rx - offsetX} y1={ry - offsetY} x2={rx + offsetX} y2={ry + offsetY} stroke="#451a03" strokeWidth="0.8" strokeLinecap="round" />);
  }

  return (
    <g opacity="0.8">
      <line x1={s.x - offsetX} y1={s.y - offsetY} x2={e.x - offsetX} y2={e.y - offsetY} stroke="#451a03" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={s.x + offsetX} y1={s.y + offsetY} x2={e.x + offsetX} y2={e.y + offsetY} stroke="#451a03" strokeWidth="1.2" strokeLinecap="round" />
      {rungs}
    </g>
  );
};

const SnakeComponent = ({ start, end, color }) => {
  const s = getSquareCoords(start, 'bottom');
  const e = getSquareCoords(end, 'top');
  const midX = (s.x + e.x) / 2;
  const midY = (s.y + e.y) / 2;
  const cp1x = midX + (s.y - e.y) * 0.25;
  const cp1y = midY + (e.x - s.x) * 0.25;
  const cp2x = midX - (s.y - e.y) * 0.25;
  const cp2y = midY - (e.x - s.x) * 0.25;
  const pathD = `M ${s.x} ${s.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${e.x} ${e.y}`;
  return (
    <g opacity="0.8">
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3,1.5" />
      <circle cx={s.x} cy={s.y} r="2" fill={color} stroke="white" strokeWidth="0.5" />
    </g>
  );
};

export default function MobileApp() {
  const { t } = useLang();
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
  const [showLokaDetails, setShowLokaDetails] = useState(false);

  const startReadingPause = () => {
    setFlashing(true);
    setTimeout(() => {
      setFlashing(false);
      setIsAnimating(false);
    }, 2000);
  };

  const settle = (finalPos) => {
    const newLevel = getLokaLevel(finalPos);
    if (newLevel > highestLokaLevel) {
      setHighestLokaLevel(newLevel);
      const loka = getLoka(finalPos);
      setCelebratingRow(newLevel - 1);
      setShowLokaDetails(false);
      setModalData({ type: 'loka', ...loka });
    } else {
      startReadingPause();
    }
  };

  const handleRoll = async () => {
    if (isAnimating || isRolling || win || flashing) return;
    setIsRolling(true);

    let roll = 1;
    for (let i = 0; i < 10; i++) {
      roll = Math.floor(Math.random() * 6) + 1;
      setDiceValue(roll);
      await new Promise(r => setTimeout(r, 80));
    }

    setIsRolling(false);
    let currentPos = playerPosition;
    let target = Math.min(currentPos + roll, TOTAL_SQUARES);

    setIsAnimating(true);
    for (let i = currentPos + 1; i <= target; i++) {
      setPlayerPosition(i);
      await new Promise(r => setTimeout(r, 120));
    }

    if (WINNING_SQUARES.includes(target)) {
      setWin(true);
      setModalData({ type: 'win', ...squaresData[target] });
    } else if (ladders[target]) {
      const lad = ladders[target];
      setTimeout(() => {
        setModalData({ type: 'ladder', from: target, ...lad });
      }, 200);
    } else if (snakes[target]) {
      const snk = snakes[target];
      setTimeout(() => {
        setModalData({ type: 'snake', from: target, ...snk });
      }, 200);
    } else {
      settle(target);
    }
  };

  const closeModal = () => {
    const data = modalData;
    setModalData(null);
    if (data?.type === 'detail' || data?.type === 'lokaDetail') {
      return;
    }
    if (data?.type === 'loka') {
      setCelebratingRow(null);
      setShowLokaDetails(false);
      startReadingPause();
      return;
    }
    if (data?.type === 'win') {
      handleReset();
      return;
    }
    if (data?.to) {
      setPlayerPosition(data.to);
      settle(data.to);
    } else {
      startReadingPause();
    }
  };

  const handleReset = () => {
    setPlayerPosition(1);
    setWin(false);
    setModalData(null);
    setIsAnimating(false);
    setFlashing(false);
    setHighestLokaLevel(1);
    setCelebratingRow(null);
    setShowLokaDetails(false);
  };

  const currentSq = squaresData[playerPosition];

  return (
    <div className="fixed inset-0 bg-white flex flex-col font-sans overflow-hidden">
      <header className="flex-none h-14 bg-white border-b-2 border-slate-100 flex items-center justify-between px-4 z-50">
        <a
          href="https://www.nitidesh.com/mokshapatam/learn-the-game"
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
        <div className="p-4 flex flex-col min-h-full">
          <div className="relative w-full max-w-sm mx-auto aspect-square border-[4px] border-blue-950 rounded-2xl overflow-hidden bg-white shadow-2xl">
            <div className="absolute inset-0 grid grid-cols-9 grid-rows-8">
              {(() => {
                const playerRow = Math.floor((playerPosition - 1) / COLS);
                return Array.from({ length: ROWS * COLS }, (_, idx) => {
                  const r = ROWS - 1 - Math.floor(idx / COLS);
                  const c = Math.floor(idx / COLS) % 2 === 0 ? (COLS - 1 - (idx % COLS)) : (idx % COLS);
                  const num = r * COLS + c + 1;
                  const isPlayerRow = r === playerRow;
                  const isCelebrating = celebratingRow !== null && r === celebratingRow;
                  const bg = WINNING_SQUARES.includes(num)
                    ? '#fef3c7'
                    : isPlayerRow
                      ? lokaRowTints[r]
                      : getCellColor(num);
                  return (
                    <div
                      key={num}
                      style={{ backgroundColor: bg, transition: 'background-color 300ms' }}
                      className={`border-[0.5px] border-slate-100 flex items-center justify-center ${isCelebrating ? 'animate-pulse' : ''}`}
                    >
                      <span className={`text-[9px] font-black ${WINNING_SQUARES.includes(num) ? 'text-amber-700' : 'text-slate-400'}`}>{num}</span>
                    </div>
                  );
                });
              })()}
            </div>

            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
              {Object.entries(ladders).map(([start, data]) => <LadderComponent key={start} start={parseInt(start)} end={data.to} />)}
              {Object.entries(snakes).map(([start, data]) => <SnakeComponent key={start} start={parseInt(start)} end={data.to} color={data.color} />)}
            </svg>

            {(() => {
              const coords = getSquareCoords(playerPosition);
              return (
                <div
                  className="absolute w-6 h-6 -ml-3 -mt-3 z-40 flex items-center justify-center"
                  style={{ left: `${coords.x}%`, top: `${coords.y}%`, transition: 'left 300ms, top 300ms' }}
                >
                  <div className="w-full h-full bg-blue-700 border-2 border-white rounded-full shadow-lg flex items-center justify-center text-[10px] text-white font-black animate-marker-pulse">
                    P
                  </div>
                </div>
              );
            })()}

            {isRolling && (
              <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-[2px] flex items-center justify-center z-[45]">
                <div className="bg-white p-4 rounded-3xl shadow-2xl animate-bounce scale-110">
                   <DiceFace value={diceValue} className="w-20 h-20" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between bg-white p-4 rounded-3xl border-2 border-blue-900/5 shadow-xl">
            <div className="flex items-center gap-4">
              <DiceFace value={diceValue} className="w-14 h-14" />
              <div>
                {ui.rollDice && <div className="text-[12px] font-black text-blue-950 uppercase tracking-tighter">{ui.rollDice}</div>}
                <div className="text-[10px] font-bold text-slate-400 italic">{ui.movementKarma}</div>
              </div>
            </div>
            <button
              onClick={handleRoll}
              disabled={isAnimating || isRolling || win || flashing}
              className={`px-10 py-4 text-white text-sm font-black rounded-2xl shadow-xl active:scale-95 disabled:opacity-30 uppercase tracking-widest ${(!isAnimating && !isRolling && !win && !flashing) ? 'animate-pulse-attract' : 'bg-blue-800 transition-all'}`}
            >
              {ui.roll}
            </button>
          </div>

          <div className="mt-8 flex flex-col items-center gap-2 text-slate-400">
            <div className="text-[10px] font-black uppercase tracking-widest">{ui.learnAboutRealms}</div>
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </div>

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
                  <div
                    key={l.level}
                    className="rounded-2xl shadow-sm border-l-[6px] border-y-2 border-r-2 border-slate-100 overflow-hidden"
                    style={{ backgroundColor: palette.bg, borderLeftColor: palette.border }}
                  >
                    <div className="p-5 flex gap-4 items-start">
                      <span className="font-black text-2xl flex-none" style={{ color: palette.num }}>0{l.level}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[11px] font-black uppercase tracking-wide" style={{ color: palette.name }}>{l.name}</span>
                          <span className="text-[9px] font-bold text-slate-400">{ui.cells} {l.cells}</span>
                        </div>
                        <div className="text-[10px] text-slate-600 leading-snug font-medium mt-1">{l.description}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setModalData({ type: 'lokaDetail', level: l.level })}
                      className="w-full py-3 px-5 text-white text-[11px] font-black uppercase tracking-widest shadow-inner active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                      style={{ backgroundColor: palette.border }}
                    >
                      <BookOpen className="w-3.5 h-3.5" strokeWidth={3} /> {ui.moreAbout} {l.name}
                    </button>
                  </div>
                );
              })}
            </div>
            <a
              href="https://www.linkedin.com/in/deshmukh-nitin/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 mb-12 block w-full py-4 px-6 bg-blue-800 text-white text-center rounded-2xl shadow-lg active:scale-95 transition-transform"
            >
              <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-blue-200">{ui.forFeedback}</span>
              <span className="block text-xs font-black uppercase tracking-widest mt-0.5">{ui.authorLine}</span>
            </a>
          </div>
        </div>

        {modalData && modalData.type === 'ladder' && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-5 bg-gradient-to-br from-emerald-600 via-sky-600 to-amber-500 overflow-hidden">
            {Array.from({ length: 14 }).map((_, i) => (
              <Sparkles
                key={i}
                className="absolute text-yellow-200 animate-pulse"
                style={{
                  left: `${(i * 41) % 100}%`,
                  top: `${(i * 29) % 100}%`,
                  width: `${10 + (i * 3) % 14}px`,
                  height: `${10 + (i * 3) % 14}px`,
                  animationDelay: `${(i * 0.15) % 1.4}s`,
                  opacity: 0.85,
                }}
              />
            ))}

            <div className="relative w-full max-w-xs bg-white rounded-[2.5rem] px-7 pt-9 pb-6 text-center shadow-[0_20px_80px_rgba(0,0,0,0.4)] border-[3px] border-emerald-300">
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gradient-to-br from-emerald-500 to-sky-600 rounded-full p-3.5 shadow-2xl border-4 border-white animate-bounce">
                <TrendingUp className="w-8 h-8 text-white" strokeWidth={3} />
              </div>

              <div className="mt-3 mb-4">
                <div className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.3em]">{ui.aLadderAppears}</div>
                <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">{ui.youHaveClimbed}</div>
              </div>

              <div className="mb-4">
                <div className="text-3xl font-black text-emerald-900 leading-none">{modalData.sanskrit}</div>
                <div className="text-base font-black text-blue-950 uppercase tracking-widest mt-2">{modalData.name}</div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-200 rounded-2xl px-3 py-2 mb-4 inline-flex items-center gap-2">
                <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">{ui.lifted}</span>
                <span className="text-xs font-black text-emerald-900">{modalData.from}</span>
                <TrendingUp className="w-3 h-3 text-emerald-700" strokeWidth={3} />
                <span className="text-xs font-black text-emerald-900">{modalData.to}</span>
              </div>

              <p className="text-[13px] text-slate-700 mb-6 px-1 leading-relaxed font-medium">"{modalData.signifies}"</p>

              <button
                onClick={closeModal}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-sky-600 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
              >
                {ui.riseContinue}
              </button>
            </div>
          </div>
        )}

        {modalData && modalData.type === 'snake' && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-5 bg-gradient-to-br from-red-950 via-rose-950 to-black overflow-hidden">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 rounded-b-full animate-drip"
                style={{
                  left: `${4 + i * 11}%`,
                  width: `${4 + (i % 3) * 2}px`,
                  height: `${22 + (i * 13) % 38}%`,
                  background: 'linear-gradient(to bottom, #b91c1c 0%, #7f1d1d 60%, transparent 100%)',
                  animationDelay: `${(i * 0.27) % 1.6}s`,
                  animationDuration: `${2.4 + (i % 3) * 0.4}s`,
                  opacity: 0.85,
                }}
              />
            ))}

            <div
              className="relative w-full max-w-xs rounded-[2.5rem] px-7 pt-10 pb-6 text-center shadow-[0_20px_80px_rgba(127,29,29,0.7)] border-[3px]"
              style={{
                background: 'linear-gradient(to bottom right, #fef2f2, #ffe4e6)',
                borderColor: modalData.color,
              }}
            >
              <div
                className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full p-3.5 shadow-2xl border-4 border-white"
                style={{ backgroundColor: modalData.color }}
              >
                <Skull className="w-8 h-8 text-white" strokeWidth={2.5} />
              </div>

              <div className="mt-2 mb-4">
                <div className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: modalData.color }}>
                  {ui.serpentStrikes}
                </div>
                <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">{ui.bittenBy}</div>
              </div>

              <div className="mb-4">
                <div className="text-3xl font-black text-red-950 leading-none">{modalData.sanskrit}</div>
                <div className="text-base font-black text-blue-950 uppercase tracking-widest mt-2">{modalData.name}</div>
              </div>

              <div
                className="border-2 rounded-2xl px-3 py-2 mb-4 inline-flex items-center gap-2"
                style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5' }}
              >
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: modalData.color }}>{ui.pulledDown}</span>
                <span className="text-xs font-black text-red-950">{modalData.from}</span>
                <TrendingDown className="w-3 h-3" style={{ color: modalData.color }} strokeWidth={3} />
                <span className="text-xs font-black text-red-950">{modalData.to}</span>
              </div>

              <p className="text-[13px] text-slate-700 mb-6 px-1 leading-relaxed font-medium">"{modalData.signifies}"</p>

              <button
                onClick={closeModal}
                className="w-full py-3.5 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
                style={{
                  background: `linear-gradient(to right, ${modalData.color}, #7f1d1d)`,
                }}
              >
                {ui.endureContinue}
              </button>
            </div>
          </div>
        )}

        {modalData && modalData.type === 'detail' && (() => {
          const sq = squaresData[modalData.num];
          const detailHtml = squareDetails[modalData.num];
          return (
            <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-blue-950/90 backdrop-blur-md">
              <div className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl border-[3px] border-blue-200 flex flex-col overflow-hidden" style={{ maxHeight: '85vh' }}>
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-90 transition-transform"
                  aria-label="Close"
                >
                  <X className="w-4 h-4 text-slate-600" strokeWidth={3} />
                </button>

                <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-gradient-to-br from-blue-50 to-white">
                  <div className="text-[10px] font-black text-blue-600 uppercase tracking-[0.25em]">{ui.square} {modalData.num}</div>
                  <div className="text-3xl font-black text-blue-950 mt-1 leading-tight pr-8">{sq?.name}</div>
                  <div className="text-sm font-bold text-amber-700 mt-1 uppercase tracking-wide">{sq?.translation}</div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {detailHtml ? (
                    <div
                      className="square-detail-body text-[13px] text-slate-700 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: detailHtml }}
                    />
                  ) : (
                    <p className="text-[13px] text-slate-500 italic">{ui.noCommentary}</p>
                  )}
                </div>

                <div className="px-6 pb-5 pt-3 border-t border-slate-100">
                  <button
                    onClick={closeModal}
                    className="w-full py-3.5 bg-blue-800 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
                  >
                    {ui.close}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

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
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-5 bg-gradient-to-br from-amber-500 via-orange-600 to-rose-700 overflow-hidden">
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

            <div className="relative w-full max-w-xs bg-white rounded-[2.5rem] px-7 pt-9 pb-7 text-center shadow-[0_20px_80px_rgba(0,0,0,0.5)] border-[3px] border-amber-300">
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

              <button
                onClick={closeModal}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-base font-black rounded-2xl uppercase tracking-widest shadow-2xl active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> {ui.playAgain}
              </button>
            </div>
          </div>
        )}

        {modalData && modalData.type === 'loka' && (
          <div className="fixed inset-0 bg-gradient-to-br from-amber-950/95 to-blue-950/95 backdrop-blur-md z-[60] flex items-center justify-center p-6">
            <div className="w-full max-w-xs bg-white rounded-[2.5rem] p-7 text-center shadow-2xl border-[3px] border-amber-400 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />
              <Sparkles className="absolute top-4 left-4 w-5 h-5 text-amber-400 animate-pulse" />
              <Sparkles className="absolute top-6 right-5 w-4 h-4 text-amber-300 animate-pulse" style={{ animationDelay: '0.3s' }} />
              <Sparkles className="absolute bottom-24 left-6 w-3 h-3 text-amber-400 animate-pulse" style={{ animationDelay: '0.6s' }} />

              {!showLokaDetails ? (
                <>
                  <div className="mt-2 mb-3">
                    <div className="text-[10px] font-black text-amber-700 uppercase tracking-[0.25em]">{ui.youHaveReached}</div>
                    <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">{ui.lokaOf(modalData.level)}</div>
                  </div>
                  <div className="mb-4">
                    <div className="text-3xl font-black text-blue-950 tracking-tight">{modalData.name}</div>
                    <div className="text-base font-bold text-amber-600 mt-1">{modalData.sanskrit}</div>
                  </div>
                  <div className="flex justify-center gap-1 mb-5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${i < modalData.level ? 'bg-amber-400 w-3' : 'bg-slate-200 w-2'}`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 mb-7 px-2 leading-relaxed font-medium">{modalData.description}</p>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setShowLokaDetails(true)}
                      className="w-full py-3.5 bg-amber-500 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" /> {ui.moreDetails}
                    </button>
                    <button
                      onClick={closeModal}
                      className="w-full py-3.5 bg-blue-800 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-lg active:scale-95 transition-transform"
                    >
                      OK
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowLokaDetails(false)}
                    className="absolute top-4 left-4 p-2 text-slate-400 active:scale-90"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="mt-6 mb-4">
                    <div className="text-[10px] font-black text-amber-700 uppercase tracking-[0.25em] mb-2">{ui.lokaOf(modalData.level)}</div>
                    <div className="text-2xl font-black text-blue-950 tracking-tight">{modalData.name}</div>
                    <div className="text-sm font-bold text-amber-600 mt-1">{modalData.sanskrit}</div>
                  </div>
                  <p className="text-[13px] text-slate-700 mb-7 px-1 leading-relaxed font-medium text-left">{modalData.details}</p>
                  <button
                    onClick={closeModal}
                    className="w-full py-3.5 bg-blue-800 text-white text-sm font-black rounded-2xl uppercase tracking-widest shadow-lg active:scale-95 transition-transform"
                  >
                    {ui.continueJourney}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="flex-none bg-white border-t-2 border-slate-100 p-4">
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
      </footer>
    </div>
  );
}
