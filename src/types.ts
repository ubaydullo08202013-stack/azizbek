/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface TankData {
  id: string;
  position: Position;
  rotation: number;
  health: number;
  isPlayer: boolean;
  lastShot: number;
}

export interface BulletData {
  id: string;
  position: Position;
  velocity: Position;
  ownerId: string;
  createdAt: number;
}

export interface ObstacleData {
  id: string;
  position: Position;
  size: [number, number, number];
}

export const PLAYER_MAX_HEALTH = 12;
export const ENEMY_MAX_HEALTH = 1;
export const COINS_PER_KILL = 100;
export const WIN_COINS = 77777777;
export const SHOT_COOLDOWN = 500; // ms
export const BULLET_SPEED = 0.5;
export const TANK_SPEED = 0.1;
export const ROTATION_SPEED = 0.05;
