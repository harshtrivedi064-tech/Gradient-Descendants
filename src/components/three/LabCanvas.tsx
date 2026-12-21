"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function LabCanvas({
  mode = "neural",
}: {
  mode?: "neural" | "cyber" | "quantum";
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = el.clientWidth || 480;
    const h = el.clientHeight || 360;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 100);
    camera.position.z = 5.6;

    const root = new THREE.Group();
    scene.add(root);

    const disposables: Array<{ dispose: () => void }> = [];

    if (mode === "neural") {
      // Multi-node Neural Graph + Pulsing Inner Core
      const coreGeo = new THREE.IcosahedronGeometry(0.95, 2);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x818cf8,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.9,
        wireframe: true,
      });
      root.add(new THREE.Mesh(coreGeo, coreMat));
      disposables.push(coreGeo, coreMat);

      const nodeGeo = new THREE.SphereGeometry(0.075, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      disposables.push(nodeGeo, nodeMat);

      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 24; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const v = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * 1.85,
          Math.sin(phi) * Math.sin(theta) * 1.85,
          Math.cos(phi) * 1.85
        );
        pts.push(v);
        const m = new THREE.Mesh(nodeGeo, nodeMat);
        m.position.copy(v);
        root.add(m);
      }

      const linePts: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (pts[i].distanceTo(pts[j]) < 1.5) {
            linePts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.45,
      });
      root.add(new THREE.LineSegments(lineGeo, lineMat));
      disposables.push(lineGeo, lineMat);
    } else if (mode === "cyber") {
      // Cyber Defense Shield Geodesic + Scanning Radar Rings
      const shieldGeo = new THREE.IcosahedronGeometry(1.55, 2);
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x083344,
        emissiveIntensity: 0.85,
        wireframe: true,
      });
      root.add(new THREE.Mesh(shieldGeo, shieldMat));
      disposables.push(shieldGeo, shieldMat);

      const innerGeo = new THREE.OctahedronGeometry(0.8, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.9,
        metalness: 0.8,
        roughness: 0.2,
      });
      root.add(new THREE.Mesh(innerGeo, innerMat));
      disposables.push(innerGeo, innerMat);

      const ringGeo = new THREE.TorusGeometry(2.05, 0.03, 16, 120);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.75,
      });
      const r1 = new THREE.Mesh(ringGeo, ringMat);
      r1.rotation.x = Math.PI / 2.2;
      root.add(r1);
      disposables.push(ringGeo, ringMat);
    } else {
      // Quantum Torus-Knot + Orbital Particle Halo
      const knotGeo = new THREE.TorusKnotGeometry(1.1, 0.32, 160, 28);
      const knotMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x3b0764,
        emissiveIntensity: 0.85,
        wireframe: true,
      });
      root.add(new THREE.Mesh(knotGeo, knotMat));
      disposables.push(knotGeo, knotMat);

      const haloCount = 240;
      const hPos = new Float32Array(haloCount * 3);
      for (let i = 0; i < haloCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const rad = 1.9 + Math.random() * 0.65;
        hPos[i * 3] = Math.cos(a) * rad;
        hPos[i * 3 + 1] = (Math.random() - 0.5) * 1.2;
        hPos[i * 3 + 2] = Math.sin(a) * rad;
      }
      const hGeo = new THREE.BufferGeometry();
      hGeo.setAttribute("position", new THREE.BufferAttribute(hPos, 3));
      const hMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.05,
        transparent: true,
        opacity: 0.85,
      });
      root.add(new THREE.Points(hGeo, hMat));
      disposables.push(hGeo, hMat);
    }

    const light1 = new THREE.PointLight(0xa855f7, 45, 22);
    light1.position.set(3, 3, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x22d3ee, 45, 22);
    light2.position.set(-3, -2, 3);
    scene.add(light2);

    // Interactive drag-to-orbit
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0.004;
    let velY = 0.007;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      el.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      root.rotation.y += velY;
      root.rotation.x += velX;
    };
    const onUp = () => {
      isDragging = false;
      el.style.cursor = "grab";
    };

    el.style.cursor = "grab";
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let rafId = 0;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const tick = () => {
      if (!reduced && !isDragging) {
        velX *= 0.96;
        velY = velY * 0.96 + 0.005 * 0.04;
        root.rotation.x += velX + 0.002;
        root.rotation.y += velY + 0.004;
      }
      renderer.render(scene, camera);
      if (!reduced) rafId = requestAnimationFrame(tick);
    };
    tick();

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 480;
      const nh = el.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return <div ref={mountRef} className="w-full h-full min-h-[300px]" />;
}
