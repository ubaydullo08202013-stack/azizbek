import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../store.ts';
import * as THREE from 'three';

export function TankModel({ data }: { data: any }) {
  const meshRef = useRef<THREE.Group>(null);
  const color = data.isPlayer ? '#00ff41' : '#ff3131';

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.set(data.position.x, data.position.y, data.position.z);
      meshRef.current.rotation.y = data.rotation;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.5, 1.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Turret */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.8, 0.4, 0.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Barrel */}
      <mesh position={[0, 0.4, 0.8]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      {/* Health Bar (Simple) */}
      {!data.isPlayer && (
         <mesh position={[0, 1.5, 0]}>
           <planeGeometry args={[1, 0.1]} />
           <meshBasicMaterial color="#ff0000" />
         </mesh>
      )}
    </group>
  );
}

export function BulletModel({ data }: { data: any }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.set(data.position.x, data.position.y, data.position.z);
    }
  });

  return (
    <mesh ref={meshRef} castShadow>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={2} />
    </mesh>
  );
}

export function ObstacleModel({ data }: { data: any }) {
  return (
    <mesh position={[data.position.x, data.position.y, data.position.z]} castShadow receiveShadow>
      <boxGeometry args={data.size} />
      <meshStandardMaterial color="#555" />
    </mesh>
  );
}

export function GameScene() {
  const { player, enemies, bullets, obstacles, updateBullets, updateEnemies, movePlayer, rotatePlayer, shoot, restartGame, toggleShop, isShopOpen, isGameOver } = useGameStore();
  const { camera } = useThree();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) {
        if (e.key.toLowerCase() === 'r') restartGame();
        return;
      }
      
      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          movePlayer(Math.sin(player.rotation) * 0.2, Math.cos(player.rotation) * 0.2);
          break;
        case 's':
        case 'arrowdown':
          movePlayer(-Math.sin(player.rotation) * 0.1, -Math.cos(player.rotation) * 0.1);
          break;
        case 'a':
        case 'arrowleft':
          rotatePlayer(0.1);
          break;
        case 'd':
        case 'arrowright':
          rotatePlayer(-0.1);
          break;
        case 'x':
          shoot('player', player.position, player.rotation);
          break;
        case 'k':
          toggleShop();
          break;
        case 'r':
          restartGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [player, movePlayer, rotatePlayer, shoot, toggleShop, restartGame, isGameOver]);

  useFrame((state, delta) => {
    updateBullets();
    updateEnemies();

    // Smooth camera follow
    const camOffset = new THREE.Vector3(
      player.position.x - Math.sin(player.rotation) * 10,
      8,
      player.position.z - Math.cos(player.rotation) * 10
    );
    camera.position.lerp(camOffset, 0.1);
    camera.lookAt(player.position.x, player.position.y, player.position.z);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} castShadow />
      <directionalLight position={[-10, 20, 10]} intensity={1.5} castShadow />

      <TankModel data={player} />
      {enemies.map(enemy => (
        <TankModel key={enemy.id} data={enemy} />
      ))}
      {bullets.map(bullet => (
        <BulletModel key={bullet.id} data={bullet} />
      ))}
      {obstacles.map(obs => (
        <ObstacleModel key={obs.id} data={obs} />
      ))}

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#05070a" />
      </mesh>
      <gridHelper args={[100, 50, '#00ff41', '#00ff41']} />
    </>
  );
}
