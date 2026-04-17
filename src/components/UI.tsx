import React from 'react';
import { useGameStore } from '../store.ts';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Trophy, Target } from 'lucide-react';
import { PLAYER_MAX_HEALTH, WIN_COINS } from '../types.ts';

export const HUD = () => {
  const { player, coins, level, isGameOver, isWin, restartGame, toggleShop } = useGameStore();

  const progress = Math.min((coins / WIN_COINS) * 100, 100);

  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between font-mono">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="tactical-panel py-4 px-8 min-w-[240px]">
          <div className="text-[10px] opacity-60 uppercase tracking-widest mb-1">LOYYIHA: TANK_3D</div>
          <div className="text-2xl font-bold tracking-tighter text-[var(--primary-green)]">BOSQICH {level.toString().padStart(2, '0')}</div>
        </div>

        <div className="tactical-panel py-4 px-8 min-w-[240px] text-right">
          <div className="text-[10px] opacity-60 uppercase tracking-widest mb-1">JAMG'ARMA</div>
          <div className="text-2xl font-bold tracking-tighter text-[var(--primary-green)]">
            {coins.toLocaleString()} / {WIN_COINS.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Level Up Progress */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-96 flex flex-col items-center">
        <div className="text-[11px] tracking-[4px] opacity-60 uppercase mb-2">KEYINGI BOSQICHGACHA</div>
        <div className="w-full h-1.5 bg-[#111] border border-[var(--primary-green)] relative overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-[var(--primary-green)] shadow-[0_0_10px_var(--primary-green)]"
          />
        </div>
      </div>

      {/* Health Indicator */}
      <div className="absolute bottom-10 left-10 w-96">
        <div className="text-[13px] uppercase mb-2 tracking-widest text-[var(--primary-green)] opacity-80">
          Tank Holati (Zirh: {player.health}/{PLAYER_MAX_HEALTH})
        </div>
        <div className="grid grid-cols-12 gap-1.5 h-6">
          {Array.from({ length: PLAYER_MAX_HEALTH }).map((_, i) => (
            <div 
              key={i} 
              className={`health-bit transition-all duration-300 ${i >= player.health ? 'damaged' : ''}`}
            />
          ))}
        </div>
      </div>

      {/* Central Crosshair Overlay (Optional addition from prompt HTML) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-[var(--primary-green)]/10 rounded-full flex items-center justify-center pointer-events-none opacity-40">
        <div className="w-10 h-10 border-2 border-[var(--primary-green)] rounded-full relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-[1px] bg-[var(--primary-green)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-16 bg-[var(--primary-green)]" />
        </div>
      </div>

      {/* Control Legend */}
      <div className="absolute bottom-10 right-10 tactical-panel !clip-none py-6 px-10 text-right backdrop-blur-md">
        <div className="flex flex-col gap-1.5 text-xs text-[var(--primary-green)]">
          <div>OTISH <span className="key-btn">X</span></div>
          <div>DO'KON <span className="key-btn">K</span></div>
          <div>QAYTA BOSHLASH <span className="key-btn">R</span></div>
          <div className="mt-4 text-[10px] opacity-50 uppercase tracking-widest">HARAKAT: WASD / STRELKALAR</div>
          <div className="text-red-500 mt-2 font-bold">+100 TANGA HAR BIR O'LIM UCHUN</div>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-auto bg-black/90 z-[100]"
          >
            <div className="tactical-panel !clip-none p-12 text-center border-red-500/50 shadow-[0_0_50px_rgba(255,0,0,0.2)]">
              <h2 className="text-6xl font-black text-red-500 mb-2 uppercase tracking-tight">VAYRON QILINDI</h2>
              <p className="text-white/40 mb-8 uppercase tracking-[10px] text-xs">ALOQA UZILDI // TANK YO'QOTILDI</p>
              <button 
                onClick={restartGame}
                className="px-8 py-4 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold uppercase tracking-widest"
              >
                TIZIMNI QAYTA YUKLASH
              </button>
            </div>
          </motion.div>
        )}

        {isWin && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-auto bg-black/90 z-[100]"
          >
            <div className="tactical-panel !clip-none p-12 text-center border-[var(--primary-green)] shadow-[0_0_50px_rgba(0,255,0,0.2)]">
              <Trophy className="text-[var(--primary-green)] mx-auto mb-6" size={64} />
              <h2 className="text-6xl font-black text-[var(--primary-green)] mb-2 uppercase tracking-tight">G'ALABA</h2>
              <p className="text-white/40 mb-8 uppercase tracking-widest text-sm font-bold">77,777,777 TANGA YIG'ILDI</p>
              <div className="flex gap-4 justify-center">
                <button 
                  onClick={useGameStore.getState().nextLevel}
                  className="px-8 py-4 bg-[var(--primary-green)] text-black font-black uppercase tracking-widest flex items-center gap-3 transition-transform hover:scale-105"
                >
                  KEYINGI BOSQICH
                </button>
                <button 
                  onClick={restartGame}
                  className="px-8 py-4 border border-[var(--primary-green)] text-[var(--primary-green)] hover:bg-[var(--primary-green)]/10 font-bold uppercase tracking-widest"
                >
                  CHIQISH
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const Market = () => {
  const { isShopOpen, toggleShop, coins, addCoins } = useGameStore();

  if (!isShopOpen) return null;

  const items = [
    { name: 'Double Damage', price: 1000, desc: 'Tizim tayyor emas' },
    { name: 'Shield', price: 2000, desc: 'Tizim tayyor emas' },
    { name: 'X-RAY Vision', price: 5000, desc: 'Tizim tayyor emas' },
    { name: 'Coin Magnet', price: 10000, desc: 'Tizim tayyor emas' },
    { name: 'MEGA COINS CHEAT', price: 0, desc: 'Debug Override: +77,777,777', action: () => addCoins(77777777) },
  ];

  return (
    <div className="absolute inset-0 bg-[#05070a]/95 flex items-center justify-center p-8 z-[200] font-mono">
      <div className="w-full max-w-4xl tactical-panel !clip-none flex flex-col max-h-full">
        <div className="p-8 border-b border-[var(--primary-green)]/20 flex justify-between items-center bg-[#0a0f19]">
          <div className="flex items-center gap-4 text-[var(--primary-green)]">
            <Target size={32} />
            <h2 className="text-3xl font-black uppercase tracking-widest italic">Taktik Do'kon</h2>
          </div>
          <div className="flex items-center gap-10">
            <div className="text-right">
              <div className="text-[10px] opacity-40 uppercase tracking-widest">Kredit</div>
              <div className="text-2xl font-bold text-[var(--primary-green)]">{coins.toLocaleString()}</div>
            </div>
            <button 
              onClick={toggleShop}
              className="px-6 py-2 border border-[var(--primary-green)] text-[var(--primary-green)] hover:bg-[var(--primary-green)]/10 text-xs font-bold uppercase tracking-widest"
            >
              YOPISH [ESC]
            </button>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto bg-black/60">
          {items.map((item, id) => (
            <div key={id} className="p-6 border border-[var(--primary-green)]/10 bg-[#0a1018]/50 hover:border-[var(--primary-green)]/50 transition-all flex flex-col justify-between group">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-[var(--primary-green)] mb-1 uppercase tracking-tighter">{item.name}</h3>
                <p className="text-[11px] text-white/30 uppercase tracking-widest leading-relaxed">{item.desc}</p>
              </div>
              <button 
                onClick={item.action}
                disabled={coins < item.price && item.price > 0}
                className="w-full py-3 border border-[var(--primary-green)] text-[var(--primary-green)] disabled:border-[#333] disabled:text-[#333] hover:bg-[var(--primary-green)]/10 font-bold tracking-widest transition-all text-xs"
              >
                {item.price === 0 ? 'FAOLARLASH' : `${item.price.toLocaleString()} KREDIT`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
