"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type LabTrackId =
  | "ai-ml"
  | "cybersecurity"
  | "web-development"
  | "software-engineering"
  | "iot"
  | "robotics-automation"
  | "research-development"
  | "experimental";

export function LabCanvas({ mode = "ai-ml" }: { mode?: LabTrackId }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const isMobile = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = el.clientWidth || 480;
    const h = el.clientHeight || 360;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 100);
    camera.position.z = 5.8;

    const root = new THREE.Group();
    scene.add(root);

    const disposables: Array<{ dispose: () => void }> = [];
    const subRotors: Array<{ obj: THREE.Object3D; x: number; y: number; z: number }> = [];

    const addParticleHalo = (count: number, radius: number, colorHex: number) => {
      const scaled = isMobile ? Math.floor(count * 0.5) : count;
      const pos = new Float32Array(scaled * 3);
      for (let i = 0; i < scaled; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = radius + (Math.random() - 0.5) * 0.7;
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        pos[i * 3 + 2] = r * Math.cos(phi);
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({
        color: colorHex,
        size: 0.045,
        transparent: true,
        opacity: 0.85,
      });
      root.add(new THREE.Points(pGeo, pMat));
      disposables.push(pGeo, pMat);
    };

    if (mode === "ai-ml") {
      const coreGeo = new THREE.IcosahedronGeometry(0.95, 2);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.95,
        wireframe: true,
      });
      root.add(new THREE.Mesh(coreGeo, coreMat));
      disposables.push(coreGeo, coreMat);

      const nodeGeo = new THREE.SphereGeometry(0.07, 12, 12);
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      disposables.push(nodeGeo, nodeMat);

      const totalNodes = isMobile ? 16 : 26;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < totalNodes; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / totalNodes);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const v = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * 1.9,
          Math.sin(phi) * Math.sin(theta) * 1.9,
          Math.cos(phi) * 1.9
        );
        pts.push(v);
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        node.position.copy(v);
        root.add(node);
      }

      const linePts: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (pts[i].distanceTo(pts[j]) < 1.55) {
            linePts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.5,
      });
      root.add(new THREE.LineSegments(lineGeo, lineMat));
      disposables.push(lineGeo, lineMat);
    } else if (mode === "cybersecurity") {
      const shieldGeo = new THREE.IcosahedronGeometry(1.5, 2);
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x083344,
        emissiveIntensity: 0.9,
        wireframe: true,
      });
      root.add(new THREE.Mesh(shieldGeo, shieldMat));
      disposables.push(shieldGeo, shieldMat);

      const innerGeo = new THREE.OctahedronGeometry(0.78, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.9,
        metalness: 0.85,
        roughness: 0.2,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      root.add(innerMesh);
      subRotors.push({ obj: innerMesh, x: 0.01, y: -0.02, z: 0 });
      disposables.push(innerGeo, innerMat);

      const ringGeo = new THREE.TorusGeometry(2.08, 0.03, 12, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.75,
      });
      const r1 = new THREE.Mesh(ringGeo, ringMat);
      r1.rotation.x = Math.PI / 2.4;
      const r2 = new THREE.Mesh(ringGeo, ringMat);
      r2.rotation.y = Math.PI / 2.8;
      root.add(r1, r2);
      subRotors.push({ obj: r1, x: 0, y: 0.015, z: 0.01 });
      subRotors.push({ obj: r2, x: 0.012, y: 0, z: -0.01 });
      disposables.push(ringGeo, ringMat);
    } else if (mode === "web-development") {
      const planeGeo = new THREE.PlaneGeometry(3.8, 3.8, 12, 12);
      const planeMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        wireframe: true,
        transparent: true,
        opacity: 0.38,
      });
      const gridPlane = new THREE.Mesh(planeGeo, planeMat);
      gridPlane.rotation.x = -Math.PI / 3;
      gridPlane.position.y = -0.6;
      root.add(gridPlane);
      disposables.push(planeGeo, planeMat);

      const prismGeo = new THREE.DodecahedronGeometry(1.15, 0);
      const prismMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x4338ca,
        emissiveIntensity: 0.8,
        wireframe: true,
      });
      const prism = new THREE.Mesh(prismGeo, prismMat);
      prism.position.y = 0.25;
      root.add(prism);
      subRotors.push({ obj: prism, x: 0.008, y: 0.015, z: 0 });
      disposables.push(prismGeo, prismMat);
      addParticleHalo(140, 2.1, 0x38bdf8);
    } else if (mode === "software-engineering") {
      const boxGeo = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      const edgeGeo = new THREE.EdgesGeometry(boxGeo);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
      const cubeMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        emissive: 0x312e81,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.45,
      });
      disposables.push(boxGeo, edgeGeo, lineMat, cubeMat);

      const coords = [-0.85, 0, 0.85];
      coords.forEach((x) => {
        coords.forEach((y) => {
          if (Math.abs(x) + Math.abs(y) < 1.8) {
            const g = new THREE.Group();
            g.position.set(x, y, (x * y) % 2 === 0 ? 0.35 : -0.35);
            g.add(new THREE.Mesh(boxGeo, cubeMat));
            g.add(new THREE.LineSegments(edgeGeo, lineMat));
            root.add(g);
            subRotors.push({ obj: g, x: 0.006, y: 0.008, z: 0 });
          }
        });
      });
    } else if (mode === "iot") {
      const hubGeo = new THREE.SphereGeometry(0.55, 18, 18);
      const hubMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x065f46,
        emissiveIntensity: 0.9,
      });
      root.add(new THREE.Mesh(hubGeo, hubMat));
      disposables.push(hubGeo, hubMat);

      const nodeGeo = new THREE.SphereGeometry(0.09, 10, 10);
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const linePts: number[] = [];
      const sensorCount = isMobile ? 10 : 16;
      for (let i = 0; i < sensorCount; i++) {
        const a = (i / sensorCount) * Math.PI * 2;
        const r = 1.65 + (i % 2) * 0.45;
        const y = Math.sin(i * 1.3) * 0.85;
        const vx = Math.cos(a) * r;
        const vz = Math.sin(a) * r;
        const m = new THREE.Mesh(nodeGeo, nodeMat);
        m.position.set(vx, y, vz);
        root.add(m);
        linePts.push(0, 0, 0, vx, y, vz);
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.45,
      });
      root.add(new THREE.LineSegments(lineGeo, lineMat));
      disposables.push(nodeGeo, nodeMat, lineGeo, lineMat);
    } else if (mode === "robotics-automation") {
      const radii = [1.85, 1.4, 0.95];
      const colors = [0xf59e0b, 0x38bdf8, 0xa855f7];
      radii.forEach((r, idx) => {
        const tGeo = new THREE.TorusGeometry(r, 0.045, 14, 72);
        const tMat = new THREE.MeshStandardMaterial({
          color: colors[idx],
          emissive: colors[idx],
          emissiveIntensity: 0.45,
        });
        const ring = new THREE.Mesh(tGeo, tMat);
        ring.rotation.x = idx * 0.65;
        ring.rotation.y = idx * 0.8;
        root.add(ring);
        subRotors.push({
          obj: ring,
          x: 0.008 * (idx + 1),
          y: -0.01 * (idx + 1),
          z: 0.005,
        });
        disposables.push(tGeo, tMat);
      });
      const coreGeo = new THREE.SphereGeometry(0.38, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      root.add(new THREE.Mesh(coreGeo, coreMat));
      disposables.push(coreGeo, coreMat);
    } else if (mode === "research-development") {
      const nucleusGeo = new THREE.IcosahedronGeometry(0.65, 1);
      const nucleusMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x581c87,
        emissiveIntensity: 1,
      });
      root.add(new THREE.Mesh(nucleusGeo, nucleusMat));
      disposables.push(nucleusGeo, nucleusMat);

      for (let i = 0; i < 3; i++) {
        const oGeo = new THREE.TorusGeometry(1.75, 0.025, 10, 88);
        const oMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x22d3ee : 0xa855f7,
          transparent: true,
          opacity: 0.72,
        });
        const orbit = new THREE.Mesh(oGeo, oMat);
        orbit.rotation.x = Math.PI / 3;
        orbit.rotation.y = (i * Math.PI) / 3;
        root.add(orbit);
        subRotors.push({ obj: orbit, x: 0.006, y: 0.01, z: 0.012 });
        disposables.push(oGeo, oMat);
      }
      addParticleHalo(180, 2.1, 0xc084fc);
    } else {
      // experimental
      const knotGeo = new THREE.TorusKnotGeometry(
        1.1,
        0.3,
        isMobile ? 96 : 150,
        isMobile ? 16 : 26
      );
      const knotMat = new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.9,
        wireframe: true,
      });
      root.add(new THREE.Mesh(knotGeo, knotMat));
      disposables.push(knotGeo, knotMat);
      addParticleHalo(220, 2.2, 0x38bdf8);
    }

    const light1 = new THREE.PointLight(0xa855f7, 45, 22);
    light1.position.set(3, 3, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x22d3ee, 45, 22);
    light2.position.set(-3, -2, 3);
    scene.add(light2);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0.003;
    let velY = 0.006;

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
      if (!reduced) {
        if (!isDragging) {
          velX *= 0.96;
          velY = velY * 0.96 + 0.004 * 0.04;
          root.rotation.x += velX + 0.0018;
          root.rotation.y += velY + 0.0035;
        }
        subRotors.forEach((s) => {
          s.obj.rotation.x += s.x;
          s.obj.rotation.y += s.y;
          s.obj.rotation.z += s.z;
        });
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

  if (webglFailed) {
    return (
      <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center bg-gradient-to-br from-violet-950/60 via-obsidian to-cyan-950/50 p-6 text-center">
        <div className="h-24 w-24 rounded-full border-2 border-dashed border-cyan-400/50 flex items-center justify-center animate-spin-slow">
          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 opacity-75 blur-[2px]" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-cyan-300">
          {mode.replace("-", " ")} Simulation Standby
        </p>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full min-h-[280px] touch-none" />;
}
