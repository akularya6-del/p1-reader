"use client";

import * as THREE from "three";
import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, ScrollControls, useScroll } from "@react-three/drei";
import { easing } from "maath";
import { useRouter } from "next/navigation";
import type { DocMeta } from "@/lib/mdx";
import { SplineBackground } from "./SplineBackground";

// ─── Card textures ────────────────────────────────────────────────────────────

const PALETTES: [string, string][] = [
  ["#12103a", "#3730a3"],
  ["#0d1f35", "#0c4a6e"],
  ["#1a0533", "#6b21a8"],
  ["#0a1a14", "#065f46"],
  ["#1a0808", "#7f1d1d"],
  ["#0f111a", "#1e3a5f"],
  ["#1a1000", "#78350f"],
  ["#1a0a12", "#831843"],
];

// Swarm section — amber/gold palette used for cards 07–13
const SWARM_PALETTES: [string, string][] = [
  ["#1a1200", "#92400e"],
  ["#120a00", "#78350f"],
  ["#1c1400", "#a16207"],
  ["#1a1200", "#b45309"],
  ["#140e00", "#d97706"],
  ["#1c1600", "#ca8a04"],
  ["#1a1200", "#92400e"],
];

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lh: number,
  maxLines = 4
) {
  const words = text.split(" ");
  let line = "";
  let row = 0;
  for (const word of words) {
    const test = line + word + " ";
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line.trimEnd(), x, y + row * lh);
      line = word + " ";
      if (++row >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && row < maxLines) ctx.fillText(line.trimEnd(), x, y + row * lh);
}

