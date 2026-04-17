import { create } from 'zustand';
import { TankData, BulletData, ObstacleData, PLAYER_MAX_HEALTH, ENEMY_MAX_HEALTH, COINS_PER_KILL, WIN_COINS } from './types.ts';

interface GameState {
  player: TankData;
  enemies: TankData[];
  bullets: BulletData[];
  obstacles: ObstacleData[];
  coins: number;
  level: number;
  isGameOver: boolean;
  isShopOpen: boolean;
  isWin: boolean;

  // Actions
  movePlayer: (dx: number, dz: number) => void;
  rotatePlayer: (da: number) => void;
  shoot: (ownerId: string, position: {x: number, y: number, z: number}, rotation: number) => void;
  updateBullets: () => void;
  updateEnemies: () => void;
  hitTank: (tankId: string) => void;
  addCoins: (amount: number) => void;
  toggleShop: () => void;
  restartGame: () => void;
  nextLevel: () => void;
}

const generateEnemies = (count: number, obstacles: ObstacleData[]): TankData[] => {
  const enemies: TankData[] = [];
  for (let i = 0; i < count; i++) {
    enemies.push({
      id: `enemy-${i}`,
      position: { x: Math.random() * 40 - 20, y: 0.5, z: Math.random() * 40 - 20 },
      rotation: Math.random() * Math.PI * 2,
      health: ENEMY_MAX_HEALTH,
      isPlayer: false,
      lastShot: 0,
    });
  }
  return enemies;
};

const INITIAL_OBSTACLES: ObstacleData[] = [
  { id: 'obs-1', position: { x: 5, y: 1, z: 5 }, size: [2, 2, 2] },
  { id: 'obs-2', position: { x: -5, y: 1, z: -5 }, size: [2, 2, 2] },
  { id: 'obs-3', position: { x: 10, y: 1, z: 0 }, size: [4, 2, 1] },
  { id: 'obs-4', position: { x: 0, y: 1, z: 10 }, size: [1, 2, 4] },
];

