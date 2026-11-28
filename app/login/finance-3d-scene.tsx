"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

function createRoundedCardGeometry(width: number, height: number, radius: number, depth: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geometry.center();
  return geometry;
}

export function Finance3DScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Khởi tạo Scene, Camera, Renderer nền trong suốt
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.4, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 2. Hệ thống ánh sáng Emerald & Vàng ấm
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0x10b981, 3.2);
    mainLight.position.set(4, 6, 5);
    scene.add(mainLight);

    const warmLight = new THREE.PointLight(0xf59e0b, 4.5, 15);
    warmLight.position.set(-4, -2, 4);
    scene.add(warmLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Nhóm tổng để xoay theo chuột
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 3. Thẻ tài chính 3D trung tâm
    const cardGroup = new THREE.Group();
    cardGroup.rotation.set(-0.18, 0.32, 0.08);
    rootGroup.add(cardGroup);

    const cardGeo = createRoundedCardGeometry(3.4, 2.1, 0.22, 0.08);
    const cardMat = new THREE.MeshPhysicalMaterial({
      color: 0x064e3b,
      emissive: 0x022c22,
      metalness: 0.35,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    });
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardGroup.add(cardMesh);

    // Viền phát sáng quanh thẻ
    const edgesGeo = new THREE.EdgesGeometry(cardGeo, 15);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.55,
    });
    cardMesh.add(new THREE.LineSegments(edgesGeo, edgesMat));

    // Chip vàng trên thẻ
    const chipGeo = createRoundedCardGeometry(0.48, 0.36, 0.06, 0.02);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.85,
      roughness: 0.2,
    });
    const chipMesh = new THREE.Mesh(chipGeo, goldMat);
    chipMesh.position.set(-1.05, 0.25, 0.07);
    cardGroup.add(chipMesh);

    // 3 cột biểu đồ tăng trưởng nổi 3D gắn trên góc thẻ
    const barHeights = [0.35, 0.6, 0.9];
    const barColors = [0x34d399, 0x10b981, 0xfbbf24];
    barHeights.forEach((h, idx) => {
      const barGeo = new THREE.BoxGeometry(0.24, h, 0.16);
      const barMat = new THREE.MeshStandardMaterial({
        color: barColors[idx],
        metalness: 0.3,
        roughness: 0.25,
      });
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(0.65 + idx * 0.34, -0.55 + h / 2, 0.14);
      cardGroup.add(bar);
    });

    // 4. Vòng quỹ đạo & Các đồng xu + Kim cương Wishlist bay quanh
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.45, -0.2, 0.25);
    rootGroup.add(orbitGroup);

    const ringGeo = new THREE.TorusGeometry(2.65, 0.015, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.35,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    orbitGroup.add(ringMesh);

    const coinGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.07, 32);
    coinGeo.rotateX(Math.PI / 2);

    const orbitItems: Array<{ mesh: THREE.Mesh; angle: number; radius: number; speed: number }> = [];
    for (let i = 0; i < 5; i++) {
      const coin = new THREE.Mesh(coinGeo, goldMat);
      const angle = (i / 5) * Math.PI * 2;
      orbitGroup.add(coin);
      orbitItems.push({ mesh: coin, angle, radius: 2.65, speed: 0.55 });
    }

    // Viên pha lê (mục tiêu Wishlist) bay lơ lửng phía trên
    const gemGeo = new THREE.OctahedronGeometry(0.36, 0);
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.4,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.6,
      thickness: 0.5,
    });
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.position.set(1.85, 1.55, 0.6);
    rootGroup.add(gemMesh);

    // 5. Tương tác chuột mượt (Parallax)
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

    // 6. Tự động co giãn khi đổi kích thước màn hình
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const { clientWidth, clientHeight } = container;
      if (clientWidth === 0 || clientHeight === 0) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    });
    resizeObserver.observe(container);

    // 7. Vòng lặp Animation
    let frameId = 0;
    const clock = new THREE.Clock();

    function animate() {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Hiệu ứng trôi nổi nhẹ cho thẻ chính & pha lê
      cardGroup.position.y = Math.sin(elapsed * 1.6) * 0.12;
      gemMesh.position.y = 1.55 + Math.cos(elapsed * 2.1) * 0.16;
      gemMesh.rotation.y = elapsed * 1.1;

      // Đồng xu xoay quanh quỹ đạo
      for (const item of orbitItems) {
        const a = item.angle + elapsed * item.speed;
        item.mesh.position.set(
          Math.cos(a) * item.radius,
          Math.sin(a) * item.radius,
          Math.sin(a * 2) * 0.25,
        );
        item.mesh.rotation.y = elapsed * 2.5 + item.angle;
      }

      // Nội suy góc xoay theo chuột
      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.06;
      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.06;

      renderer.render(scene, camera);
    }
    animate();

    // Dọn dẹp bộ nhớ WebGL khi rời trang
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      renderer.dispose();
      cardGeo.dispose();
      cardMat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      chipGeo.dispose();
      goldMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      coinGeo.dispose();
      gemGeo.dispose();
      gemMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex h-[500px] w-full flex-col items-center justify-center">
      <div
        ref={containerRef}
        aria-label="Mô hình 3D quản lý tài chính và mục tiêu tiết kiệm"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      <p className="pointer-events-none -mt-6 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1 text-xs font-medium text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
        Kiểm soát chi tiêu trong tầm tay
      </p>
    </div>
  );
}