"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Tạo texture hạt tròn mịn để các chấm bụi không bị vuông góc cạnh
function createDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d")!;
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.85)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// Tạo đám mây điểm cho hình chữ nhật bo góc (thẻ & chip)
function createRoundedRectPoints(
  width: number,
  height: number,
  radius: number,
  density = 0.065,
  fillInterior = true,
): Float32Array {
  const positions: number[] = [];
  const hw = width / 2;
  const hh = height / 2;

  const isInsideRoundedRect = (x: number, y: number) => {
    const dx = Math.max(Math.abs(x) - (hw - radius), 0);
    const dy = Math.max(Math.abs(y) - (hh - radius), 0);
    return dx * dx + dy * dy <= radius * radius;
  };

  // 1. Viền dày tạo khung thẻ sắc nét
  const perimeterSteps = Math.floor((2 * (width + height)) / (density * 0.45));
  for (let i = 0; i < perimeterSteps; i++) {
    const t = (i / perimeterSteps) * Math.PI * 2;
    // Chiếu tia từ tâm ra biên hình chữ nhật bo góc
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    let r = 0;
    while (r < Math.hypot(hw, hh) && isInsideRoundedRect(cos * r, sin * r)) {
      r += 0.01;
    }
    for (const zLayer of [-0.04, 0.04]) {
      positions.push(
        cos * r + (Math.random() - 0.5) * 0.015,
        sin * r + (Math.random() - 0.5) * 0.015,
        zLayer + (Math.random() - 0.5) * 0.02,
      );
    }
  }

  // 2. Các hạt bụi mịn phủ bề mặt thẻ
  if (fillInterior) {
    for (let x = -hw; x <= hw; x += density) {
      for (let y = -hh; y <= hh; y += density) {
        if (isInsideRoundedRect(x, y) && Math.random() > 0.25) {
          positions.push(
            x + (Math.random() - 0.5) * 0.025,
            y + (Math.random() - 0.5) * 0.025,
            (Math.random() - 0.5) * 0.07,
          );
        }
      }
    }
  }

  return new Float32Array(positions);
}

// Tạo đám mây điểm cho khối hộp (cột biểu đồ tăng trưởng)
function createBoxPoints(
  w: number,
  h: number,
  d: number,
  count: number,
): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const face = Math.floor(Math.random() * 6);
    let x = (Math.random() - 0.5) * w;
    let y = (Math.random() - 0.5) * h;
    let z = (Math.random() - 0.5) * d;

    if (face === 0) x = w / 2;
    else if (face === 1) x = -w / 2;
    else if (face === 2) y = h / 2;
    else if (face === 3) y = -h / 2;
    else if (face === 4) z = d / 2;
    else z = -d / 2;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
}

// Tạo đám mây điểm cho khối bát diện (viên pha lê Wishlist)
function createOctahedronPoints(radius: number, count: number): Float32Array {
  const geo = new THREE.OctahedronGeometry(radius, 3);
  const posAttr = geo.attributes.position;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * posAttr.count);
    const scale = 0.85 + Math.random() * 0.2;
    positions[i * 3] = posAttr.getX(idx) * scale;
    positions[i * 3 + 1] = posAttr.getY(idx) * scale;
    positions[i * 3 + 2] = posAttr.getZ(idx) * scale;
  }
  geo.dispose();
  return positions;
}

