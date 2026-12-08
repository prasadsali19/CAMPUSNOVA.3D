import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import gsap from 'gsap';
import {
  CAMPUS_ENTRY_LOOK_AT,
  CAMPUS_ENTRY_POSITION,
  GATE_CAMERA_IDLE,
  GATE_CAMERA_START,
  GATE_LOOK_AT,
  HEATMAP_AERIAL_LOOK_AT,
  HEATMAP_AERIAL_POSITION,
  resolvePlayerMovement,
} from '../../data/campusLayout';
import { ExperiencePhase, ViewMode } from '../../types/campus';

export interface CameraTargetCommand {
  position: [number, number, number];
  lookAt: [number, number, number];
  timestamp: number;
}

interface CameraRigProps {
  phase: ExperiencePhase;
  viewMode: ViewMode;
  onEnterComplete: () => void;
  cameraCommand: CameraTargetCommand | null;
  pointerLockEnabled: boolean;
  onPointerLockChange: (locked: boolean) => void;
  onPoseUpdate: (pose: { x: number; z: number; yaw: number }) => void;
  isModalOpen: boolean;
  virtualMoveRef: React.MutableRefObject<{ forward: number; strafe: number }>;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  phase,
  viewMode,
  onEnterComplete,
  cameraCommand,
  pointerLockEnabled,
  onPointerLockChange,
  onPoseUpdate,
  isModalOpen,
  virtualMoveRef,
}) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const velocityRef = useRef(new THREE.Vector3());
  const walkPhaseRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const targetFovRef = useRef(55);
  const lastPoseEmitRef = useRef(0);

  const syncEulerFromCamera = () => {
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
  };

  const flyCameraTo = (
    pos: [number, number, number],
    lookAt: [number, number, number],
    duration = 1.6,
    onDone?: () => void
  ) => {
    isAnimatingRef.current = true;
    velocityRef.current.set(0, 0, 0);
    const startQuat = camera.quaternion.clone();
    const dummy = new THREE.PerspectiveCamera();
    dummy.position.set(...pos);
    dummy.lookAt(...lookAt);
    const endQuat = dummy.quaternion.clone();

    const state = { t: 0 };
    gsap.killTweensOf(camera.position);
    gsap.to(camera.position, {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      duration,
      ease: 'power3.inOut',
    });
    gsap.to(state, {
      t: 1,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.quaternion.slerpQuaternions(startQuat, endQuat, state.t);
      },
      onComplete: () => {
        syncEulerFromCamera();
        isAnimatingRef.current = false;
        onDone?.();
      },
    });
  };

  // Cinematic drone aerial descent -> Gate -> Fly-through into Campus
  useEffect(() => {
    if (phase === 'loading') {
      camera.position.set(...GATE_CAMERA_START);
      camera.lookAt(...GATE_LOOK_AT);
      syncEulerFromCamera();
    } else if (phase === 'gate') {
      camera.position.set(...GATE_CAMERA_START);
      camera.lookAt(...GATE_LOOK_AT);
      flyCameraTo(GATE_CAMERA_IDLE, GATE_LOOK_AT, 3.2);
    } else if (phase === 'entering') {
      flyCameraTo(CAMPUS_ENTRY_POSITION, CAMPUS_ENTRY_LOOK_AT, 2.8, onEnterComplete);
    }
  }, [phase]);

  // Smooth transition between Normal View and Heatmap View
  useEffect(() => {
    if (phase !== 'explore') return;
    if (viewMode === 'heatmap') {
      if (document.pointerLockElement) document.exitPointerLock();
      flyCameraTo(HEATMAP_AERIAL_POSITION, HEATMAP_AERIAL_LOOK_AT, 1.55);
    } else {
      flyCameraTo(CAMPUS_ENTRY_POSITION, CAMPUS_ENTRY_LOOK_AT, 1.45);
    }
  }, [viewMode]);

  useEffect(() => {
    if (!cameraCommand || phase !== 'explore') return;
    flyCameraTo(cameraCommand.position, cameraCommand.lookAt, 1.45);
  }, [cameraCommand]);

  // PointerLock trigger (only when explicitly toggled via FPS Walk Mode button)
  useEffect(() => {
    if (!controlsRef.current) return;
    if (pointerLockEnabled && phase === 'explore' && viewMode === 'normal' && !isModalOpen) {
      try {
        const maybePromise = gl.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => onPointerLockChange(false));
        }
      } catch {
        onPointerLockChange(false);
      }
    } else if (!pointerLockEnabled && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [pointerLockEnabled, phase, viewMode, isModalOpen, gl, onPointerLockChange]);

  // Keyboard + Mouse Drag + Touch Look + Wheel Zoom listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLSelectElement
      ) {
        return;
      }
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (phase !== 'explore' && phase !== 'gate') return;
      if (document.pointerLockElement) return;
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      syncEulerFromCamera();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || document.pointerLockElement || isAnimatingRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      dragStartRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0026;
      eulerRef.current.y -= dx * sensitivity;
      eulerRef.current.x = THREE.MathUtils.clamp(
        eulerRef.current.x - dy * sensitivity,
        -Math.PI * 0.42,
        Math.PI * 0.42
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (phase !== 'explore') return;
      if (viewMode === 'heatmap') {
        const nextY = THREE.MathUtils.clamp(camera.position.y + e.deltaY * 0.04, 24, 125);
        camera.position.y = nextY;
      } else {
        targetFovRef.current = THREE.MathUtils.clamp(
          targetFovRef.current + e.deltaY * 0.025,
          35,
          75
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, camera, phase, viewMode]);

  // Frame loop: inertial WASD/Arrow + Virtual Pad movement, collision sliding & subtle head-bob
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - targetFovRef.current) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFovRef.current, Math.min(1, dt * 8));
      persp.updateProjectionMatrix();
    }

    if (phase === 'explore' && !isAnimatingRef.current && !isModalOpen) {
      const keys = keysRef.current;
      const keyForward =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
      const keyStrafe =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

      const forward = THREE.MathUtils.clamp(keyForward + virtualMoveRef.current.forward, -1, 1);
      const strafe = THREE.MathUtils.clamp(keyStrafe + virtualMoveRef.current.strafe, -1, 1);

      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dir.y = 0;
      if (dir.lengthSq() > 0.0001) dir.normalize();

      const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

      const maxSpeed = viewMode === 'heatmap' ? 38 : 19;
      const targetVel = new THREE.Vector3(
        dir.x * forward + right.x * strafe,
        0,
        dir.z * forward + right.z * strafe
      );
      if (targetVel.lengthSq() > 1) targetVel.normalize();
      targetVel.multiplyScalar(maxSpeed);

      // Smooth inertial acceleration & deceleration
      velocityRef.current.lerp(targetVel, Math.min(1, dt * 7.5));

      const speedSq = velocityRef.current.lengthSq();
      if (speedSq > 0.01) {
        const moveX = velocityRef.current.x * dt;
        const moveZ = velocityRef.current.z * dt;

        if (viewMode === 'heatmap') {
          camera.position.x = THREE.MathUtils.clamp(camera.position.x + moveX, -95, 95);
          camera.position.z = THREE.MathUtils.clamp(camera.position.z + moveZ, -95, 110);
        } else {
          const [resolvedX, resolvedZ] = resolvePlayerMovement(
            camera.position.x,
            camera.position.z,
            camera.position.x + moveX,
            camera.position.z + moveZ
          );
          camera.position.x = resolvedX;
          camera.position.z = resolvedZ;
          walkPhaseRef.current += dt * 7.2;
          const bob = Math.sin(walkPhaseRef.current) * 0.032 * Math.min(1, Math.sqrt(speedSq) / maxSpeed);
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, 3.4 + bob, Math.min(1, dt * 6));
        }
      } else if (viewMode === 'normal') {
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 3.4, Math.min(1, dt * 5));
      }
    }

    const now = state.clock.getElapsedTime();
    if (now - lastPoseEmitRef.current > 0.065) {
      lastPoseEmitRef.current = now;
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const yaw = Math.atan2(dir.x, -dir.z);
      onPoseUpdate({ x: camera.position.x, z: camera.position.z, yaw });
    }
  });

  return (
    <PointerLockControls
      ref={controlsRef}
      selector="#fps-lock-trigger"
      enabled={phase === 'explore' && viewMode === 'normal' && !isModalOpen}
      onLock={() => onPointerLockChange(true)}
      onUnlock={() => onPointerLockChange(false)}
    />
  );
};
