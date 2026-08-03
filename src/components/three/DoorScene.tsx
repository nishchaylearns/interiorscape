"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  ContactShadows,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";

/**
 * DoorScene — a full-height walnut door that answers the scroll.
 *
 * The brand narrative runs key → keyhole → handle → threshold; this is the
 * threshold. As the visitor scrolls the passage, the brass lever presses
 * down, the leaf swings away from them, and warm light spills through the
 * opening onto the floor — arriving home, rendered literally.
 * The veneer on the leaf is the studio's actual Walnut Crown sample.
 *
 * Scroll progress arrives via a mutable ref (no re-renders at 60fps); the
 * scene double-smooths it so the swing has the weight of a real door.
 */

export type DoorProgress = { p: number };

// Start fetching the veneer the moment this chunk loads, rather than when
// the mesh first suspends on it. The chunk itself is only imported near the
// viewport, so this costs nothing on pages that never reach the door.
useTexture.preload("/images/materials/wood/walnut-crown.jpg");

type Props = {
  progress: React.RefObject<DoorProgress>;
  active: boolean;
};

const LEAF_W = 1.9;
const LEAF_H = 4.3;
const LEAF_D = 0.09;

function Door({ progress }: { progress: React.RefObject<DoorProgress> }) {
  const hinge = useRef<THREE.Group>(null);
  const lever = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const spill = useRef<THREE.PointLight>(null);
  const smooth = useRef(0);
  const { camera, pointer } = useThree();

  const woodMap = useTexture("/images/materials/wood/walnut-crown.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  useFrame(() => {
    const target = progress.current?.p ?? 0;
    // Enough smoothing to give the leaf mass, not so much that it stops
    // feeling attached to the scroll. At 0.09 the door needed most of a
    // second to catch up, which on a quick scroll read as the door moving
    // by itself after you'd stopped.
    smooth.current += (target - smooth.current) * 0.16;
    const p = smooth.current;

    const open = THREE.MathUtils.smoothstep(p, 0.12, 0.72);
    const press =
      THREE.MathUtils.smoothstep(p, 0.03, 0.13) -
      THREE.MathUtils.smoothstep(p, 0.16, 0.3);

    if (hinge.current) hinge.current.rotation.y = -0.05 - open * 1.42;
    if (lever.current) lever.current.rotation.z = -0.55 * press;
    if (glow.current) glow.current.opacity = 0.04 + open * 0.85;
    if (spill.current) spill.current.intensity = 0.3 + open * 11;

    // Camera: slow dolly through the opening + a breath of mouse parallax.
    camera.position.z = 6.25 - open * 1.05;
    camera.position.x += (0.35 + pointer.x * 0.14 - camera.position.x) * 0.06;
    camera.position.y += (0.12 + pointer.y * 0.08 - camera.position.y) * 0.06;
    camera.lookAt(0, 0, 0);
  });

  const edgeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1E1712",
        roughness: 0.6,
        metalness: 0,
      }),
    []
  );
  const faceMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: woodMap,
        roughness: 0.42,
        metalness: 0,
        clearcoat: 0.22,
        clearcoatRoughness: 0.35,
      }),
    [woodMap]
  );
  // +x, -x, +y, -y, +z (front), -z (back)
  const leafMats = useMemo(
    () => [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat],
    [edgeMat, faceMat]
  );

  return (
    <group position={[0, 0.05, 0]}>
      {/* Frame — jambs + header in near-black timber */}
      <mesh position={[-1.03, 0, -0.02]}>
        <boxGeometry args={[0.16, LEAF_H + 0.3, 0.26]} />
        <meshPhysicalMaterial color="#141010" roughness={0.55} />
      </mesh>
      <mesh position={[1.03, 0, -0.02]}>
        <boxGeometry args={[0.16, LEAF_H + 0.3, 0.26]} />
        <meshPhysicalMaterial color="#141010" roughness={0.55} />
      </mesh>
      <mesh position={[0, (LEAF_H + 0.3) / 2 + 0.07, -0.02]}>
        <boxGeometry args={[2.22, 0.16, 0.26]} />
        <meshPhysicalMaterial color="#141010" roughness={0.55} />
      </mesh>

      {/* Warm spill through the opening */}
      <mesh position={[0, 0, -1.0]}>
        <planeGeometry args={[2.05, LEAF_H + 0.15]} />
        <meshBasicMaterial
          ref={glow}
          color="#FFD9A5"
          transparent
          opacity={0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <pointLight
        ref={spill}
        position={[0.5, 0.3, -1.5]}
        color="#FFC97A"
        intensity={0.3}
        distance={11}
        decay={1.8}
      />

      {/* Hinged leaf — pivot at the left jamb */}
      <group ref={hinge} position={[-0.95, 0, 0]}>
        <mesh position={[LEAF_W / 2, 0, 0]} material={leafMats} castShadow>
          <boxGeometry args={[LEAF_W, LEAF_H, LEAF_D]} />
        </mesh>

        {/* Shadow-gap grooves — the joinery detail */}
        {[0.62, 1.28].map((x) => (
          <mesh key={x} position={[x, 0, LEAF_D / 2 + 0.002]}>
            <boxGeometry args={[0.018, LEAF_H - 0.7, 0.006]} />
            <meshPhysicalMaterial color="#120D09" roughness={0.7} />
          </mesh>
        ))}

        {/* Brass lever — rosette, neck, bar */}
        <group position={[LEAF_W - 0.18, -0.06, LEAF_D / 2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]}>
            <cylinderGeometry args={[0.052, 0.052, 0.018, 32]} />
            <meshPhysicalMaterial color="#C4973A" metalness={1} roughness={0.28} />
          </mesh>
          <group ref={lever} position={[0, 0, 0.05]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.07, 24]} />
              <meshPhysicalMaterial color="#C4973A" metalness={1} roughness={0.24} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.11, 0, 0.035]}>
              <cylinderGeometry args={[0.019, 0.023, 0.27, 24]} />
              <meshPhysicalMaterial color="#C4973A" metalness={1} roughness={0.24} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Floor — catches the warm pool as the door opens */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -LEAF_H / 2 - 0.01, 1]}>
        <planeGeometry args={[26, 18]} />
        <meshStandardMaterial color="#0C0B0A" roughness={0.9} metalness={0} />
      </mesh>
    </group>
  );
}

function Rig() {
  return (
    <>
      <ambientLight intensity={0.16} />
      <directionalLight position={[2.5, 3.5, 5]} intensity={0.4} color="#F1E7D6" />
      <Environment frames={1} resolution={128}>
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#E9E2D4"
          position={[-4, 3.5, 4]}
          rotation={[0, Math.PI / 5, 0]}
          scale={[5, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#E8C07C"
          position={[5, 0, 2]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[1, 5, 1]}
        />
      </Environment>
    </>
  );
}

export default function DoorScene({ progress, active }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0.35, 0.12, 6.25], fov: 36 }}
      gl={{ powerPreference: "high-performance", alpha: true }}
    >
      <Rig />
      <Suspense fallback={null}>
        <Door progress={progress} />
      </Suspense>
      <ContactShadows
        position={[0, -2.16, 0.6]}
        opacity={0.6}
        scale={9}
        blur={2.2}
        far={3.5}
        resolution={256}
        frames={active ? Infinity : 1}
      />
    </Canvas>
  );
}