export const useGameStore = create<GameState>((set, get) => ({
  player: {
    id: 'player',
    position: { x: 0, y: 0.5, z: 0 },
    rotation: 0,
    health: PLAYER_MAX_HEALTH,
    isPlayer: true,
    lastShot: 0,
  },
  enemies: generateEnemies(5, INITIAL_OBSTACLES),
  bullets: [],
  obstacles: INITIAL_OBSTACLES,
  coins: 0,
  level: 1,
  isGameOver: false,
  isShopOpen: false,
  isWin: false,

  movePlayer: (dx, dz) => set((state) => {
    if (state.isGameOver || state.isShopOpen) return state;
    const newX = state.player.position.x + dx;
    const newZ = state.player.position.z + dz;
    
    // Simple collision with obstacles
    const collided = state.obstacles.some(obs => (
      Math.abs(newX - obs.position.x) < (obs.size[0] / 2 + 0.5) &&
      Math.abs(newZ - obs.position.z) < (obs.size[2] / 2 + 0.5)
    ));

    if (collided) return state;

    return {
      player: {
        ...state.player,
        position: { ...state.player.position, x: newX, z: newZ }
      }
    };
  }),

  rotatePlayer: (da) => set((state) => ({
    player: { ...state.player, rotation: state.player.rotation + da }
  })),

  shoot: (ownerId, pos, rotation) => set((state) => {
    const now = Date.now();
    const isPlayer = ownerId === 'player';
    const tank = isPlayer ? state.player : state.enemies.find(e => e.id === ownerId);
    
    if (!tank || now - tank.lastShot < 500) return state;

    const velocity = {
      x: Math.sin(rotation) * 0.3,
      y: 0,
      z: Math.cos(rotation) * 0.3
    };

    const newBullet: BulletData = {
      id: `bullet-${now}-${Math.random()}`,
      position: { ...pos },
      velocity,
      ownerId,
      createdAt: now,
    };

    if (isPlayer) {
      return {
        bullets: [...state.bullets, newBullet],
        player: { ...state.player, lastShot: now }
      };
    } else {
      return {
        bullets: [...state.bullets, newBullet],
        enemies: state.enemies.map(e => e.id === ownerId ? { ...e, lastShot: now } : e)
      };
    }
  }),

  updateBullets: () => set((state) => {
    const updatedBullets = state.bullets
      .map(b => ({
        ...b,
        position: {
          x: b.position.x + b.velocity.x,
          y: b.position.y + b.velocity.y,
          z: b.position.z + b.velocity.z,
        }
      }))
      .filter(b => Date.now() - b.createdAt < 3000); // Bullet lifetime 3s

    // Collision detection
    let filteredBullets = [...updatedBullets];
    let newCoins = state.coins;
    let newEnemies = [...state.enemies];
    let newHealth = state.player.health;
    let gameOver = state.isGameOver;

    updatedBullets.forEach(b => {
      // Hit enemy
      if (b.ownerId === 'player') {
        const hitIdx = newEnemies.findIndex(e => (
          Math.sqrt(
            Math.pow(b.position.x - e.position.x, 2) +
            Math.pow(b.position.z - e.position.z, 2)
          ) < 1
        ));

        if (hitIdx !== -1) {
          newEnemies.splice(hitIdx, 1);
          newCoins += COINS_PER_KILL;
          filteredBullets = filteredBullets.filter(fb => fb.id !== b.id);
        }
      } else {
        // Hit player
        const dist = Math.sqrt(
          Math.pow(b.position.x - state.player.position.x, 2) +
          Math.pow(b.position.z - state.player.position.z, 2)
        );
        if (dist < 1) {
          newHealth -= 1;
          filteredBullets = filteredBullets.filter(fb => fb.id !== b.id);
          if (newHealth <= 0) gameOver = true;
        }
      }

      // Hit obstacle
      const hitObs = state.obstacles.some(obs => (
        Math.abs(b.position.x - obs.position.x) < obs.size[0] / 2 &&
        Math.abs(b.position.z - obs.position.z) < obs.size[2] / 2
      ));
      if (hitObs) {
        filteredBullets = filteredBullets.filter(fb => fb.id !== b.id);
      }
    });

    const isWin = newCoins >= WIN_COINS;

    return {
      bullets: filteredBullets,
      coins: newCoins,
      enemies: newEnemies,
      player: { ...state.player, health: newHealth },
      isGameOver: gameOver,
      isWin,
    };
  }),

  updateEnemies: () => set((state) => {
    if (state.isGameOver || state.isShopOpen) return state;
    
    const newEnemies = state.enemies.map(e => {
      // Simple AI: Move towards player and shoot
      const dx = state.player.position.x - e.position.x;
      const dz = state.player.position.z - e.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      
      let newPos = { ...e.position };
      let newRot = e.rotation;

      if (dist > 5) {
        newRot = Math.atan2(dx, dz);
        newPos.x += Math.sin(newRot) * 0.05;
        newPos.z += Math.cos(newRot) * 0.05;
      } else if (dist < 15) {
          // Shoot if in range
          setTimeout(() => get().shoot(e.id, e.position, Math.atan2(dx, dz)), 0);
      }

      return { ...e, position: newPos, rotation: newRot };
    });

    return { enemies: newEnemies };
  }),

  hitTank: (id) => {}, // Handled in bullet update
  addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),
  toggleShop: () => set((s) => ({ isShopOpen: !s.isShopOpen })),
  
  restartGame: () => set({
    player: {
      id: 'player',
      position: { x: 0, y: 0.5, z: 0 },
      rotation: 0,
      health: PLAYER_MAX_HEALTH,
      isPlayer: true,
      lastShot: 0,
    },
    enemies: generateEnemies(5, INITIAL_OBSTACLES),
    bullets: [],
    coins: 0,
    level: 1,
    isGameOver: false,
    isShopOpen: false,
    isWin: false,
  }),

  nextLevel: () => set((state) => ({
    level: state.level + 1,
    enemies: generateEnemies(5 + state.level * 2, state.obstacles),
    player: { ...state.player, health: PLAYER_MAX_HEALTH, position: { x: 0, y: 0.5, z: 0 } },
    isWin: false,
  })),
}));
