'use client';

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
  ContactShadows,
  Float,
  Html,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ARCHITECTURAL_HOTSPOTS,
  SPECIALTY_CASES,
  type CameraZoneId,
  type Lang,
  type SpecialtyId,
} from '@/lib/clinicData';

export interface ClinicScene3DProps {
  lang: Lang;
  scrollProgress: number;
  activeZoneOverride: CameraZoneId | null;
  activeSpecialty: SpecialtyId;
  isCaseLabFocused: boolean;
  pure3dMode: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onOpenVideo: (youtubeId: string) => void;
}

/* -------------------------------------------------------------------------- */
/* Procedural PBR Architectural Textures (100% Local, Zero Broken URLs)       */
/* -------------------------------------------------------------------------- */

function useClinicTextures() {
  return useMemo(() => {
    if (typeof document === 'undefined') {
      return { walnut: null, travertine: null, art1: null, art2: null };
    }

    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d')!;
    wCtx.fillStyle = '#462f20';
    wCtx.fillRect(0, 0, 512, 512);

    const plankCols = 8;
    const plankW = 512 / plankCols;
    for (let c = 0; c < plankCols; c++) {
      const x = c * plankW;
      wCtx.fillStyle = c % 2 === 0 ? '#4d3423' : '#3d281a';
      wCtx.fillRect(x, 0, plankW - 1.5, 512);

      for (let g = 0; g < 26; g++) {
        wCtx.fillStyle =
          g % 2 === 0 ? 'rgba(98, 68, 46, 0.24)' : 'rgba(34, 20, 12, 0.22)';
        const gx = x + ((g * 7) % (plankW - 4));
        wCtx.fillRect(gx, 0, 1.5, 512);
      }
      const jointY = ((c * 137) % 380) + 60;
      wCtx.fillStyle = 'rgba(24, 14, 8, 0.55)';
      wCtx.fillRect(x, jointY, plankW, 2);
    }
    const walnut = new THREE.CanvasTexture(wCanvas);
    walnut.wrapS = THREE.RepeatWrapping;
    walnut.wrapT = THREE.RepeatWrapping;
    walnut.repeat.set(5, 14);
    walnut.colorSpace = THREE.SRGBColorSpace;

    const tCanvas = document.createElement('canvas');
    tCanvas.width = 256;
    tCanvas.height = 256;
    const tCtx = tCanvas.getContext('2d')!;
    tCtx.fillStyle = '#f3ede2';
    tCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      tCtx.fillStyle =
        i % 2 === 0 ? 'rgba(222, 211, 193, 0.28)' : 'rgba(255, 252, 246, 0.3)';
      tCtx.fillRect(0, (i * 19) % 256, 256, 2 + (i % 4));
    }
    const travertine = new THREE.CanvasTexture(tCanvas);
    travertine.wrapS = THREE.RepeatWrapping;
    travertine.wrapT = THREE.RepeatWrapping;
    travertine.repeat.set(3, 2);
    travertine.colorSpace = THREE.SRGBColorSpace;

    const makeArt = (palette: [string, string, string, string]) => {
      const aCanvas = document.createElement('canvas');
      aCanvas.width = 256;
      aCanvas.height = 320;
      const ctx = aCanvas.getContext('2d')!;
      const grad = ctx.createLinearGradient(0, 0, 256, 320);
      grad.addColorStop(0, palette[0]);
      grad.addColorStop(0.55, palette[1]);
      grad.addColorStop(1, palette[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 320);

      ctx.fillStyle = palette[3];
      for (let b = 0; b < 14; b++) {
        ctx.globalAlpha = 0.22 + (b % 3) * 0.12;
        ctx.fillRect(22 + b * 15, 35 + ((b * 29) % 160), 10, 95);
      }
      const tex = new THREE.CanvasTexture(aCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const art1 = makeArt(['#e9e4da', '#6e98ad', '#1d3c52', '#d4b475']);
    const art2 = makeArt(['#f4efe6', '#9dbbc8', '#2a546d', '#c9a461']);

    return { walnut, travertine, art1, art2 };
  }, []);
}

/* -------------------------------------------------------------------------- */
/* Directly Draggable 3D Ceramic Tooth, Custom Abutment & Titanium Implant    */
/* -------------------------------------------------------------------------- */

function ProsthodonticHologram3D({
  activeSpecialty,
  lang,
  isCaseLabFocused,
  onSetDraggingItem,
}: {
  activeSpecialty: SpecialtyId;
  lang: Lang;
  isCaseLabFocused: boolean;
  onSetDraggingItem: (dragging: boolean) => void;
}) {
  const rootGroup = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const abutmentRef = useRef<THREE.Mesh>(null);
  const implantRef = useRef<THREE.Group>(null);
  const veneerShellRef = useRef<THREE.Mesh>(null);
  const alignerShellRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);
  const isDragging = useRef(false);
  const lastPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const userRotOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hovered) {
      document.body.style.cursor = isDragging.current ? 'grabbing' : 'grab';
    } else if (!isDragging.current) {
      document.body.style.cursor = '';
    }
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const specConfig = useMemo(
    () =>
      SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
      SPECIALTY_CASES[0],
    [activeSpecialty]
  );

  const { crownGeo, implantBodyGeo, abutmentGeo, veneerGeo } = useMemo(() => {
    const crownPts = [
      new THREE.Vector2(0.0, -0.26),
      new THREE.Vector2(0.19, -0.25),
      new THREE.Vector2(0.26, -0.14),
      new THREE.Vector2(0.31, 0.04),
      new THREE.Vector2(0.3, 0.2),
      new THREE.Vector2(0.23, 0.31),
      new THREE.Vector2(0.11, 0.34),
      new THREE.Vector2(0.0, 0.27),
    ];
    const cGeo = new THREE.LatheGeometry(crownPts, 48);
    cGeo.computeVertexNormals();

    const abutPts = [
      new THREE.Vector2(0.0, -0.22),
      new THREE.Vector2(0.09, -0.22),
      new THREE.Vector2(0.11, -0.08),
      new THREE.Vector2(0.18, 0.02),
      new THREE.Vector2(0.14, 0.18),
      new THREE.Vector2(0.0, 0.18),
    ];
    const aGeo = new THREE.LatheGeometry(abutPts, 40);
    aGeo.computeVertexNormals();

    const impPts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.065, -0.42),
      new THREE.Vector2(0.095, -0.26),
      new THREE.Vector2(0.115, -0.06),
      new THREE.Vector2(0.125, 0.12),
      new THREE.Vector2(0.0, 0.12),
    ];
    const iGeo = new THREE.LatheGeometry(impPts, 40);
    iGeo.computeVertexNormals();

    const vGeo = new THREE.CylinderGeometry(
      0.325,
      0.285,
      0.52,
      36,
      1,
      true,
      -Math.PI * 0.34,
      Math.PI * 0.68
    );
    vGeo.computeVertexNormals();

    return {
      crownGeo: cGeo,
      abutmentGeo: aGeo,
      implantBodyGeo: iGeo,
      veneerGeo: vGeo,
    };
  }, []);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (
      e.target as Element & { setPointerCapture?: (id: number) => void }
    )?.setPointerCapture?.(e.pointerId);
    isDragging.current = true;
    onSetDraggingItem(true);
    lastPointer.current = { x: e.clientX, y: e.clientY };
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'grabbing';
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    userRotOffset.current.y += dx * 0.012;
    userRotOffset.current.x = THREE.MathUtils.clamp(
      userRotOffset.current.x + dy * 0.008,
      -0.65,
      0.65
    );
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    isDragging.current = false;
    onSetDraggingItem(false);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'grab' : '';
    }
  };

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const speed = specConfig.hologramMode === 'calm' ? 0.32 : 0.55;

    if (rootGroup.current) {
      if (!isDragging.current) {
        userRotOffset.current.y += delta * speed;
        userRotOffset.current.x = THREE.MathUtils.lerp(
          userRotOffset.current.x,
          0,
          delta * 2.2
        );
      }
      rootGroup.current.rotation.y = userRotOffset.current.y;
      rootGroup.current.rotation.x = userRotOffset.current.x;
      rootGroup.current.position.y = Math.sin(t * 1.4) * 0.03;

      const targetScale = hovered ? 1.07 : 1.0;
      rootGroup.current.scale.setScalar(
        THREE.MathUtils.lerp(rootGroup.current.scale.x, targetScale, delta * 6)
      );
    }

    const mode = specConfig.hologramMode;
    const targetCrownY =
      mode === 'implant' ? 0.46 : mode === 'reconstruct' ? 0.35 : 0.22;
    const targetAbutY =
      mode === 'implant' ? 0.02 : mode === 'reconstruct' ? -0.02 : 0.0;
    const targetImpY =
      mode === 'implant' ? -0.36 : mode === 'reconstruct' ? -0.29 : -0.22;

    if (crownRef.current) {
      crownRef.current.position.y = THREE.MathUtils.lerp(
        crownRef.current.position.y,
        targetCrownY,
        delta * 4.5
      );
    }
    if (abutmentRef.current) {
      abutmentRef.current.position.y = THREE.MathUtils.lerp(
        abutmentRef.current.position.y,
        targetAbutY,
        delta * 4.5
      );
    }
    if (implantRef.current) {
      implantRef.current.position.y = THREE.MathUtils.lerp(
        implantRef.current.position.y,
        targetImpY,
        delta * 4.5
      );
    }

    if (veneerShellRef.current) {
      const vOffset = mode === 'veneer' ? 0.15 + Math.sin(t * 2) * 0.03 : 0.01;
      const vScale = mode === 'veneer' ? 1 : 0.001;
      veneerShellRef.current.position.z = THREE.MathUtils.lerp(
        veneerShellRef.current.position.z,
        vOffset,
        delta * 5
      );
      veneerShellRef.current.scale.setScalar(
        THREE.MathUtils.lerp(veneerShellRef.current.scale.x, vScale, delta * 6)
      );
    }

    if (alignerShellRef.current) {
      const aScale = mode === 'aligner' ? 1.1 : 0.001;
      alignerShellRef.current.scale.setScalar(
        THREE.MathUtils.lerp(alignerShellRef.current.scale.x, aScale, delta * 6)
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.45;
      ring1Ref.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.7) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.35;
      ring2Ref.current.rotation.y = Math.cos(t * 0.6) * 0.2;
    }
  });

  return (
    <group position={[1.72, 1.36, -4.15]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <sphereGeometry args={[0.88, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group rotation={[0, -0.32, 0]}>
        <RoundedBox args={[1.45, 1.72, 0.035]} radius={0.05} smoothness={4}>
          <meshPhysicalMaterial
            color="#d8e8f8"
            transparent
            opacity={hovered ? 0.3 : 0.22}
            roughness={0.08}
            metalness={0.1}
            transmission={0.65}
            thickness={0.4}
          />
        </RoundedBox>
        <mesh position={[0, 0.85, 0.02]}>
          <boxGeometry args={[1.38, 0.018, 0.02]} />
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.85, 0.02]}>
          <boxGeometry args={[1.38, 0.018, 0.02]} />
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
      </group>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.56, 0.006, 16, 72]} />
        <meshStandardMaterial
          color={specConfig.accentHex}
          emissive={specConfig.accentHex}
          emissiveIntensity={hovered ? 1.0 : 0.65}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[0.46, 0.004, 16, 64]} />
        <meshStandardMaterial
          color="#f5eedc"
          emissive="#dcc18d"
          emissiveIntensity={0.35}
          transparent
          opacity={0.75}
        />
      </mesh>

      <group ref={rootGroup}>
        <group ref={crownRef} position={[0, 0.24, 0]}>
          <mesh geometry={crownGeo} castShadow>
            <meshPhysicalMaterial
              color="#fcf9f2"
              roughness={0.13}
              metalness={0.02}
              transmission={0.34}
              thickness={1.1}
              ior={1.52}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          {[
            [0.11, 0.28, 0.1],
            [-0.11, 0.28, 0.1],
            [0.1, 0.27, -0.1],
            [-0.1, 0.27, -0.1],
          ].map(([cx, cy, cz], idx) => (
            <mesh key={idx} position={[cx, cy, cz]} scale={[1, 0.72, 1]}>
              <sphereGeometry args={[0.135, 24, 24]} />
              <meshPhysicalMaterial
                color="#fdfbf6"
                roughness={0.12}
                transmission={0.32}
                thickness={0.9}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
          ))}

          <mesh
            ref={veneerShellRef}
            geometry={veneerGeo}
            position={[0, 0.04, 0.02]}
            scale={0.001}
          >
            <meshPhysicalMaterial
              color="#fffdf9"
              emissive="#f5eedc"
              emissiveIntensity={0.24}
              roughness={0.06}
              transmission={0.48}
              thickness={0.5}
              clearcoat={1}
            />
          </mesh>

          <mesh
            ref={alignerShellRef}
            geometry={crownGeo}
            position={[0, 0.02, 0]}
            scale={0.001}
          >
            <meshPhysicalMaterial
              color="#d1fae5"
              transparent
              opacity={0.45}
              roughness={0.05}
              transmission={0.86}
              thickness={0.35}
              ior={1.48}
              clearcoat={1}
            />
          </mesh>
        </group>

        <mesh ref={abutmentRef} geometry={abutmentGeo} position={[0, 0, 0]}>
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>

        <group ref={implantRef} position={[0, -0.24, 0]}>
          <mesh geometry={implantBodyGeo}>
            <meshStandardMaterial
              color="#9aa6b2"
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          {[-0.34, -0.27, -0.2, -0.13, -0.06, 0.01, 0.07].map((ty, idx) => (
            <mesh
              key={idx}
              position={[0, ty, 0]}
              rotation={[Math.PI / 2 + 0.08, 0, 0]}
            >
              <torusGeometry args={[0.095 + idx * 0.004, 0.011, 12, 32]} />
              <meshStandardMaterial
                color="#b8c2cc"
                metalness={0.94}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Constant Screen-Space Size Drag Hint (NO distanceFactor / NO transform) */}
      {isCaseLabFocused && (
        <Html
          position={[0, -0.94, 0]}
          center
          zIndexRange={[12, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full border border-amber-200/30 bg-slate-950/65 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-champagne-100 backdrop-blur-md">
            {lang === 'en'
              ? '↻ Drag 3D Implant to Inspect'
              : '↻ Arrastre el Implante 3D'}
          </div>
        </Html>
      )}

      <pointLight
        position={[0, -0.5, 0.3]}
        intensity={hovered ? 1.25 : 0.9}
        distance={2.8}
        color={specConfig.accentHex}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Constant-Size Screen-Space 3D Hotspots (24px Crisp Dots, Zero Zoom Blowup) */
/* -------------------------------------------------------------------------- */

function ArchitecturalHotspots({
  lang,
  activeHotspotId,
  onSelectHotspot,
}: {
  lang: Lang;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
}) {
  return (
    <>
      {ARCHITECTURAL_HOTSPOTS.map((spot) => {
        const isOpen = activeHotspotId === spot.id;
        return (
          <Html
            key={spot.id}
            position={spot.position}
            center
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(isOpen ? null : spot.id);
              }}
              aria-label={lang === 'en' ? spot.titleEn : spot.titleEs}
              title={lang === 'en' ? spot.titleEn : spot.titleEs}
              className={`hotspot-ring relative flex h-6 w-6 items-center justify-center rounded-full border transition-transform ${
                isOpen
                  ? 'scale-110 border-amber-200 bg-champagne-400 text-slate-950 shadow-md'
                  : 'border-amber-200/80 bg-slate-950/70 text-champagne-200 backdrop-blur-sm hover:scale-110 hover:bg-champagne-400 hover:text-slate-950'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
            </button>
          </Html>
        );
      })}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Sculpted Curved Ergonomic Dental Chair                                     */
/* -------------------------------------------------------------------------- */

function SculptedDentalChair({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const armCurve = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.25, -0.35),
      new THREE.Vector3(0, 0.42, -0.15),
      new THREE.Vector3(0, 0.4, 0.25),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.032, 16, false);
  }, []);

  const lightArmCurve = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.1, -0.35),
      new THREE.Vector3(-0.62, 1.15, -0.3),
      new THREE.Vector3(-0.25, 1.65, -0.05),
      new THREE.Vector3(0.0, 1.52, 0.22),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.026, 16, false);
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.04, -0.05]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.44, 0.08, 36]} />
        <meshPhysicalMaterial
          color="#f4f1ea"
          roughness={0.22}
          clearcoat={0.6}
        />
      </mesh>
      <mesh position={[0, 0.26, -0.08]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.42, 32]} />
        <meshPhysicalMaterial
          color="#efebe2"
          roughness={0.25}
          clearcoat={0.5}
        />
      </mesh>

      <RoundedBox
        args={[0.58, 0.11, 0.68]}
        radius={0.052}
        smoothness={6}
        position={[0, 0.48, 0.12]}
        rotation={[-0.06, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
          clearcoatRoughness={0.4}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.52, 0.095, 0.56]}
        radius={0.045}
        smoothness={6}
        position={[0, 0.36, 0.66]}
        rotation={[0.38, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.62, 0.72, 0.11]}
        radius={0.054}
        smoothness={6}
        position={[0, 0.78, -0.34]}
        rotation={[-0.52, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.28, 0.22, 0.09]}
        radius={0.045}
        smoothness={6}
        position={[0, 1.15, -0.58]}
        rotation={[-0.42, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#cfc2b0"
          roughness={0.35}
          clearcoat={0.18}
        />
      </RoundedBox>

      <mesh geometry={armCurve} position={[0.32, 0.3, 0]}>
        <meshStandardMaterial color="#dfd9ce" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh geometry={armCurve} position={[-0.32, 0.3, 0]}>
        <meshStandardMaterial color="#dfd9ce" roughness={0.3} metalness={0.2} />
      </mesh>

      <mesh geometry={lightArmCurve} position={[0, 0.35, 0]}>
        <meshStandardMaterial
          color="#f2efe9"
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>
      <group position={[0, 1.84, 0.22]} rotation={[0.55, 0, 0]}>
        <RoundedBox args={[0.32, 0.06, 0.2]} radius={0.028} smoothness={4}>
          <meshStandardMaterial
            color="#f7f5f0"
            roughness={0.2}
            metalness={0.15}
          />
        </RoundedBox>
        <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 0.13]} />
          <meshBasicMaterial color="#fffaf0" />
        </mesh>
      </group>

      <group position={[-0.78, 0, -0.18]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.24, 0.26, 0.04, 24]} />
          <meshStandardMaterial
            color="#9aa3ad"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.42, 16]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.48, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.21, 28, 20]} />
          <meshPhysicalMaterial color="#c6b7a4" roughness={0.38} />
        </mesh>
      </group>
    </group>
  );
}

function OrchidArrangement({
  position,
}: {
  position: [number, number, number];
}) {
  const stemCurve = useMemo(() => {
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0.03, 0.34, 0.02),
        new THREE.Vector3(-0.02, 0.5, 0.05),
        new THREE.Vector3(-0.08, 0.58, 0.08),
      ]),
      20,
      0.008,
      10,
      false
    );
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.09, 0.065, 0.18, 24]} />
        <meshPhysicalMaterial
          color="#f7f3eb"
          roughness={0.18}
          clearcoat={0.7}
        />
      </mesh>
      <mesh geometry={stemCurve}>
        <meshStandardMaterial color="#3f6244" roughness={0.6} />
      </mesh>
      {[
        [-0.03, 0.51, 0.06],
        [-0.06, 0.56, 0.08],
        [-0.09, 0.59, 0.09],
      ].map(([bx, by, bz], i) => (
        <mesh key={i} position={[bx, by, bz]} scale={[1.2, 0.9, 0.5]}>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Full 3-Zone Architectural Interior Walkthrough                             */
/* -------------------------------------------------------------------------- */

function Suite116Architecture({
  activeSpecialty,
  lang,
  scrollProgress,
  isCaseLabFocused,
  activeHotspotId,
  onSelectHotspot,
  onOpenVideo,
  onSetDraggingItem,
}: {
  activeSpecialty: SpecialtyId;
  lang: Lang;
  scrollProgress: number;
  isCaseLabFocused: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onOpenVideo: (youtubeId: string) => void;
  onSetDraggingItem: (dragging: boolean) => void;
}) {
  const { walnut, travertine, art1, art2 } = useClinicTextures();
  const isCalm = activeSpecialty === 'sedation';

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -4.5]}
        receiveShadow
        onClick={() => onSelectHotspot(null)}
      >
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial
          map={walnut}
          color="#694b36"
          roughness={0.36}
          metalness={0.05}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.05, -4.5]}>
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial color="#f6f2ea" roughness={0.85} />
      </mesh>
      {[3.8, 0.8, -3.6, -7.2, -11.4].map((cz, idx) => (
        <mesh
          key={idx}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0.3, 3.03, cz]}
        >
          <planeGeometry args={[1.8, 1.3]} />
          <meshBasicMaterial color={isCalm ? '#ffedd5' : '#fffaf0'} />
        </mesh>
      ))}

      <mesh position={[-4.2, 1.52, -4.5]} receiveShadow>
        <boxGeometry args={[0.2, 3.1, 26]} />
        <meshStandardMaterial
          map={travertine}
          color="#efe9dd"
          roughness={0.78}
        />
      </mesh>
      <mesh position={[4.2, 1.52, -4.5]} receiveShadow>
        <boxGeometry args={[0.2, 3.1, 26]} />
        <meshStandardMaterial
          map={travertine}
          color="#efe9dd"
          roughness={0.78}
        />
      </mesh>

      <mesh position={[-4.08, 0.06, -4.5]}>
        <boxGeometry args={[0.04, 0.12, 26]} />
        <meshStandardMaterial color="#fbf9f5" roughness={0.4} />
      </mesh>
      <mesh position={[4.08, 0.06, -4.5]}>
        <boxGeometry args={[0.04, 0.12, 26]} />
        <meshStandardMaterial color="#fbf9f5" roughness={0.4} />
      </mesh>

      {/* ZONE 1: South Miami Boutique Reception & Glass Entry */}
      <group position={[0, 0, 2.2]}>
        <RoundedBox
          args={[3.9, 2.85, 0.24]}
          radius={0.04}
          smoothness={4}
          position={[1.55, 1.44, -0.9]}
          receiveShadow
        >
          <meshStandardMaterial color="#182e4c" roughness={0.55} />
        </RoundedBox>

        {/* White Framed Reception Screen / Window on Navy Wall with Clickable CBS Feature Cue */}
        <RoundedBox
          args={[1.95, 0.86, 0.28]}
          radius={0.02}
          smoothness={3}
          position={[1.55, 1.58, -0.89]}
        >
          <meshStandardMaterial color="#fbf9f5" roughness={0.3} />
        </RoundedBox>
        <mesh
          position={[1.55, 1.58, -0.88]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenVideo('-6y7QPxJXUQ');
          }}
        >
          <boxGeometry args={[1.76, 0.68, 0.3]} />
          <meshPhysicalMaterial
            color="#d8e9f8"
            emissive="#1e3a5f"
            emissiveIntensity={0.28}
            roughness={0.08}
            transmission={0.62}
            thickness={0.25}
          />
        </mesh>

        {/* Constant Screen-Space Reception Wall Screen Cue (Visible in Reception Zone) */}
        {scrollProgress < 0.22 && (
          <Html position={[1.55, 1.58, -0.72]} center zIndexRange={[14, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenVideo('-6y7QPxJXUQ');
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200/50 bg-slate-950/70 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-champagne-100 shadow-md backdrop-blur-md transition hover:scale-105 hover:border-amber-200 hover:bg-champagne-400 hover:text-slate-950"
            >
              <span>▶</span>
              <span>
                {lang === 'en'
                  ? 'CBS Sunday Morning · Watch Dr. Barsky'
                  : 'CBS Sunday Morning · Ver al Dr. Barsky'}
              </span>
            </button>
          </Html>
        )}

        <RoundedBox
          args={[0.52, 0.34, 0.03]}
          radius={0.01}
          position={[-0.08, 1.62, -0.77]}
        >
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.86}
            roughness={0.24}
          />
        </RoundedBox>

        <group position={[1.55, 0, 0.35]}>
          <RoundedBox
            args={[2.35, 1.04, 0.68]}
            radius={0.06}
            smoothness={5}
            position={[0, 0.52, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={travertine}
              color="#f6f1e7"
              roughness={0.28}
            />
          </RoundedBox>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[2.22, 0.12, 0.58]} />
            <meshStandardMaterial color="#251d1a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.92, 0.345]}>
            <boxGeometry args={[2.1, 0.022, 0.015]} />
            <meshStandardMaterial
              color="#d4b475"
              metalness={0.88}
              roughness={0.2}
            />
          </mesh>
          <OrchidArrangement position={[0.78, 1.04, 0.05]} />
        </group>

        {[1.65, 2.65].map((lz, idx) => (
          <group
            key={idx}
            position={[3.35, 0, lz]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <RoundedBox
              args={[0.72, 0.36, 0.68]}
              radius={0.07}
              smoothness={5}
              position={[0, 0.32, 0]}
              castShadow
            >
              <meshStandardMaterial color="#9aa0a8" roughness={0.68} />
            </RoundedBox>
            <RoundedBox
              args={[0.72, 0.52, 0.14]}
              radius={0.06}
              smoothness={5}
              position={[0, 0.64, -0.27]}
              rotation={[-0.12, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color="#a3a9b2" roughness={0.65} />
            </RoundedBox>
          </group>
        ))}

        <group position={[-4.06, 1.65, 1.1]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 1.48, 0.04]} />
            <meshStandardMaterial
              color="#cbb07a"
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[1.06, 1.36]} />
            <meshStandardMaterial map={art1} roughness={0.45} />
          </mesh>
        </group>

        <group position={[-2.65, 1.45, -0.9]}>
          <mesh>
            <boxGeometry args={[1.25, 2.75, 0.06]} />
            <meshPhysicalMaterial
              color="#eef5f9"
              roughness={0.15}
              transmission={0.76}
              thickness={0.3}
            />
          </mesh>
        </group>
      </group>

      {/* ZONE 2: Prosthodontic Precision Suite & Smile Lab */}
      <group position={[0, 0, -4.2]}>
        <group position={[0.45, 0, -2.15]}>
          <RoundedBox
            args={[3.3, 0.88, 0.62]}
            radius={0.02}
            position={[0, 0.44, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#241c19" roughness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[3.36, 0.05, 0.66]}
            radius={0.012}
            position={[0, 0.89, 0]}
          >
            <meshPhysicalMaterial
              color="#f9f7f2"
              roughness={0.15}
              clearcoat={0.6}
            />
          </RoundedBox>
          <RoundedBox
            args={[3.3, 0.78, 0.38]}
            radius={0.02}
            position={[0, 2.15, -0.11]}
            castShadow
          >
            <meshStandardMaterial color="#28201c" roughness={0.44} />
          </RoundedBox>
          {[-1.1, -0.38, 0.38, 1.1].map((hx, idx) => (
            <mesh key={idx} position={[hx, 1.9, 0.09]}>
              <cylinderGeometry args={[0.008, 0.008, 0.16, 12]} />
              <meshStandardMaterial
                color="#d4d8dd"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {[2.75, 3.55].map((az, idx) => (
          <group
            key={idx}
            position={[4.06, 1.72, -az + 2.5]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <mesh>
              <boxGeometry args={[0.66, 0.82, 0.03]} />
              <meshStandardMaterial color="#e5e0d5" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.54, 0.7]} />
              <meshStandardMaterial map={art2} roughness={0.4} />
            </mesh>
          </group>
        ))}

        <SculptedDentalChair position={[0.35, 0, 0.15]} rotationY={0.28} />

        <group position={[-2.95, 0, -0.65]}>
          <RoundedBox
            args={[1.8, 2.75, 0.08]}
            radius={0.02}
            position={[0, 1.38, 1.15]}
          >
            <meshPhysicalMaterial
              color="#edf4f8"
              roughness={0.14}
              transmission={0.74}
              thickness={0.25}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.42, 2.1, 1.35]}
            radius={0.02}
            position={[-0.85, 1.08, 0]}
          >
            <meshStandardMaterial color="#231c19" roughness={0.48} />
          </RoundedBox>
          {[0.65, 1.05, 1.45, 1.85].map((sy, idx) => (
            <group key={idx} position={[-0.75, sy, 0]}>
              <mesh>
                <boxGeometry args={[0.28, 0.025, 1.2]} />
                <meshStandardMaterial
                  color="#f5eedc"
                  emissive="#fff3d6"
                  emissiveIntensity={0.25}
                />
              </mesh>
              {[-0.36, 0, 0.36].map((mz, mIdx) => (
                <mesh
                  key={mz + mIdx}
                  position={[0.04, 0.05, mz]}
                  rotation={[Math.PI / 2, 0, Math.PI / 2]}
                >
                  <torusGeometry args={[0.065, 0.024, 12, 20, Math.PI]} />
                  <meshStandardMaterial color="#fbf8f1" roughness={0.25} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      <ProsthodonticHologram3D
        activeSpecialty={activeSpecialty}
        lang={lang}
        isCaseLabFocused={isCaseLabFocused}
        onSetDraggingItem={onSetDraggingItem}
      />

      {/* ZONE 3: Private Consultation & Smile Design Lounge */}
      <group position={[0, 0, -11.2]}>
        <mesh position={[0, 1.52, -2.85]} receiveShadow>
          <boxGeometry args={[8.4, 3.1, 0.2]} />
          <meshStandardMaterial
            map={travertine}
            color="#eee7da"
            roughness={0.75}
          />
        </mesh>
        <group position={[-1.45, 1.55, -2.73]}>
          <mesh>
            <planeGeometry args={[2.5, 2.25]} />
            <meshBasicMaterial color="#dcebd8" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[2.5, 2.25]} />
            <meshPhysicalMaterial
              color="#fffcf5"
              transparent
              opacity={0.45}
              roughness={0.4}
            />
          </mesh>
          <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.05}>
            <group position={[-0.4, -0.3, -0.05]}>
              <mesh position={[0, 0.2, 0]} scale={[1.4, 2.1, 0.2]}>
                <sphereGeometry args={[0.38, 16, 16]} />
                <meshBasicMaterial color="#6a8f6b" />
              </mesh>
              <mesh position={[0.75, 0.4, 0]} scale={[1.2, 1.8, 0.2]}>
                <sphereGeometry args={[0.34, 16, 16]} />
                <meshBasicMaterial color="#7da37e" />
              </mesh>
            </group>
          </Float>
        </group>

        {[
          [0.95, 1.95],
          [1.62, 1.95],
          [2.29, 1.95],
          [1.28, 1.32],
          [1.95, 1.32],
        ].map(([dx, dy], idx) => (
          <group key={idx} position={[dx, dy, -2.73]}>
            <mesh>
              <boxGeometry args={[0.5, 0.42, 0.025]} />
              <meshStandardMaterial
                color="#cbb07a"
                metalness={0.72}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.42, 0.34]} />
              <meshStandardMaterial color="#fbf8f0" roughness={0.5} />
            </mesh>
          </group>
        ))}

        <group position={[0.45, 0, -0.85]} rotation={[0, -0.22, 0]}>
          <RoundedBox
            args={[2.15, 0.055, 0.88]}
            radius={0.024}
            smoothness={5}
            position={[0, 0.76, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#fbfaf7"
              roughness={0.1}
              clearcoat={0.9}
            />
          </RoundedBox>
          {[-0.88, 0.88].map((lx, i) => (
            <RoundedBox
              key={i}
              args={[0.07, 0.74, 0.72]}
              radius={0.015}
              position={[lx, 0.37, 0]}
            >
              <meshStandardMaterial
                color="#d6d3cd"
                metalness={0.55}
                roughness={0.3}
              />
            </RoundedBox>
          ))}
          <OrchidArrangement position={[-0.72, 0.79, -0.18]} />
        </group>

        {[-0.15, 0.82].map((cx, idx) => (
          <group
            key={idx}
            position={[cx, 0, 0.25]}
            rotation={[0, Math.PI - 0.22, 0]}
          >
            <RoundedBox
              args={[0.58, 0.09, 0.54]}
              radius={0.04}
              position={[0, 0.44, 0]}
              castShadow
            >
              <meshStandardMaterial color="#3b424c" roughness={0.65} />
            </RoundedBox>
            <RoundedBox
              args={[0.58, 0.44, 0.09]}
              radius={0.04}
              position={[0, 0.68, -0.23]}
              rotation={[-0.14, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color="#3b424c" roughness={0.65} />
            </RoundedBox>
            {[-0.28, 0.28].map((ax, aIdx) => (
              <RoundedBox
                key={aIdx}
                args={[0.045, 0.035, 0.46]}
                radius={0.012}
                position={[ax, 0.58, -0.02]}
              >
                <meshStandardMaterial color="#5c3d28" roughness={0.4} />
              </RoundedBox>
            ))}
          </group>
        ))}
      </group>

      {/* Constant 24px Screen-Space 3D Hotspots (Tooltip rendered in fixed bottom-right toast) */}
      <ArchitecturalHotspots
        lang={lang}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Camera Rig                                                     */
/* -------------------------------------------------------------------------- */

const ZONE_WAYPOINTS: Record<
  CameraZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  reception: {
    pos: [-1.45, 1.56, 5.25],
    target: [1.55, 1.34, 1.85],
  },
  suite: {
    pos: [-1.35, 1.6, -1.55],
    target: [1.38, 1.28, -4.15],
  },
  lab: {
    pos: [0.85, 1.58, -2.15],
    target: [-2.85, 1.32, -4.75],
  },
  consultation: {
    pos: [1.45, 1.56, -7.85],
    target: [-0.55, 1.28, -11.85],
  },
};

function CameraRig({
  scrollProgress,
  activeZoneOverride,
  activeSpecialty,
  isCaseLabFocused,
  pure3dMode,
  activeHotspotId,
  isDraggingItem,
}: ClinicScene3DProps & {
  isDraggingItem: boolean;
}) {
  const { camera, size, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const currentPos = useRef(new THREE.Vector3(-1.45, 1.56, 5.25));
  const currentTarget = useRef(new THREE.Vector3(1.55, 1.34, 1.85));

  const mouseNorm = useRef({ x: 0, y: 0 });
  const isCanvasDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const dragLookOffset = useRef({ yaw: 0, pitch: 0 });

  const isMobile = size.width < 768;

  useEffect(() => {
    const dom = gl.domElement;

    const onMove = (ev: PointerEvent) => {
      mouseNorm.current.x = (ev.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.current.y = -(ev.clientY / window.innerHeight) * 2 + 1;

      if (isCanvasDragging.current && !pure3dMode && !isDraggingItem) {
        const dx = ev.clientX - dragStart.current.x;
        const dy = ev.clientY - dragStart.current.y;
        dragStart.current = { x: ev.clientX, y: ev.clientY };
        dragLookOffset.current.yaw = THREE.MathUtils.clamp(
          dragLookOffset.current.yaw - dx * 0.0032,
          -0.65,
          0.65
        );
        dragLookOffset.current.pitch = THREE.MathUtils.clamp(
          dragLookOffset.current.pitch + dy * 0.0024,
          -0.35,
          0.35
        );
      }
    };

    const onDown = (ev: PointerEvent) => {
      if (pure3dMode || isDraggingItem) return;
      isCanvasDragging.current = true;
      dragStart.current = { x: ev.clientX, y: ev.clientY };
    };

    const onUp = () => {
      isCanvasDragging.current = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [gl, pure3dMode, isDraggingItem]);

  useEffect(() => {
    if (pure3dMode && controlsRef.current) {
      const zone = activeZoneOverride ?? 'reception';
      const wp = ZONE_WAYPOINTS[zone];
      camera.position.set(wp.pos[0], wp.pos[1], wp.pos[2]);
      controlsRef.current.target.set(wp.target[0], wp.target[1], wp.target[2]);
      controlsRef.current.update();
    }
  }, [pure3dMode, activeZoneOverride, camera]);

  useFrame((_, delta) => {
    if (pure3dMode) {
      controlsRef.current?.update();
      return;
    }

    if (!isCanvasDragging.current) {
      dragLookOffset.current.yaw = THREE.MathUtils.lerp(
        dragLookOffset.current.yaw,
        0,
        delta * 1.8
      );
      dragLookOffset.current.pitch = THREE.MathUtils.lerp(
        dragLookOffset.current.pitch,
        0,
        delta * 1.8
      );
    }

    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const activeSpot = activeHotspotId
      ? ARCHITECTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId)
      : null;

    if (activeSpot) {
      desiredPos.set(...activeSpot.camPos);
      desiredTarget.set(...activeSpot.camTarget);
    } else if (activeZoneOverride) {
      const wp = ZONE_WAYPOINTS[activeZoneOverride];
      desiredPos.set(...wp.pos);
      desiredTarget.set(...wp.target);
    } else if (isCaseLabFocused) {
      const spec =
        SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
        SPECIALTY_CASES[0];
      desiredPos.set(...spec.cameraOffset.pos);
      desiredTarget.set(...spec.cameraOffset.target);
    } else {
      const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
      const spec =
        SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
        SPECIALTY_CASES[0];

      const kf0Pos = new THREE.Vector3(...ZONE_WAYPOINTS.reception.pos);
      const kf0Tgt = new THREE.Vector3(...ZONE_WAYPOINTS.reception.target);

      const kf1Pos = new THREE.Vector3(...spec.cameraOffset.pos);
      const kf1Tgt = new THREE.Vector3(...spec.cameraOffset.target);

      const kf2Pos = new THREE.Vector3(1.5, 1.56, -7.85);
      const kf2Tgt = new THREE.Vector3(-0.75, 1.28, -11.85);

      const kf3Pos = new THREE.Vector3(-1.35, 1.62, -8.35);
      const kf3Tgt = new THREE.Vector3(0.95, 1.34, -12.1);

      const kf4Pos = new THREE.Vector3(1.4, 1.64, -7.35);
      const kf4Tgt = new THREE.Vector3(-0.85, 1.26, -11.65);

      if (p < 0.26) {
        const t = p / 0.26;
        desiredPos.lerpVectors(kf0Pos, kf1Pos, t);
        desiredTarget.lerpVectors(kf0Tgt, kf1Tgt, t);
      } else if (p < 0.54) {
        const t = (p - 0.26) / 0.28;
        desiredPos.lerpVectors(kf1Pos, kf2Pos, t);
        desiredTarget.lerpVectors(kf1Tgt, kf2Tgt, t);
      } else if (p < 0.8) {
        const t = (p - 0.54) / 0.26;
        desiredPos.lerpVectors(kf2Pos, kf3Pos, t);
        desiredTarget.lerpVectors(kf2Tgt, kf3Tgt, t);
      } else {
        const t = (p - 0.8) / 0.2;
        desiredPos.lerpVectors(kf3Pos, kf4Pos, t);
        desiredTarget.lerpVectors(kf3Tgt, kf4Tgt, t);
      }
    }

    if (isMobile) {
      desiredPos.x *= 0.35;
      desiredPos.z += 0.65;
      desiredTarget.x *= 0.4;
    } else {
      desiredPos.x += mouseNorm.current.x * 0.16;
      desiredPos.y += mouseNorm.current.y * 0.09;
    }

    desiredTarget.x += dragLookOffset.current.yaw * 2.2;
    desiredTarget.y += dragLookOffset.current.pitch * 1.6;

    const damp = 1 - Math.exp(-3.8 * delta);
    currentPos.current.lerp(desiredPos, damp);
    currentTarget.current.lerp(desiredTarget, damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={pure3dMode}
      enableZoom={pure3dMode}
      enablePan={pure3dMode}
      enableDamping
      dampingFactor={0.06}
      minDistance={1.1}
      maxDistance={7.5}
      maxPolarAngle={Math.PI * 0.52}
      minPolarAngle={Math.PI * 0.24}
    />
  );
}

export default function ClinicScene3D(props: ClinicScene3DProps) {
  const [isDraggingItem, setIsDraggingItem] = useState(false);
  const isCalm = props.activeSpecialty === 'sedation';

  return (
    <div className="pointer-events-auto fixed inset-0 z-0 h-screen w-screen">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-1.45, 1.56, 5.25], fov: 44, near: 0.1, far: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#ede6da']} />
        <fog attach="fog" args={['#ebe3d4', 12, 27]} />

        <ambientLight intensity={isCalm ? 0.56 : 0.72} color="#fff8ed" />
        <hemisphereLight
          intensity={0.58}
          color="#fffaf0"
          groundColor="#6d523d"
        />
        <directionalLight
          position={[-4.5, 6.2, 4.5]}
          intensity={isCalm ? 1.0 : 1.38}
          color="#fff2d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight
          position={[1.8, 2.6, 2.2]}
          intensity={0.85}
          distance={8}
          color="#ffefd2"
        />
        <pointLight
          position={[0.6, 2.65, -4.0]}
          intensity={isCalm ? 0.78 : 1.08}
          distance={8}
          color={isCalm ? '#fed7aa' : '#fff9f0'}
        />
        <pointLight
          position={[0.2, 2.6, -11.0]}
          intensity={0.98}
          distance={8}
          color="#fff4dc"
        />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              intensity={2.2}
              rotation-x={Math.PI / 2}
              position={[0, 4, -2]}
              scale={[8, 8, 1]}
              color="#fff9ee"
            />
            <Lightformer
              intensity={1.4}
              rotation-y={Math.PI / 2}
              position={[-5, 2, -2]}
              scale={[10, 3, 1]}
              color="#ffe9c7"
            />
            <Lightformer
              intensity={1.1}
              rotation-y={-Math.PI / 2}
              position={[5, 2, -2]}
              scale={[10, 3, 1]}
              color="#e0f2fe"
            />
          </group>
        </Environment>

        <Suite116Architecture
          activeSpecialty={props.activeSpecialty}
          lang={props.lang}
          scrollProgress={props.scrollProgress}
          isCaseLabFocused={props.isCaseLabFocused}
          activeHotspotId={props.activeHotspotId}
          onSelectHotspot={props.onSelectHotspot}
          onOpenVideo={props.onOpenVideo}
          onSetDraggingItem={setIsDraggingItem}
        />

        <ContactShadows
          position={[0, 0.005, -4.2]}
          opacity={0.34}
          scale={18}
          blur={2.2}
          far={4}
          resolution={512}
          color="#26170c"
        />

        <CameraRig {...props} isDraggingItem={isDraggingItem} />
      </Canvas>
    </div>
  );
}