export function Finance3DScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.3, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const dotTexture = createDotTexture();
    const disposables: Array<{ dispose: () => void }> = [dotTexture];

    const makePointsMaterial = (color: number, size: number, opacity = 0.9) => {
      const mat = new THREE.PointsMaterial({
        color,
        size,
        map: dotTexture,
        transparent: true,
        opacity,
        depthWrite: false,
        sizeAttenuation: true,
      });
      disposables.push(mat);
      return mat;
    };

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Thẻ tài chính dạng bụi chấm ngọc lục bảo
    const cardGroup = new THREE.Group();
    cardGroup.rotation.set(-0.18, 0.32, 0.08);
    rootGroup.add(cardGroup);

    const cardGeo = new THREE.BufferGeometry();
    cardGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(createRoundedRectPoints(3.4, 2.1, 0.24, 0.075, true), 3),
    );
    disposables.push(cardGeo);
    const cardPoints = new THREE.Points(
      cardGeo,
      makePointsMaterial(0x10b981, 0.055, 0.92),
    );
    cardGroup.add(cardPoints);

    // Chip vàng dạng chấm mịn
    const chipGeo = new THREE.BufferGeometry();
    chipGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(createRoundedRectPoints(0.5, 0.38, 0.06, 0.032, true), 3),
    );
    disposables.push(chipGeo);
    const chipPoints = new THREE.Points(
      chipGeo,
      makePointsMaterial(0xf59e0b, 0.05, 0.95),
    );
    chipPoints.position.set(-1.05, 0.28, 0.08);
    cardGroup.add(chipPoints);

    // 3 cột biểu đồ tăng trưởng 3D dạng hạt
    const barHeights = [0.38, 0.65, 0.98];
    const barColors = [0x34d399, 0x10b981, 0xf59e0b];
    barHeights.forEach((h, idx) => {
      const barGeo = new THREE.BufferGeometry();
      barGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(createBoxPoints(0.24, h, 0.18, 160 + idx * 70), 3),
      );
      disposables.push(barGeo);
      const barPoints = new THREE.Points(
        barGeo,
        makePointsMaterial(barColors[idx], 0.052, 0.95),
      );
      barPoints.position.set(0.62 + idx * 0.35, -0.55 + h / 2, 0.16);
      cardGroup.add(barPoints);
    });

    // 2. Dải bụi quỹ đạo xoáy quanh thẻ
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.48, -0.22, 0.24);
    rootGroup.add(orbitGroup);

    const orbitCount = 650;
    const orbitPos = new Float32Array(orbitCount * 3);
    for (let i = 0; i < orbitCount; i++) {
      const angle = (i / orbitCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const radius = 2.55 + (Math.random() - 0.5) * 0.38;
      orbitPos[i * 3] = Math.cos(angle) * radius;
      orbitPos[i * 3 + 1] = Math.sin(angle) * radius;
      orbitPos[i * 3 + 2] = (Math.random() - 0.5) * 0.24;
    }
    const orbitGeo = new THREE.BufferGeometry();
    orbitGeo.setAttribute("position", new THREE.BufferAttribute(orbitPos, 3));
    disposables.push(orbitGeo);
    const orbitPoints = new THREE.Points(
      orbitGeo,
      makePointsMaterial(0xf59e0b, 0.048, 0.8),
    );
    orbitGroup.add(orbitPoints);

    // 3. Viên pha lê Wishlist dạng hạt lơ lửng phía trên
    const gemGeo = new THREE.BufferGeometry();
    gemGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(createOctahedronPoints(0.42, 340), 3),
    );
    disposables.push(gemGeo);
    const gemPoints = new THREE.Points(
      gemGeo,
      makePointsMaterial(0x059669, 0.055, 0.95),
    );
    gemPoints.position.set(1.85, 1.55, 0.55);
    rootGroup.add(gemPoints);

    // 4. Bụi không gian bay lơ lửng xung quanh
    const dustCount = 220;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 7.5;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.0;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    disposables.push(dustGeo);
    const dustPoints = new THREE.Points(
      dustGeo,
      makePointsMaterial(0x34d399, 0.042, 0.55),
    );
    rootGroup.add(dustPoints);

    // 5. Tương tác chuột mượt
    let targetX = 0;
    let targetY = 0;

    function handlePointerMove(e: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetY = nx * 0.45;
      targetX = ny * 0.3;
    }

    function handlePointerLeave() {
      targetX = 0;
      targetY = 0;
    }

    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const { clientWidth, clientHeight } = container;
      if (clientWidth === 0 || clientHeight === 0) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    });
    resizeObserver.observe(container);

    // 6. Vòng lặp Animation
    let frameId = 0;
    const clock = new THREE.Clock();

    function animate() {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      cardGroup.position.y = Math.sin(elapsed * 1.5) * 0.12;
      gemPoints.position.y = 1.55 + Math.cos(elapsed * 2.0) * 0.15;
      gemPoints.rotation.y = elapsed * 0.9;

      // Dải bụi quỹ đạo và bụi không gian xoay chậm
      orbitPoints.rotation.z = elapsed * 0.35;
      dustPoints.rotation.y = elapsed * 0.08;
      dustPoints.position.y = Math.sin(elapsed * 0.7) * 0.08;

      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.06;
      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.06;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      renderer.dispose();
      for (const item of disposables) item.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex h-[500px] w-full flex-col items-center justify-center">
      <div
        ref={containerRef}
        aria-label="Mô hình 3D dạng hạt bụi quản lý tài chính"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      <p className="pointer-events-none -mt-6 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1 text-xs font-medium text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
        Di chuyển chuột để tương tác với mô hình 3D
      </p>
    </div>
  );
}