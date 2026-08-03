"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  RoundedBox,
  Environment,
  Lightformer,
  ContactShadows,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";
import type { PaletteSwatch, SwatchTexture } from "@/components/sections/PaletteSection";

/**
 * MaterialStage — the sample, actually turned in the light.
 *
 * The library copy promises "turn a sample in the light to feel the
 * difference between brushed and polished, matte and mirror" — this makes
 * that literal. The selected material renders as a beveled slab under a
 * fixed studio light rig; drag rotates it, and the physical response
 * (clearcoat on porcelain, metalness on the finishes, satin on veneer)
 * does the explaining. The photography IS the texture — the same JPEGs
 * from the supplier slabs and graded veneers.
 *
 * Performance: mounted only near viewport, frameloop gated by `active`,
 * dpr clamped, procedural environment (no HDR fetch).
 */

type Props = {
  swatch: PaletteSwatch;
  /** Render loop runs only while true (section near viewport). */
  active: boolean;
};

/** Physical response per surface family. */
function materialParams(t?: SwatchTexture) {
  switch (t) {
    case "marble":
      return { metalness: 0.0, roughness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.1 };
    case "metal-polished":
      return { metalness: 1.0, roughness: 0.09, clearcoat: 0, clearcoatRoughness: 0 };
    case "metal-brushed":
      return { metalness: 1.0, roughness: 0.34, clearcoat: 0, clearcoatRoughness: 0 };
    case "metal-matte":
      return { metalness: 0.85, roughness: 0.55, clearcoat: 0, clearcoatRoughness: 0 };
    case "wood":
      return { metalness: 0.0, roughness: 0.48, clearcoat: 0.18, clearcoatRoughness: 0.42 };
    default:
      return { metalness: 0.0, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.25 };
  }
}

/** Shared drag state written by DOM handlers, read by the frame loop. */
type DragState = {
  targetX: number;
  targetY: number;
  dragging: boolean;
  lastInteraction: number;
};

function Slab({ swatch, drag }: { swatch: PaletteSwatch; drag: React.RefObject<DragState> }) {
  const group = useRef<THREE.Group>(null);
  const params = materialParams(swatch.texture);

  useFrame(({ clock }) => {
    const g = group.current;
    const d = drag.current;
    if (!g || !d) return;
    const t = clock.getElapsedTime();
    // Idle drift fades back in a few seconds after the last touch.
    const sinceTouch = t - d.lastInteraction;
    const idle = d.dragging ? 0 : Math.min(1, Math.max(0, (sinceTouch - 1.5) / 2.5));
    const idleY = Math.sin(t * 0.3) * 0.22 * idle;
    const idleX = Math.sin(t * 0.21 + 1.2) * 0.05 * idle;
    g.rotation.y += (d.targetY + idleY - g.rotation.y) * 0.08;
    g.rotation.x += (d.targetX + idleX - g.rotation.x) * 0.08;
  });

  return (
    <group ref={group}>
      {swatch.image ? (
        <TexturedSlab url={swatch.image} hex={swatch.hex} {...params} />
      ) : (
        <RoundedBox args={[2.3, 3.1, 0.16]} radius={0.035} smoothness={6} castShadow>
          <meshPhysicalMaterial color={swatch.hex} {...params} />
        </RoundedBox>
      )}
    </group>
  );
}

/** Darken a #rrggbb hex — the slab's "body" tone for its cut edges. */
function edgeTone(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = 0.62;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * One clean tile: a box where the front/back faces carry the full photo
 * exactly once (box UVs are 0–1 per face), and the four cut edges get a
 * solid body tone — the way a real slab sample reads. RoundedBox was
 * wrapping one UV set around the whole extrusion and smearing the photo
 * across the bevels.
 */
function TexturedSlab({
  url,
  hex,
  ...params
}: {
  url: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}) {
  const map = useTexture(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 16;
  });
  const edge = useMemo(() => edgeTone(hex), [hex]);

  return (
    <mesh castShadow>
      <boxGeometry args={[2.3, 3.1, 0.12]} />
      {/* material-0..3 — the four cut edges (+x, -x, +y, -y) */}
      {[0, 1, 2, 3].map((i) => (
        <meshPhysicalMaterial
          key={i}
          attach={`material-${i}`}
          color={edge}
          metalness={params.metalness}
          roughness={Math.min(1, params.roughness + 0.3)}
        />
      ))}
      {/* material-4/5 — front and back faces, the photography itself */}
      <meshPhysicalMaterial attach="material-4" map={map} {...params} envMapIntensity={1.15} />
      <meshPhysicalMaterial attach="material-5" map={map} {...params} envMapIntensity={1.15} />
    </mesh>
  );
}

/** Fixed studio rig — one broad key, one warm gold strip, low fill. */
function StudioRig() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={0.9} color="#FFF4E2" />
      <Environment frames={1} resolution={256}>
        {/* Long overhead softbox — the travelling "window streak" that
            reads as polish when the slab turns under it */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FFF8EC"
          position={[0, 5, 2]}
          rotation={[-Math.PI / 2.3, 0, 0]}
          scale={[10, 1.6, 1]}
        />
        {/* Broad soft key, high left */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#F6EFE3"
          position={[-4, 4, 3]}
          rotation={[0, Math.PI / 5, 0]}
          scale={[6, 4, 1]}
        />
        {/* Narrow warm strip, right — the "gold" of the brand */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#E8C07C"
          position={[5, 0.5, 1.5]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[1.2, 6, 1]}
        />
        {/* Cool floor bounce to keep bottom edges legible */}
        <Lightformer
          form="rect"
          intensity={0.5}
          color="#BFC4C9"
          position={[0, -4, 2]}
          rotation={[Math.PI / 2.6, 0, 0]}
          scale={[8, 3, 1]}
        />
      </Environment>
    </>
  );
}

export default function MaterialStage({ swatch, active }: Props) {
  const drag = useRef<DragState>({
    targetX: -0.04,
    targetY: -0.25,
    dragging: false,
    lastInteraction: 0,
  });
  const pointer = useRef({ x: 0, y: 0, down: false });

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    pointer.current = { x: e.clientX, y: e.clientY, down: true };
    drag.current.dragging = true;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointer.current.down) return;
    const dx = e.clientX - pointer.current.x;
    const dy = e.clientY - pointer.current.y;
    pointer.current.x = e.clientX;
    pointer.current.y = e.clientY;
    drag.current.targetY += dx * 0.007;
    drag.current.targetX = THREE.MathUtils.clamp(
      drag.current.targetX + dy * 0.005,
      -0.55,
      0.55
    );
  }
  function endDrag() {
    pointer.current.down = false;
    drag.current.dragging = false;
    drag.current.lastInteraction = performance.now() / 1000;
  }

  return (
    <div
      className="absolute inset-0"
      style={{ touchAction: "pan-y", cursor: "grab" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="img"
      aria-label={`3D preview of ${swatch.name}. Drag to turn it in the light.`}
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.4], fov: 34 }}
        gl={{ powerPreference: "high-performance", alpha: true }}
      >
        <StudioRig />
        <Suspense fallback={null}>
          <Slab swatch={swatch} drag={drag} />
        </Suspense>
        <ContactShadows
          position={[0, -1.9, 0]}
          opacity={0.55}
          scale={7}
          blur={2.6}
          far={3.2}
          resolution={256}
          frames={active ? Infinity : 1}
        />
      </Canvas>
    </div>
  );
}