function buildCanvas(doc: DocMeta, idx: number): HTMLCanvasElement {
  const S = 512;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;

  // Cards 07–13 (idx >= 7) use the gold/amber swarm palette
  const isSwarm = idx >= 7;
  const palette = isSwarm ? SWARM_PALETTES : PALETTES;
  const [dark, light] = palette[idx % palette.length];

  const bg = ctx.createLinearGradient(0, 0, S * 0.5, S);
  bg.addColorStop(0, dark);
  bg.addColorStop(1, light);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Glow orb
  const glowColor = isSwarm ? "rgba(251,191,36,0.13)" : "rgba(255,255,255,0.12)";
  const glow = ctx.createRadialGradient(S * 0.72, S * 0.2, 0, S * 0.72, S * 0.2, S * 0.5);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, S, S);

  // Number badge
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.beginPath();
  ctx.arc(52, 58, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.60)";
  ctx.font = `bold 20px -apple-system, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(idx + 1).padStart(2, "0"), 52, 58);

  // SWARM section badge (top-right)
  if (isSwarm) {
    const badgeLabel = "✦ SWARM";
    ctx.font = `bold 13px -apple-system, system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const badgeW = ctx.measureText(badgeLabel).width + 24;
    const badgeX = S - 20 - badgeW;
    const badgeY = 30;
    const badgeH = 26;
    // pill background
    ctx.fillStyle = "rgba(251,191,36,0.18)";
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 13);
    ctx.fill();
    // border
    ctx.strokeStyle = "rgba(251,191,36,0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
    // text
    ctx.fillStyle = "rgba(251,191,36,0.9)";
    ctx.fillText(badgeLabel, S - 20 - 12, badgeY + badgeH / 2);
  }

  // Title
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  const titleLen = doc.title.length;
  const fontSize = titleLen > 28 ? 32 : titleLen > 20 ? 38 : 44;
  ctx.font = `bold ${fontSize}px -apple-system, system-ui, sans-serif`;
  wrapText(ctx, doc.title, 36, 128, S - 72, fontSize + 8, 4);

  // Divider
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(36, S - 82);
  ctx.lineTo(S - 36, S - 82);
  ctx.stroke();

  // Meta
  ctx.fillStyle = "rgba(255,255,255,0.44)";
  ctx.font = `22px -apple-system, system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(doc.readingTime, 36, S - 58);
  ctx.textAlign = "right";
  ctx.fillText(`${doc.wordCount.toLocaleString()} words`, S - 36, S - 58);

  return canvas;
}

// ─── Card ─────────────────────────────────────────────────────────────────────

type CardProps = {
  canvas: HTMLCanvasElement;
  slug: string;
  position: [number, number, number];
  rotation: [number, number, number];
  onBeforeNav: () => void;
  introDelay: number;
  isSwarm: boolean;
};

function Card({ canvas, slug, position, rotation, onBeforeNav, introDelay, isSwarm }: CardProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const [hovered, hover] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [ready, setReady] = useState(false);
  const introRef = useRef(0);   // 0→1 intro progress
  const scaleRef = useRef(0.01); // logical scale (hover/click target)
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setReady(true), introDelay);
    return () => clearTimeout(t);
  }, [introDelay]);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [canvas]);

  useFrame((_, delta) => {
    if (!meshRef.current || !matRef.current) return;

    // Intro: smoothly reveal from 0 → 1 with a springy overshoot feel
    const introTarget = ready ? 1 : 0;
    introRef.current += (introTarget - introRef.current) * Math.min(delta * 5.5, 1);

    // Logical scale target
    const logicalTarget = clicked ? 7 : hovered ? 1.18 : 1;
    scaleRef.current += (logicalTarget - scaleRef.current) * Math.min(delta * 9, 1);

    // Final scale = logical × intro
    const finalScale = scaleRef.current * introRef.current;
    meshRef.current.scale.setScalar(finalScale);

    easing.damp(matRef.current, "emissiveIntensity", clicked ? 3.0 : hovered ? 0.35 : 0, 0.12, delta);
  });

  const handleClick = () => {
    if (clicked) return;
    setClicked(true);
    onBeforeNav();
    setTimeout(() => router.push(`/${slug}`), 680);
  };

  return (
    <RoundedBox
      ref={meshRef}
      args={[1.0, 1.36, 0.025]}
      radius={0.08}
      smoothness={6}
      position={position}
      rotation={rotation as unknown as THREE.Euler}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hover(false);
        document.body.style.cursor = "default";
      }}
      onClick={handleClick}
    >
      <meshStandardMaterial
        ref={matRef}
        map={texture}
        roughness={0.6}
        metalness={0.08}
        emissive={new THREE.Color(isSwarm ? 0xf59e0b : 0x6366f1)}
        emissiveIntensity={0}
      />
    </RoundedBox>
  );
}

// ─── Carousel ─────────────────────────────────────────────────────────────────

function Carousel({
  docs,
  canvases,
  onBeforeNav,
}: {
  docs: DocMeta[];
  canvases: HTMLCanvasElement[];
  onBeforeNav: () => void;
}) {
  const count = docs.length;
  // Radius scales so cards have ~1.3 units of arc-gap between centers
  // circumference = 2πr → r = (count × cardSpacing) / (2π)
  const cardSpacing = 1.42; // roughly card-width + gap
  const radius = Math.max(2.8, (count * cardSpacing) / (2 * Math.PI));

  return (
    <>
      {docs.map((doc, i) => (
        <Card
          key={doc.slug}
          canvas={canvases[i]}
          slug={doc.slug}
          onBeforeNav={onBeforeNav}
          introDelay={500 + i * 60}
          isSwarm={i >= 7}
          position={[
            Math.sin((i / count) * Math.PI * 2) * radius,
            0,
            Math.cos((i / count) * Math.PI * 2) * radius,
          ]}
          rotation={[0, (i / count) * Math.PI * 2, 0]}
        />
      ))}
    </>
  );
}

// ─── Rig ──────────────────────────────────────────────────────────────────────

function Rig({ children, count }: { children: React.ReactNode; count: number }) {
  const groupRef = useRef<THREE.Group>(null!);
  const scroll = useScroll();
  const camT = useRef(0);

  // Camera depth: scale based on carousel radius
  const cardSpacing = 1.42;
  const radius = Math.max(2.8, (count * cardSpacing) / (2 * Math.PI));
  const camZStart = radius + 1.2;
  const camZEnd   = radius + 3.4;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = -scroll.offset * (Math.PI * 2);

    camT.current = Math.min(camT.current + delta * 0.72, 1);
    const t = camT.current;
    const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const z = camZStart + eased * (camZEnd - camZStart);
    const y = 0.4 + eased * 0.6;

    easing.damp3(
      state.camera.position,
      [-state.pointer.x * 0.5 * eased, state.pointer.y * 0.25 * eased + y, z],
      0.45,
      delta
    );
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef} rotation={new THREE.Euler(0, 0, 0.1)}>
      {children}
    </group>
  );
}

// ─── Scene (no async loaders — no Suspense issues) ────────────────────────────

function Scene({
  docs,
  canvases,
  onBeforeNav,
}: {
  docs: DocMeta[];
  canvases: HTMLCanvasElement[];
  onBeforeNav: () => void;
}) {
  return (
    <>
      {/* Lights */}
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} />
      <directionalLight position={[-4, -2, -4]} intensity={0.5} color="#312e81" />
      <pointLight position={[0, 0, 6]} intensity={2.0} color="#ffffff" decay={2} />
      <pointLight position={[-3, 2, -3]} intensity={1.6} color="#6366f1" decay={2} />
      <pointLight position={[3, -1, 3]} intensity={0.9} color="#38bdf8" decay={2} />
      {/* Warm light for swarm section */}
      <pointLight position={[4, 0, 0]} intensity={0.8} color="#f59e0b" decay={2} />

      <ScrollControls pages={5} infinite>
        <Rig count={docs.length}>
          <Carousel docs={docs} canvases={canvases} onBeforeNav={onBeforeNav} />
        </Rig>
      </ScrollControls>
    </>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function DocCarousel({ docs }: { docs: DocMeta[] }) {
  const [transitioning, setTransitioning] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  const canvases = useMemo(
    () => docs.map((doc, i) => buildCanvas(doc, i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleBeforeNav = useCallback(() => {
    setTransitioning(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 1700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 bg-[#050508]">
      <SplineBackground />
      <div className="fixed top-8 left-8 text-white/25 text-[11px] font-light tracking-[0.3em] select-none pointer-events-none z-20 uppercase">
        scroll up / down ···
      </div>
      <Canvas
        camera={{ position: [0, 1.0, 4.5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        className="absolute inset-0"
      >
        <Scene docs={docs} canvases={canvases} onBeforeNav={handleBeforeNav} />
      </Canvas>

      {/* Entry splash overlay */}
      {!introDone && (
        <div className="dashboard-intro fixed inset-0 z-40 pointer-events-none flex flex-col items-center justify-center gap-2">
          <span className="dashboard-intro-sub text-white/30 text-[9px] tracking-[0.6em] uppercase">
            Personal Research
          </span>
          <span className="dashboard-intro-title text-white/90 text-3xl font-extralight tracking-[0.22em] uppercase">
            Library
          </span>
        </div>
      )}

      {/* Flash overlay on card click */}
      <div
        className="fixed inset-0 z-50 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, #6366f1 0%, #0a0a14 60%, #000 100%)",
          opacity: transitioning ? 1 : 0,
          transition: transitioning ? "opacity 0.55s cubic-bezier(0.4,0,0.2,1)" : "none",
        }}
      />
    </div>
  );
}
