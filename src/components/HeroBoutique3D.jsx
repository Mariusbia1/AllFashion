import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const DEFAULT_SHOWROOM_ITEMS = [
  { image: '/assets/img/creation-1.jpg', title: 'Costume Croisé 3 Pièces' },
  { image: '/images/look-imprime-2.jpg', title: 'Gilet Signature Créateur' },
  { image: '/assets/img/creation-2.jpg', title: 'Robe Sculpturale Monochrome' },
  { image: '/images/look-argent-1.jpg', title: 'Silhouette Argentée' },
  { image: '/assets/img/creation-3.jpg', title: 'Veste Tailleur Structurée' },
  { image: '/images/chemise-imprimee.jpg', title: 'Chemise Atelier Imprimée' },
  { image: '/assets/img/creation-4.jpg', title: 'Ensemble Street-Chic' },
  { image: '/images/look-argent-2.jpg', title: 'Coupe Éditoriale' },
  { image: '/assets/img/creation-5.jpg', title: 'Tunique Contemporaine' },
  { image: '/images/look-imprime-1.jpg', title: 'Édition Atelier' }
];

export default function HeroBoutique3D({ items = [] }) {
  const containerRef = useRef(null);
  const itemsKey = (items || [])
    .map((it) => it?.image || (it?.images && it.images[0]) || '')
    .filter(Boolean)
    .join('|');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x050505, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Scène & brouillard architectural noir profond
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.FogExp2(0x050505, 0.042);

    // Caméra positionnée à hauteur d'œil dans l'allée de la boutique
    const baseFov = isMobile ? 58 : 48;
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 90);
    camera.position.set(0, 1.65, 6);

    // Éclairage de showroom haute couture
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.35);
    keyLight.position.set(0, 10, 8);
    scene.add(keyLight);

    const rimLeft = new THREE.PointLight(0xe5e7eb, 18, 28, 1.6);
    rimLeft.position.set(-5, 4.5, 2);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0xf3efe6, 18, 28, 1.6);
    rimRight.position.set(5, 4.5, -4);
    scene.add(rimRight);

    // Sol de la boutique (marbre noir / béton ciré + lignes architecturales)
    const floorGroup = new THREE.Group();
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090909,
      roughness: 0.28,
      metalness: 0.55
    });
    const floorGeo = new THREE.PlaneGeometry(34, 140);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -40);
    floorGroup.add(floorMesh);

    // Lignes de perspective de l'allée du showroom (rails au sol)
    const railMat = new THREE.MeshBasicMaterial({
      color: 0x262626,
      transparent: true,
      opacity: 0.75
    });
    const railGeo = new THREE.PlaneGeometry(0.03, 140);
    [-2.1, 2.1, -6.4, 6.4].forEach((xPos) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.rotation.x = -Math.PI / 2;
      rail.position.set(xPos, 0.005, -40);
      floorGroup.add(rail);
    });
    scene.add(floorGroup);

    // Liste des tenues exposées (fusion des vraies photos de l'atelier + produits dynamiques)
    const mergedImages = [];
    const seen = new Set();
    const pushItem = (img) => {
      if (img && typeof img === 'string' && !seen.has(img)) {
        seen.add(img);
        mergedImages.push(img);
      }
    };
    DEFAULT_SHOWROOM_ITEMS.forEach((it) => pushItem(it.image));
    if (itemsKey) {
      itemsKey.split('|').forEach((img) => pushItem(img));
    }

    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = mergedImages.map((src) => {
      const tex = textureLoader.load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return tex;
    });

    // Paramètres du couloir infini de la boutique
    const SEGMENT_SPACING = 6.2;
    const NUM_SEGMENTS = 10;
    const CORRIDOR_LENGTH = SEGMENT_SPACING * NUM_SEGMENTS;
    const Z_START = 4; // juste derrière la caméra pour un passage fluide

    // Géométries partagées (performance maximale)
    const archPillarGeo = new THREE.BoxGeometry(0.06, 5.2, 0.06);
    const archBeamGeo = new THREE.BoxGeometry(11.6, 0.06, 0.06);
    const lightStripGeo = new THREE.BoxGeometry(3.8, 0.025, 0.04);
    const rackBarGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.55, 12);
    const hangerStemGeo = new THREE.CylinderGeometry(0.008, 0.008, 1.35, 8);
    const frameGeo = new THREE.BoxGeometry(2.26, 2.98, 0.05);
    const artworkGeo = new THREE.PlaneGeometry(2.12, 2.84);
    const plinthGeo = new THREE.BoxGeometry(2.4, 0.08, 0.55);
    const floorGlowGeo = new THREE.PlaneGeometry(2.6, 0.8);

    const metalDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e1e20,
      roughness: 0.35,
      metalness: 0.85
    });
    const chromeTrimMat = new THREE.MeshStandardMaterial({
      color: 0x7a7a80,
      roughness: 0.25,
      metalness: 0.9
    });
    const lightStripMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.48
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x111112,
      roughness: 0.4,
      metalness: 0.5
    });
    const floorGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide
    });

    const disposables = [
      floorGeo,
      railGeo,
      archPillarGeo,
      archBeamGeo,
      lightStripGeo,
      rackBarGeo,
      hangerStemGeo,
      frameGeo,
      artworkGeo,
      plinthGeo,
      floorGlowGeo,
      floorMat,
      railMat,
      metalDarkMat,
      chromeTrimMat,
      lightStripMat,
      plinthMat,
      floorGlowMat
    ];

    // Construction d'un présentoir / portant de stylisme
    const createGarmentDisplay = (side, texture) => {
      const display = new THREE.Group();

      // Tringle supérieure suspendue (style portant de boutique de luxe)
      const rackBar = new THREE.Mesh(rackBarGeo, chromeTrimMat);
      rackBar.rotation.z = Math.PI / 2;
      rackBar.position.set(0, 3.62, 0);
      display.add(rackBar);

      // Deux fines tiges de suspension vers le plafond
      [-1.08, 1.08].forEach((sx) => {
        const stem = new THREE.Mesh(hangerStemGeo, metalDarkMat);
        stem.position.set(sx, 4.3, 0);
        display.add(stem);
      });

      // Cadre d'exposition fin noir métallisé
      const frame = new THREE.Mesh(frameGeo, metalDarkMat);
      frame.position.set(0, 2.02, 0);
      display.add(frame);

      // Visuel de la tenue / création exposée
      const artMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.45,
        metalness: 0.08
      });
      disposables.push(artMat);

      const artFront = new THREE.Mesh(artworkGeo, artMat);
      artFront.position.set(0, 2.02, 0.028);
      display.add(artFront);

      const artBack = new THREE.Mesh(artworkGeo, artMat);
      artBack.position.set(0, 2.02, -0.028);
      artBack.rotation.y = Math.PI;
      display.add(artBack);

      // Socle minimaliste au sol sous la création
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.set(0, 0.04, 0);
      display.add(plinth);

      // Halo lumineux subtil au sol
      const glow = new THREE.Mesh(floorGlowGeo, floorGlowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0, 0.01, 0.35);
      display.add(glow);

      // Positionnement sur le côté gauche ou droit, légèrement tourné vers le visiteur
      const xOffset = isMobile ? 2.85 : 3.95;
      display.position.set(side * xOffset, 0, 0);
      display.rotation.y = -side * 0.42;

      return display;
    };

    // Création des travées de la boutique (arches + vêtements à gauche et à droite)
    const segments = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = new THREE.Group();
      seg.position.z = Z_START - i * SEGMENT_SPACING;

      // Portique architectural minimaliste
      const leftPillar = new THREE.Mesh(archPillarGeo, metalDarkMat);
      leftPillar.position.set(-5.8, 2.6, 0);
      seg.add(leftPillar);

      const rightPillar = new THREE.Mesh(archPillarGeo, metalDarkMat);
      rightPillar.position.set(5.8, 2.6, 0);
      seg.add(rightPillar);

      const topBeam = new THREE.Mesh(archBeamGeo, metalDarkMat);
      topBeam.position.set(0, 5.2, 0);
      seg.add(topBeam);

      // Rampe lumineuse au plafond (effet défilé / galerie)
      const lightStrip = new THREE.Mesh(lightStripGeo, lightStripMat);
      lightStrip.position.set(0, 5.15, 0);
      seg.add(lightStrip);

      // Tenue exposée à gauche et tenue exposée à droite (décalées en profondeur pour le rythme)
      const leftTex = loadedTextures[(i * 2) % loadedTextures.length];
      const rightTex = loadedTextures[(i * 2 + 1) % loadedTextures.length];

      const leftDisplay = createGarmentDisplay(-1, leftTex);
      leftDisplay.position.z = -0.8;
      seg.add(leftDisplay);

      const rightDisplay = createGarmentDisplay(1, rightTex);
      rightDisplay.position.z = -3.8;
      seg.add(rightDisplay);

      scene.add(seg);
      segments.push(seg);
    }

    // Fines particules lumineuses d'atelier en suspension dans la boutique
    const particleCount = isMobile ? 60 : 120;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 1] = Math.random() * 5.2 + 0.3;
      particlePositions[i * 3 + 2] = Z_START - Math.random() * CORRIDOR_LENGTH;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.032,
      transparent: true,
      opacity: 0.32
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Contrôle interactif du curseur (regard + accélération de la visite)
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    let lastPointer = { x: null, y: null };
    let cursorBoost = 0;

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      targetMouse.x = Math.max(-1, Math.min(1, nx));
      targetMouse.y = Math.max(-1, Math.min(1, ny));

      // Calcul de la vitesse du curseur pour accélérer l'avancée dans la boutique
      if (lastPointer.x !== null && lastPointer.y !== null) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        const velocity = Math.hypot(dx, dy);
        cursorBoost = Math.min(11.5, cursorBoost + velocity * 0.085);
      }
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
    };

    const handlePointerLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
      lastPointer.x = null;
      lastPointer.y = null;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;
    let currentSpeed = 1.65;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Lissage du regard
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;

      // Décroissance douce du boost d'accélération
      cursorBoost *= Math.pow(0.08, delta);
      const baseSpeed = 1.75;
      const targetSpeed = baseSpeed + cursorBoost;
      currentSpeed += (targetSpeed - currentSpeed) * 0.08;

      // Avancée infinie des travées de la boutique vers le visiteur
      const moveZ = currentSpeed * delta;
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        seg.position.z += moveZ;
        if (seg.position.z > Z_START + SEGMENT_SPACING) {
          seg.position.z -= CORRIDOR_LENGTH;
        }
      }

      // Défilement synchronisé des particules d'atmosphère
      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let pz = posAttr.getZ(i) + moveZ * 0.85;
        if (pz > Z_START + 2) {
          pz -= CORRIDOR_LENGTH;
        }
        posAttr.setZ(i, pz);
      }
      posAttr.needsUpdate = true;

      // Légère respiration de marche + orientation du regard dans le showroom
      const walkBob = Math.sin(elapsed * (1.8 + currentSpeed * 0.35)) * 0.035;
      camera.position.x = currentMouse.x * 1.15;
      camera.position.y = 1.65 + currentMouse.y * 0.32 + walkBob;

      // Ouverture subtile du champ de vision lors de l'accélération
      const desiredFov = baseFov + Math.min(7, (currentSpeed - baseSpeed) * 0.85);
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * 0.08;
        camera.updateProjectionMatrix();
      }

      camera.lookAt(currentMouse.x * 2.2, 1.7 + currentMouse.y * 0.45, -14);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      loadedTextures.forEach((tex) => tex.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [itemsKey]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#050505',
        zIndex: 1
      }}
    />
  );
}
