"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type Gender = "man" | "woman";

export type Pose = {
  x: number;
  z: number;
  yaw: number;
  moving: boolean;
  phase: number;
};

/*
 * The two visitors are modelled avatars loaded from GLB files in /public/avatars.
 * - He wears a navy hoodie with the hood up, blue jeans and brown leather shoes.
 * - She wears a charcoal blazer over a white shirt, charcoal trousers and black heels.
 * Each file carries "Idle", "Walk" and "Wave" animations; here Idle and Walk are blended
 * by whether the visitor is moving. The models face +z, while the studio's front is -z,
 * so they are turned half a circle.
 */

const MODELS: Record<Gender, string> = { man: "/avatars/man.glb", woman: "/avatars/woman.glb" };
/** Height in the studio, matching the size the earlier visitors stood at. */
const HEIGHT: Record<Gender, number> = { man: 1.0, woman: 0.96 };
/** The pose's phase advances this many radians a second while walking (one stride per 2π). */
const WALK_PHASE_SPEED = 8;

function Avatar({ gender, pose }: { gender: Gender; pose: RefObject<Pose> }) {
  const { scene, animations } = useGLTF(MODELS[gender]);
  const root = useRef<THREE.Group>(null);

  // Each visitor gets its own copy of the model so it can animate on its own.
  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  const scale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(model);
    return HEIGHT[gender] / Math.max(0.01, box.max.y - box.min.y);
  }, [model, gender]);

  // The mixer and its actions are made inside the effect, so a remount (or React's
  // development double-run) always starts from fresh ones.
  const anim = useRef<{ mixer: THREE.AnimationMixer; idle: THREE.AnimationAction | null; walk: THREE.AnimationAction | null } | null>(null);
  useEffect(() => {
    const mixer = new THREE.AnimationMixer(model);
    const clip = (name: string) => THREE.AnimationClip.findByName(animations, name);
    const idleClip = clip("Idle");
    const walkClip = clip("Walk");
    const idle = idleClip ? mixer.clipAction(idleClip) : null;
    const walk = walkClip ? mixer.clipAction(walkClip) : null;
    idle?.play();
    if (walk) {
      // Match the walk cycle to how fast the pose's stride phase advances.
      walk.timeScale = walk.getClip().duration / ((Math.PI * 2) / WALK_PHASE_SPEED);
      walk.setEffectiveWeight(0);
      walk.play();
    }
    anim.current = { mixer, idle, walk };
    return () => {
      anim.current = null;
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    };
  }, [model, animations]);

  const walkWeight = useRef(0);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const current = pose.current;
    if (!root.current || !current) return;
    root.current.position.set(current.x, 0, current.z);
    root.current.rotation.y = current.yaw;

    const a = anim.current;
    if (!a) return;
    // Blend between standing and walking so starts and stops are smooth.
    const target = current.moving ? 1 : 0;
    walkWeight.current += (target - walkWeight.current) * (1 - Math.exp(-10 * dt));
    a.walk?.setEffectiveWeight(walkWeight.current);
    a.idle?.setEffectiveWeight(1 - walkWeight.current);
    a.mixer.update(dt);
  });

  return (
    <group ref={root}>
      {/* Soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.2, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} />
      </mesh>
      <group rotation={[0, Math.PI, 0]} scale={scale}>
        <primitive object={model} />
      </group>
    </group>
  );
}

/** A visitor in the studio. Loads its model without holding up the rest of the scene. */
export function Visitor({ gender, pose }: { gender: Gender; pose: RefObject<Pose> }) {
  return (
    <Suspense fallback={null}>
      <Avatar gender={gender} pose={pose} />
    </Suspense>
  );
}

useGLTF.preload(MODELS.man);
useGLTF.preload(MODELS.woman);
