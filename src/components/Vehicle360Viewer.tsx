'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface Vehicle360ViewerProps {
  initialPaintColor?: string;
  initialUnderglowColor?: string;
}

export default function Vehicle360Viewer({
  initialPaintColor = '#00f0ff',
  initialUnderglowColor = '#00f0ff'
}: Vehicle360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [paintColor, setPaintColor] = useState(initialPaintColor);
  const [underglowColor, setUnderglowColor] = useState(initialUnderglowColor);
  const [isRotating, setIsRotating] = useState(true);

  // References to meshes for updating colors dynamically
  const chassisMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const underglowLightRef = useRef<THREE.PointLight | null>(null);
  const underglowMeshMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const colors = [
    { name: 'Electric Cyan', hex: '#00f0ff' },
    { name: 'Crimson Red', hex: '#ff0055' },
    { name: 'Matte Charcoal', hex: '#1e293b' },
    { name: 'Sunburst Gold', hex: '#eab308' },
    { name: 'Deep Purple', hex: '#7000ff' }
  ];

  const underglowColors = [
    { name: 'Cyan Glow', hex: '#00f0ff' },
    { name: 'Purple Glow', hex: '#7000ff' },
    { name: 'Red Glow', hex: '#ff0055' },
    { name: 'Green Glow', hex: '#22c55e' }
  ];

  useEffect(() => {
    if (chassisMaterialRef.current) {
      chassisMaterialRef.current.color.set(paintColor);
    }
  }, [paintColor]);

  useEffect(() => {
    if (underglowLightRef.current && underglowMeshMaterialRef.current) {
      underglowLightRef.current.color.set(underglowColor);
      underglowMeshMaterialRef.current.color.set(underglowColor);
    }
  }, [underglowColor]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Dimensions
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight || 400;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = null; // transparent background to blend with our web app

    // Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5, 2.5, 5);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Clear container and append
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // prevent going below ground
    controls.minDistance = 3;
    controls.maxDistance = 10;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 10, 7);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00f0ff, 0.6);
    dirLight2.position.set(-5, 5, -5);
    scene.add(dirLight2);

    // Car Body Materials
    const paintMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(paintColor),
      roughness: 0.15,
      metalness: 0.85,
    });
    chassisMaterialRef.current = paintMaterial;

    const glassMaterial = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.6,
    });

    const tireMaterial = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.8,
    });

    const metalMaterial = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      roughness: 0.2,
      metalness: 0.8,
    });

    const lightMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    // Procedural Car Group
    const carGroup = new THREE.Group();

    // Chassis Base
    const chassisGeo = new THREE.BoxGeometry(3, 0.3, 1.5);
    const chassisMesh = new THREE.Mesh(chassisGeo, paintMaterial);
    chassisMesh.position.y = 0.4;
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    carGroup.add(chassisMesh);

    // Cabin
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.5, 1.2);
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMaterial);
    cabinMesh.position.set(-0.2, 0.8, 0);
    cabinMesh.castShadow = true;
    carGroup.add(cabinMesh);

    // Spoiler
    const spoilerPostGeo = new THREE.BoxGeometry(0.1, 0.3, 1.2);
    const spoilerPost = new THREE.Mesh(spoilerPostGeo, paintMaterial);
    spoilerPost.position.set(-1.3, 0.6, 0);
    carGroup.add(spoilerPost);

    const spoilerGeo = new THREE.BoxGeometry(0.3, 0.05, 1.4);
    const spoiler = new THREE.Mesh(spoilerGeo, paintMaterial);
    spoiler.position.set(-1.3, 0.75, 0);
    spoiler.rotation.z = -0.1;
    spoiler.castShadow = true;
    carGroup.add(spoiler);

    // Headlights
    const headlightGeo = new THREE.BoxGeometry(0.1, 0.1, 0.3);
    const leftHeadlight = new THREE.Mesh(headlightGeo, lightMaterial);
    leftHeadlight.position.set(1.5, 0.45, 0.5);
    const rightHeadlight = leftHeadlight.clone();
    rightHeadlight.position.z = -0.5;
    carGroup.add(leftHeadlight);
    carGroup.add(rightHeadlight);

    // Wheels (4 cylinders)
    const wheelGroup = new THREE.Group();
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 24);
    wheelGeo.rotateX(Math.PI / 2);

    const wheels: THREE.Mesh[] = [];
    const wheelPositions = [
      [1.0, 0.35, 0.8],  // Front Right
      [1.0, 0.35, -0.8], // Front Left
      [-1.0, 0.35, 0.8], // Rear Right
      [-1.0, 0.35, -0.8] // Rear Left
    ];

    wheelPositions.forEach((pos, idx) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMaterial);
      wheel.position.set(pos[0], pos[1], pos[2]);
      wheel.castShadow = true;
      
      // Rims
      const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.32, 12);
      rimGeo.rotateX(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, metalMaterial);
      wheel.add(rim);

      wheelGroup.add(wheel);
      wheels.push(wheel);
    });
    carGroup.add(wheelGroup);

    // Underglow Neon
    const underglowMeshMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(underglowColor),
      transparent: true,
      opacity: 0.7,
    });
    underglowMeshMaterialRef.current = underglowMeshMat;

    const underglowGeo = new THREE.PlaneGeometry(2.5, 1.2);
    const underglow = new THREE.Mesh(underglowGeo, underglowMeshMat);
    underglow.rotation.x = -Math.PI / 2;
    underglow.position.y = 0.05;
    carGroup.add(underglow);

    const underglowLight = new THREE.PointLight(new THREE.Color(underglowColor), 2, 3);
    underglowLight.position.set(0, 0.1, 0);
    underglowLightRef.current = underglowLight;
    carGroup.add(underglowLight);

    scene.add(carGroup);

    // Ground Cyber Grid
    const gridHelper = new THREE.GridHelper(20, 40, 0x00f0ff, 0x1e293b);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // Ground plane to receive shadows
    const shadowPlaneGeo = new THREE.PlaneGeometry(30, 30);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.4 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Animation Loop
    const clock = new THREE.Clock();
    let animFrameId: number;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Spin Wheels to simulate driving
      wheels.forEach(wheel => {
        wheel.rotation.z = -elapsedTime * 4;
      });

      // Slowly float car up and down
      carGroup.position.y = Math.sin(elapsedTime * 2) * 0.05;

      // Auto-rotation if enabled
      if (isRotating) {
        carGroup.rotation.y = elapsedTime * 0.15;
      } else {
        carGroup.rotation.y = 0;
      }

      // Update grid positioning to simulate road motion
      gridHelper.position.z = (elapsedTime * 2) % 0.5;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animFrameId);
      controls.dispose();
      renderer.dispose();
    };
  }, [isRotating]);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* 3D Render Canvas Container */}
      <div className="relative w-full h-[320px] sm:h-[400px] rounded-2xl bg-slate-950/40 border border-white/5 overflow-hidden flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        
        {/* Controls Overlay */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={() => setIsRotating(!isRotating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isRotating
                ? 'bg-primary/10 border-primary text-primary shadow-[0_0_10px_rgba(0,240,255,0.15)]'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {isRotating ? 'Auto Rotate: ON' : 'Auto Rotate: OFF'}
          </button>
        </div>

        <div className="absolute bottom-4 left-4 bg-slate-950/80 border border-white/10 rounded-lg px-3 py-1.5 text-[10px] text-slate-400 font-mono tracking-wider">
          🖱️ DRAG TO ROTATE | SCROLL TO ZOOM
        </div>
      </div>

      {/* Showroom Paint Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/40 border border-white/5 p-5 rounded-2xl">
        {/* Body Paint */}
        <div>
          <h4 className="text-xs font-mono tracking-widest text-slate-400 uppercase mb-3">Chassis Paint Color</h4>
          <div className="flex gap-2">
            {colors.map((c) => (
              <button
                key={c.hex}
                onClick={() => setPaintColor(c.hex)}
                className={`w-9 h-9 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                  paintColor === c.hex
                    ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                    : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              >
                {paintColor === c.hex && (
                  <span className="w-2.5 h-2.5 rounded-full bg-white mix-blend-difference" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Underglow Neon */}
        <div>
          <h4 className="text-xs font-mono tracking-widest text-slate-400 uppercase mb-3">Neon Underglow</h4>
          <div className="flex gap-2">
            {underglowColors.map((uc) => (
              <button
                key={uc.hex}
                onClick={() => setUnderglowColor(uc.hex)}
                className={`w-9 h-9 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                  underglowColor === uc.hex
                    ? 'scale-110'
                    : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: 'transparent',
                  borderColor: uc.hex,
                  boxShadow: underglowColor === uc.hex ? `0 0 15px ${uc.hex}` : 'none'
                }}
                title={uc.name}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: uc.hex }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
