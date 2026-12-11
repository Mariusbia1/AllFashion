import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const DEFAULT_SHOWROOM_ITEMS = [
  { image: '/assets/img/creation-1.jpg', title: 'COSTUME CROISÉ', tag: 'SUR-MESURE' },
  { image: '/images/look-imprime-2.jpg', title: 'GILET SIGNATURE', tag: 'CRÉATEUR' },
  { image: '/assets/img/creation-2.jpg', title: 'ROBE SCULPTURALE', tag: 'HAUTE COUTURE' },
  { image: '/images/look-argent-1.jpg', title: 'SILHOUETTE ARGENT', tag: 'ÉDITION PRIVÉE' },
  { image: '/assets/img/creation-3.jpg', title: 'VESTE TAILLEUR', tag: 'ATELIER' },
  { image: '/images/chemise-imprimee.jpg', title: 'CHEMISE ATELIER', tag: 'PRÊT-À-PORTER' },
  { image: '/assets/img/creation-4.jpg', title: 'ENSEMBLE STREET-CHIC', tag: 'COLLECTION' },
  { image: '/images/look-argent-2.jpg', title: 'COUPE ÉDITORIALE', tag: 'SUR-MESURE' },
  { image: '/assets/img/creation-5.jpg', title: 'TUNIQUE MODERNE', tag: 'ATELIER' },
  { image: '/images/look-imprime-1.jpg', title: 'PIÈCE SIGNATURE', tag: 'CRÉATEUR' }
];

/**
 * Génère la texture HD de l'enseigne monumentale "ALLFASHION" (style maison de luxe)
 */
function createFacadeSignTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Fond noir mat architectural
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Double filet champagne/or très fin
  ctx.strokeStyle = 'rgba(212, 193, 156, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);

  // Halo lumineux subtil derrière le nom de la maison
  const glow = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height * 0.46,
    20,
    canvas.width / 2,
    canvas.height * 0.46,
    680
  );
  glow.addColorStop(0, 'rgba(255, 248, 235, 0.16)');
  glow.addColorStop(1, 'rgba(255, 248, 235, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Nom de la marque "ALLFASHION" en sérif luxe espacé
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255, 244, 224, 0.45)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 132px "Playfair Display", Georgia, "Times New Roman", serif';
  ctx.fillText('A L L F A S H I O N', canvas.width / 2, canvas.height * 0.46);

  // Sous-titre maison de couture
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#D4C19C';
  ctx.font = '500 28px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('M A I S O N   D E   C O U T U R E   •   C O T O N O U', canvas.width / 2, canvas.height * 0.74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Génère une texture procédurale élégante de marbre noir veiné pour le sol
 */
function createMarbleFloorTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#08080a';
  ctx.fillRect(0, 0, 1024, 1024);

  // Nuages de profondeur marbre sombre
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 90 + Math.random() * 220;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.025)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  // Fines veines de marbre gris/champagne
  for (let v = 0; v < 22; v++) {
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    ctx.moveTo(x, y);
    for (let s = 0; s < 12; s++) {
      x += (Math.random() - 0.35) * 140;
      y += (Math.random() - 0.35) * 140;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 4 === 0
      ? 'rgba(212, 193, 156, 0.075)'
      : 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.7 + Math.random() * 1.4;
    ctx.stroke();
  }

  // Jointures de grandes dalles architecturales
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.strokeRect(512, 0, 512, 512);
  ctx.strokeRect(0, 512, 512, 512);
  ctx.strokeRect(512, 512, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Génère un cartel élégant de musée/boutique sous chaque pièce exposée
 */
function createPlaqueTexture(index, title, tag, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0d0d0f';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = 'rgba(212, 193, 156, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 504, 120);

  const numStr = `N° ${String(index + 1).padStart(2, '0')}`;
  ctx.fillStyle = '#D4C19C';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(numStr, 26, 44);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.font = '500 18px "Inter", sans-serif';
  ctx.fillText((tag || 'ATELIER').toUpperCase(), 486, 44);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 28px "Playfair Display", Georgia, serif';
  ctx.fillText((title || 'CRÉATION ALLFASHION').slice(0, 24), 26, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

export default function HeroBoutique3D({ items = [] }) {
  const containerRef = useRef(null);
  const itemsKey = (items || [])
    .map((it) => `${it?.image || (it?.images && it.images[0]) || ''}::${it?.title || ''}`)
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
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x060608, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060608);
    scene.fog = new THREE.FogExp2(0x060608, 0.033);

    const baseFov = isMobile ? 56 : 46;
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 110);
    // Départ juste devant la façade monumentale de la boutique
    camera.position.set(0, 1.8, 12.5);

    // Éclairage architectural de grande maison (chaud + neutre galerie)
    const ambientLight = new THREE.AmbientLight(0xf6f2ea, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
    keyLight.position.set(0, 12, 14);
    scene.add(keyLight);

    const entranceSpot = new THREE.PointLight(0xffe8c8, 26, 26, 1.5);
    entranceSpot.position.set(0, 5.4, 8.2);
    scene.add(entranceSpot);

    const galleryLightLeft = new THREE.PointLight(0xfff3de, 22, 34, 1.5);
    galleryLightLeft.position.set(-4.5, 4.6, -4);
    scene.add(galleryLightLeft);

    const galleryLightRight = new THREE.PointLight(0xeef2f7, 22, 34, 1.5);
    galleryLightRight.position.set(4.5, 4.6, -12);
    scene.add(galleryLightRight);

    const disposables = [];
    const texturesToDispose = [];

    // Matériaux nobles (marbre, pierre sombre, laiton champagne brossé, verre fumé)
    const marbleTex = createMarbleFloorTexture(maxAniso);
    texturesToDispose.push(marbleTex);

    const floorMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.22,
      metalness: 0.45
    });
    const obsidianStoneMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d10,
      roughness: 0.52,
      metalness: 0.25
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      roughness: 0.32,
      metalness: 0.85
    });
    const champagneBrassMat = new THREE.MeshStandardMaterial({
      color: 0xd4c19c,
      roughness: 0.28,
      metalness: 0.92
    });
    const warmLightMat = new THREE.MeshBasicMaterial({
      color: 0xfff3dd,
      transparent: true,
      opacity: 0.78
    });
    const matPassePartout = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.85,
      metalness: 0.02
    });
    const glassDoorMat = new THREE.MeshPhysicalMaterial({
      color: 0x16161a,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.55,
      transparent: true,
      opacity: 0.42
    });

    disposables.push(
      floorMat,
      obsidianStoneMat,
      darkMetalMat,
      champagneBrassMat,
      warmLightMat,
      matPassePartout,
      glassDoorMat
    );

    // Sol en marbre noir veiné + fines bordures laiton de l'allée royale
    const floorGeo = new THREE.PlaneGeometry(36, 170);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -50);
    scene.add(floorMesh);

    const brassLineGeo = new THREE.PlaneGeometry(0.028, 170);
    [-2.45, 2.45].forEach((xPos) => {
      const line = new THREE.Mesh(brassLineGeo, champagneBrassMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(xPos, 0.006, -50);
      scene.add(line);
    });
    disposables.push(floorGeo, brassLineGeo);

    // =========================================================================
    // FAÇADE MONUMENTALE D'ENTRÉE DE LA BOUTIQUE "ALLFASHION" + PORTES VITRÉES
    // =========================================================================
    const entranceGroup = new THREE.Group();
    entranceGroup.position.set(0, 0, 5.2);

    // Colonnes architecturales en pierre noire encadrant l'entrée
    const facadePillarGeo = new THREE.BoxGeometry(1.3, 6.4, 0.85);
    [-4.1, 4.1].forEach((x) => {
      const col = new THREE.Mesh(facadePillarGeo, obsidianStoneMat);
      col.position.set(x, 3.2, 0);
      entranceGroup.add(col);

      // Filet vertical en laiton sur chaque colonne
      const trimGeo = new THREE.BoxGeometry(0.04, 6.2, 0.88);
      const trim = new THREE.Mesh(trimGeo, champagneBrassMat);
      trim.position.set(x > 0 ? x - 0.65 : x + 0.65, 3.1, 0);
      entranceGroup.add(trim);
      disposables.push(trimGeo);
    });

    // Fronton supérieur monumental
    const lintelGeo = new THREE.BoxGeometry(9.6, 1.85, 0.9);
    const lintel = new THREE.Mesh(lintelGeo, obsidianStoneMat);
    lintel.position.set(0, 5.45, 0);
    entranceGroup.add(lintel);

    // Enseigne lumineuse "ALLFASHION — MAISON DE COUTURE"
    const signTex = createFacadeSignTexture(maxAniso);
    texturesToDispose.push(signTex);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signGeo = new THREE.PlaneGeometry(6.8, 1.7);
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set(0, 5.45, 0.465);
    entranceGroup.add(signMesh);

    // Ligne lumineuse chaude sous le fronton (éclairage de seuil)
    const thresholdGlowGeo = new THREE.BoxGeometry(6.8, 0.035, 0.08);
    const thresholdGlow = new THREE.Mesh(thresholdGlowGeo, warmLightMat);
    thresholdGlow.position.set(0, 4.5, 0.42);
    entranceGroup.add(thresholdGlow);

    // Deux grandes portes vitrées coulissantes avec poignées champagne
    const doorWidth = 3.4;
    const doorHeight = 4.48;
    const doorGeo = new THREE.BoxGeometry(doorWidth, doorHeight, 0.05);
    const doorFrameVertGeo = new THREE.BoxGeometry(0.055, doorHeight, 0.07);
    const doorHandleGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.45, 12);

    const createGlassDoor = (side) => {
      const door = new THREE.Group();
      const pane = new THREE.Mesh(doorGeo, glassDoorMat);
      pane.position.set(0, doorHeight / 2, 0);
      door.add(pane);

      const innerEdge = new THREE.Mesh(doorFrameVertGeo, champagneBrassMat);
      innerEdge.position.set(-side * (doorWidth / 2 - 0.03), doorHeight / 2, 0);
      door.add(innerEdge);

      const handle = new THREE.Mesh(doorHandleGeo, champagneBrassMat);
      handle.position.set(-side * (doorWidth / 2 - 0.24), 1.65, 0.08);
      door.add(handle);

      door.position.set(side * (doorWidth / 2), 0, 0.08);
      return door;
    };

    const leftDoor = createGlassDoor(-1);
    const rightDoor = createGlassDoor(1);
    entranceGroup.add(leftDoor, rightDoor);

    scene.add(entranceGroup);
    disposables.push(
      facadePillarGeo,
      lintelGeo,
      signMat,
      signGeo,
      thresholdGlowGeo,
      doorGeo,
      doorFrameVertGeo,
      doorHandleGeo
    );

    // =========================================================================
    // LISTE DES CRÉATIONS EXPOSÉES DANS LA GALERIE
    // =========================================================================
    const showcaseList = [];
    const seenImgs = new Set();
    const registerItem = (image, title, tag) => {
      if (image && typeof image === 'string' && !seenImgs.has(image)) {
        seenImgs.add(image);
        showcaseList.push({ image, title, tag });
      }
    };
    DEFAULT_SHOWROOM_ITEMS.forEach((it) => registerItem(it.image, it.title, it.tag));
    (items || []).forEach((it) =>
      registerItem(
        it?.image || (it?.images && it.images[0]),
        it?.title || it?.name || 'CRÉATION ATELIER',
        it?.badge || it?.category || 'SUR-MESURE'
      )
    );

    const textureLoader = new THREE.TextureLoader();
    const loadedShowcases = showcaseList.map((item, idx) => {
      const tex = textureLoader.load(item.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      texturesToDispose.push(tex);

      const plaqueTex = createPlaqueTexture(idx, item.title, item.tag, maxAniso);
      texturesToDispose.push(plaqueTex);

      return { ...item, tex, plaqueTex };
    });

    // =========================================================================
    // GALERIE HAUTE COUTURE EN BOUCLE INFINIE (NICHES, PORTANTS & VITRINES)
    // =========================================================================
    const SEGMENT_SPACING = 7.4;
    const NUM_SEGMENTS = 9;
    const CORRIDOR_LENGTH = SEGMENT_SPACING * NUM_SEGMENTS;
    const GALLERY_START_Z = -1.5;

    const archPillarGeo = new THREE.BoxGeometry(0.16, 5.6, 0.24);
    const archBeamGeo = new THREE.BoxGeometry(12.2, 0.16, 0.24);
    const ceilingStripGeo = new THREE.BoxGeometry(4.4, 0.025, 0.05);
    const alcoveBackGeo = new THREE.BoxGeometry(2.9, 4.1, 0.08);
    const alcoveLightGeo = new THREE.BoxGeometry(2.55, 0.03, 0.06);
    const brassRailGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.55, 12);
    const brassStemGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.62, 8);
    const outerFrameGeo = new THREE.BoxGeometry(2.38, 3.06, 0.06);
    const passePartoutGeo = new THREE.PlaneGeometry(2.26, 2.94);
    const artworkGeo = new THREE.PlaneGeometry(2.04, 2.70);
    const plinthGeo = new THREE.BoxGeometry(2.75, 0.14, 0.65);
    const plaqueGeo = new THREE.PlaneGeometry(1.45, 0.36);

    disposables.push(
      archPillarGeo,
      archBeamGeo,
      ceilingStripGeo,
      alcoveBackGeo,
      alcoveLightGeo,
      brassRailGeo,
      brassStemGeo,
      outerFrameGeo,
      passePartoutGeo,
      artworkGeo,
      plinthGeo,
      plaqueGeo
    );

    const createCoutureShowcase = (side, itemData) => {
      const group = new THREE.Group();

      // Alcôve murale sombre rétro-éclairée
      const backWall = new THREE.Mesh(alcoveBackGeo, obsidianStoneMat);
      backWall.position.set(0, 2.25, -0.22);
      group.add(backWall);

      // Bandeau lumineux chaud encastré en haut de l'alcôve
      const topGlow = new THREE.Mesh(alcoveLightGeo, warmLightMat);
      topGlow.position.set(0, 4.18, -0.05);
      group.add(topGlow);

      // Tringle fine en laiton champagne + tiges de suspension
      const rail = new THREE.Mesh(brassRailGeo, champagneBrassMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 3.85, 0.04);
      group.add(rail);

      [-1.08, 1.08].forEach((sx) => {
        const stem = new THREE.Mesh(brassStemGeo, champagneBrassMat);
        stem.position.set(sx, 4.02, 0.04);
        group.add(stem);
      });

      // Cadre musée noir métallisé + passe-partout ivoire + tenue HD
      const frame = new THREE.Mesh(outerFrameGeo, darkMetalMat);
      frame.position.set(0, 2.22, 0.02);
      group.add(frame);

      const matBoard = new THREE.Mesh(passePartoutGeo, matPassePartout);
      matBoard.position.set(0, 2.22, 0.052);
      group.add(matBoard);

      const artMat = new THREE.MeshStandardMaterial({
        map: itemData.tex,
        roughness: 0.42,
        metalness: 0.05
      });
      disposables.push(artMat);

      const artMesh = new THREE.Mesh(artworkGeo, artMat);
      artMesh.position.set(0, 2.22, 0.056);
      group.add(artMesh);

      // Socle architectural en pierre noire + filet laiton
      const plinth = new THREE.Mesh(plinthGeo, obsidianStoneMat);
      plinth.position.set(0, 0.07, 0.02);
      group.add(plinth);

      // Cartel de pièce (Numéro + Nom de la création + Sur-Mesure)
      const plaqueMat = new THREE.MeshBasicMaterial({ map: itemData.plaqueTex });
      disposables.push(plaqueMat);
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 0.42, 0.14);
      plaque.rotation.x = -0.22;
      group.add(plaque);

      const xOffset = isMobile ? 3.2 : 4.35;
      group.position.set(side * xOffset, 0, 0);
      group.rotation.y = -side * 0.46;

      return group;
    };

    const segments = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = new THREE.Group();
      seg.position.z = GALLERY_START_Z - i * SEGMENT_SPACING;

      // Portique minimaliste noir & laiton
      const pLeft = new THREE.Mesh(archPillarGeo, obsidianStoneMat);
      pLeft.position.set(-6.0, 2.8, 0);
      seg.add(pLeft);

      const pRight = new THREE.Mesh(archPillarGeo, obsidianStoneMat);
      pRight.position.set(6.0, 2.8, 0);
      seg.add(pRight);

      const beam = new THREE.Mesh(archBeamGeo, obsidianStoneMat);
      beam.position.set(0, 5.6, 0);
      seg.add(beam);

      const lightBar = new THREE.Mesh(ceilingStripGeo, warmLightMat);
      lightBar.position.set(0, 5.5, 0);
      seg.add(lightBar);

      // Deux vitrines de créations exposées en quinconce
      const leftItem = loadedShowcases[(i * 2) % loadedShowcases.length];
      const rightItem = loadedShowcases[(i * 2 + 1) % loadedShowcases.length];

      const leftDisplay = createCoutureShowcase(-1, leftItem);
      leftDisplay.position.z = -1.2;
      seg.add(leftDisplay);

      const rightDisplay = createCoutureShowcase(1, rightItem);
      rightDisplay.position.z = -4.6;
      seg.add(rightDisplay);

      scene.add(seg);
      segments.push(seg);
    }

    // Fines poussières dorées dans la lumière du showroom
    const particleCount = isMobile ? 55 : 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 13;
      particlePositions[i * 3 + 1] = Math.random() * 5.2 + 0.4;
      particlePositions[i * 3 + 2] = 6 - Math.random() * CORRIDOR_LENGTH;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe6d6b8,
      size: 0.028,
      transparent: true,
      opacity: 0.34
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Contrôle curseur (regard fluide + accélération de la visite)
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

      if (lastPointer.x !== null && lastPointer.y !== null) {
        const velocity = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
        cursorBoost = Math.min(10.5, cursorBoost + velocity * 0.075);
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
    let entranceProgress = 0; // 0 -> 1 : arrivée face à ALLFASHION puis entrée par les portes

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;

      cursorBoost *= Math.pow(0.09, delta);
      const baseSpeed = 1.65;
      const targetSpeed = baseSpeed + cursorBoost;
      currentSpeed += (targetSpeed - currentSpeed) * 0.07;

      // Phase 1 : Approche majestueuse de la façade ALLFASHION & ouverture des portes vitrées
      if (entranceProgress < 1) {
        const stepSpeed = 0.23 + cursorBoost * 0.04;
        entranceProgress = Math.min(1, entranceProgress + delta * stepSpeed);

        // Easing doux cubique
        const eased = 1 - Math.pow(1 - entranceProgress, 3);

        // La caméra avance de z=12.5 (devant l'enseigne) jusqu'à z=4.2 (à l'intérieur de la boutique)
        camera.position.z = 12.5 - eased * 8.3;

        // Ouverture coulissante fluide des deux portes vitrées
        const doorOpen = THREE.MathUtils.smoothstep(entranceProgress, 0.16, 0.72);
        leftDoor.position.x = -doorWidth / 2 - doorOpen * 2.35;
        rightDoor.position.x = doorWidth / 2 + doorOpen * 2.35;
      } else {
        // Une fois entré dans la boutique, la façade recule naturellement derrière nous
        if (entranceGroup.position.z < 18) {
          entranceGroup.position.z += currentSpeed * delta;
        }

        // Défilement infini et fluide des vitrines haute couture
        const moveZ = currentSpeed * delta;
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[i];
          seg.position.z += moveZ;
          if (seg.position.z > 6.5) {
            seg.position.z -= CORRIDOR_LENGTH;
          }
        }

        // Mouvement discret de la texture de marbre au sol pour renforcer l'impression de marche
        marbleTex.offset.y -= moveZ * 0.095;

        // Particules d'atelier
        const posAttr = particleGeo.attributes.position;
        for (let i = 0; i < particleCount; i++) {
          let pz = posAttr.getZ(i) + moveZ * 0.85;
          if (pz > 8) pz -= CORRIDOR_LENGTH;
          posAttr.setZ(i, pz);
        }
        posAttr.needsUpdate = true;
      }

      // Légère respiration de marche + regard interactif
      const walkBob = Math.sin(elapsed * (1.7 + currentSpeed * 0.3)) * 0.03;
      camera.position.x = currentMouse.x * 1.1;
      camera.position.y = 1.85 + currentMouse.y * 0.3 + walkBob;

      // Ouverture subtile du FOV quand on accélère avec le curseur
      const desiredFov = baseFov + Math.min(6.5, (currentSpeed - baseSpeed) * 0.75);
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * 0.07;
        camera.updateProjectionMatrix();
      }

      // Au tout début, le regard est légèrement levé vers l'enseigne ALLFASHION, puis plonge dans le showroom
      const lookY = entranceProgress < 0.65
        ? 3.1 - entranceProgress * 1.6 + currentMouse.y * 0.4
        : 1.9 + currentMouse.y * 0.45;
      camera.lookAt(currentMouse.x * 2.1, lookY, -16);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      texturesToDispose.forEach((t) => t.dispose());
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
        backgroundColor: '#060608',
        zIndex: 1
      }}
    />
  );
}
