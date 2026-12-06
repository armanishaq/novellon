"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { BookData } from "@/lib/types";
import { paletteFor } from "@/lib/seo";

/* ------------------------------------------------------------------ */
/* Canvas-generated cover texture (no external assets)                 */
/* ------------------------------------------------------------------ */
function makeCoverTexture(book: BookData): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const [a, b, accent] = paletteFor(book.title);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  // gilt frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 456, 712);
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, 432, 688);

  // title (wrapped)
  const isUrdu = book.language === "ur";
  ctx.fillStyle = "#f3ead3";
  ctx.textAlign = "center";
  ctx.direction = isUrdu ? "rtl" : "ltr";
  ctx.font = isUrdu ? "44px 'Noto Nastaliq Urdu', serif" : "600 46px Georgia, serif";
  const words = book.title.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 380 && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 5).forEach((l, i) => ctx.fillText(l, 256, 190 + i * (isUrdu ? 74 : 56)));

  // rule + author
  ctx.fillStyle = accent;
  ctx.fillRect(206, 520, 100, 2);
  ctx.font = "24px Georgia, serif";
  ctx.fillStyle = "rgba(243,234,211,0.85)";
  ctx.fillText(book.authorName, 256, 580);
  ctx.font = "17px Georgia, serif";
  ctx.fillStyle = "rgba(243,234,211,0.55)";
  ctx.fillText("NOVELLON", 256, 690);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/* One interactive hardcover book                                      */
/* ------------------------------------------------------------------ */
const LAYOUT = [
  { pos: [-3.15, 0.3, -0.7] as const, rotY: 0.52, scale: 0.94 },
  { pos: [-1.6, -0.2, 0.15] as const, rotY: 0.3, scale: 1.0 },
  { pos: [0, 0.38, 0.55] as const, rotY: 0, scale: 1.12 },
  { pos: [1.6, -0.2, 0.15] as const, rotY: -0.3, scale: 1.0 },
  { pos: [3.15, 0.3, -0.7] as const, rotY: -0.52, scale: 0.94 },
];

function BookMesh({
  book,
  index,
  selected,
  anySelected,
  onSelect,
}: {
  book: BookData;
  index: number;
  selected: boolean;
  anySelected: boolean;
  onSelect: (book: BookData | null) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const coverPivot = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(() => makeCoverTexture(book), [book]);
  const [, , accent] = paletteFor(book.title);
  const layout = LAYOUT[index % LAYOUT.length];
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);
  const coverOpen = useRef(0);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    const targetPos = selected
      ? new THREE.Vector3(0, 0.05, 3.1)
      : new THREE.Vector3(
          layout.pos[0] * (anySelected ? 1.25 : 1),
          layout.pos[1] + Math.sin(t * 0.7 + phase) * 0.09 + (hovered ? 0.16 : 0),
          layout.pos[2] - (anySelected ? 0.9 : 0),
        );
    g.position.lerp(targetPos, 1 - Math.pow(0.0015, d));

    const targetRotY = selected ? -0.12 : layout.rotY + Math.sin(t * 0.4 + phase) * 0.05;
    const targetRotX = hovered && !selected ? -0.08 : 0;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRotY, 4, d);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRotX, 4, d);

    const targetScale = selected ? 1.35 : layout.scale * (hovered ? 1.06 : 1);
    const s = THREE.MathUtils.damp(g.scale.x, targetScale, 5, d);
    g.scale.setScalar(s);

    // cover hinge: opens when selected
    const targetOpen = selected ? -1.85 : 0;
    coverOpen.current = THREE.MathUtils.damp(coverOpen.current, targetOpen, 3.2, d);
    if (coverPivot.current) coverPivot.current.rotation.y = coverOpen.current;
  });

  const W = 1.12;
  const H = 1.58;
  const T = 0.17;

  return (
    <group ref={group} position={[layout.pos[0], layout.pos[1], layout.pos[2]]} rotation={[0, layout.rotY, 0]}>
      {/* page block */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W - 0.04, H - 0.04, T - 0.03]} />
        <meshStandardMaterial color="#efe6cd" roughness={0.9} />
      </mesh>
      {/* back cover */}
      <mesh position={[0, 0, -T / 2]} castShadow>
        <boxGeometry args={[W, H, 0.025]} />
        <meshStandardMaterial color={accent} roughness={0.55} metalness={0.08} />
      </mesh>
      {/* spine */}
      <mesh position={[-W / 2, 0, 0]} castShadow>
        <boxGeometry args={[0.03, H, T]} />
        <meshStandardMaterial color={accent} roughness={0.5} metalness={0.1} />
      </mesh>
      {/* front cover on a hinge (pivot at the spine edge) */}
      <group ref={coverPivot} position={[-W / 2, 0, T / 2]}>
        <mesh position={[W / 2, 0, 0.012]} castShadow>
          <boxGeometry args={[W, H, 0.025]} />
          {texture ? (
            <meshStandardMaterial map={texture} roughness={0.42} metalness={0.06} />
          ) : (
            <meshStandardMaterial color={accent} roughness={0.5} />
          )}
        </mesh>
      </group>
      {/* hit area */}
      <mesh
        visible={false}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(selected ? null : book);
        }}
      >
        <boxGeometry args={[W + 0.25, H + 0.25, T + 0.3]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
export default function HeroScene({
  books,
  onSelect,
  selectedId,
}: {
  books: BookData[];
  onSelect: (book: BookData | null) => void;
  selectedId: string | null;
}) {
  const shelf = useRef<THREE.Group>(null);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.5, 7.4], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
      onPointerMissed={() => onSelect(null)}
    >
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[5, 8, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight position={[-6, 4, 6]} angle={0.5} penumbra={1} intensity={120} color="#ffd9a0" />
      <pointLight position={[0, -2, 4]} intensity={12} color="#5a76c9" />
      <ParallaxRig shelf={shelf} />
      <group ref={shelf}>
        {books.slice(0, 5).map((book, i) => (
          <BookMesh
            key={book.publicId}
            book={book}
            index={i}
            selected={selectedId === book.publicId}
            anySelected={Boolean(selectedId)}
            onSelect={onSelect}
          />
        ))}
      </group>
      {/* shadow catcher */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]} receiveShadow>
        <planeGeometry args={[16, 10]} />
        <shadowMaterial opacity={0.32} />
      </mesh>
    </Canvas>
  );
}

function ParallaxRig({ shelf }: { shelf: React.RefObject<THREE.Group | null> }) {
  useFrame((state, delta) => {
    if (!shelf.current) return;
    const { x, y } = state.pointer;
    shelf.current.rotation.y = THREE.MathUtils.damp(shelf.current.rotation.y, x * 0.14, 2.2, delta);
    shelf.current.rotation.x = THREE.MathUtils.damp(shelf.current.rotation.x, -y * 0.06, 2.2, delta);
  });
  return null;
}
