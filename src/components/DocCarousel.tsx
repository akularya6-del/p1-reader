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
  const [dark, light] = PALETTES[idx % PALETTES.length];

  const bg = ctx.createLinearGradient(0, 0, S * 0.5, S);
  bg.addColorStop(0, dark);
  bg.addColorStop(1, light);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Glow orb
  const glow = ctx.createRadialGradient(S * 0.72, S * 0.2, 0, S * 0.72, S * 0.2, S * 0.5);
  glow.addColorStop(0, "rgba(255,255,255,0.12)");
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

  // Title
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = `bold 44px -apple-system, system-ui, sans-serif`;
  wrapText(ctx, doc.title, 36, 128, S - 72, 52, 4);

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
};

function Card({ canvas, slug, position, rotation, onBeforeNav, introDelay }: CardProps) {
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
        emissive={new THREE.Color(0x6366f1)}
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
  radius = 1.65,
}: {
  docs: DocMeta[];
  canvases: HTMLCanvasElement[];
  onBeforeNav: () => void;
  radius?: number;
}) {
  const count = docs.length;
  return (
    <>
      {docs.map((doc, i) => (
        <Card
          key={doc.slug}
          canvas={canvases[i]}
          slug={doc.slug}
          onBeforeNav={onBeforeNav}
          introDelay={700 + i * 90}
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

function Rig({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null!);
  const scroll = useScroll();
  const camT = useRef(0); // 0 → 1 over ~1.4s

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = -scroll.offset * (Math.PI * 2);

    // Pull camera back from z=3.0 → z=5.2 on entry
    camT.current = Math.min(camT.current + delta * 0.72, 1);
    const t = camT.current;
    const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease-in-out quad
    const z = 3.0 + eased * 2.2;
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
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 4]} intensity={2.5} />
      <directionalLight position={[-4, -2, -4]} intensity={0.5} color="#312e81" />
      <pointLight position={[0, 0, 4]} intensity={2.5} color="#ffffff" decay={2} />
      <pointLight position={[-2, 2, -2]} intensity={1.8} color="#6366f1" decay={2} />
      <pointLight position={[2, -1, 2]} intensity={1.0} color="#38bdf8" decay={2} />

      <ScrollControls pages={4} infinite>
        <Rig>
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
        camera={{ position: [0, 1.0, 3.0], fov: 42 }}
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
