import React, { useEffect, useRef, useState } from 'react';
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

const CHAPTERS = [
  { id: 0, code: '01', label: 'ENTRÉE', progress: 0.0 },
  { id: 1, code: '02', label: 'GALERIE', progress: 0.24 },
  { id: 2, code: '03', label: 'PODIUM 360°', progress: 0.56 },
  { id: 3, code: '04', label: 'PANORAMA', progress: 0.84 }
];

function createFacadeSignTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(212, 193, 156, 0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);

  const glow = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height * 0.46,
    20,
    canvas.width / 2,
    canvas.height * 0.46,
    680
  );
  glow.addColorStop(0, 'rgba(255, 248, 235, 0.18)');
  glow.addColorStop(1, 'rgba(255, 248, 235, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255, 244, 224, 0.5)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 132px "Playfair Display", Georgia, "Times New Roman", serif';
  ctx.fillText('A L L F A S H I O N', canvas.width / 2, canvas.height * 0.46);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#D4C19C';
  ctx.font = '500 28px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('M A I S O N   D E   C O U T U R E   •   C O T O N O U', canvas.width / 2, canvas.height * 0.74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createMarbleFloorTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#08080a';
  ctx.fillRect(0, 0, 1024, 1024);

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
      ? 'rgba(212, 193, 156, 0.08)'
      : 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.7 + Math.random() * 1.4;
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.strokeRect(512, 0, 512, 512);
  ctx.strokeRect(0, 512, 512, 512);
  ctx.strokeRect(512, 512, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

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
  const jumpTargetRef = useRef(null);
  const [activeChapter, setActiveChapter] = useState(0);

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
    renderer.toneMappingExposure = 1.14;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060608);
    scene.fog = new THREE.FogExp2(0x060608, 0.026);

    const baseFov = isMobile ? 56 : 46;
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 120);

    // Lumières de la boutique
    const ambientLight = new THREE.AmbientLight(0xf6f2ea, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
    keyLight.position.set(2, 14, 10);
    scene.add(keyLight);

    const entranceSpot = new THREE.PointLight(0xffe8c8, 28, 28, 1.5);
    entranceSpot.position.set(0, 5.6, 13.5);
    scene.add(entranceSpot);

    const rotundaSpot = new THREE.PointLight(0xfff0d4, 42, 34, 1.4);
    rotundaSpot.position.set(0, 6.8, -22);
    scene.add(rotundaSpot);

    // Projecteur dynamique qui suit la caméra pour sublimer chaque vêtement visité
    const followerSpot = new THREE.PointLight(0xffffff, 18, 22, 1.5);
    scene.add(followerSpot);

    const disposables = [];
    const texturesToDispose = [];

    // Matériaux haute couture
    const marbleTex = createMarbleFloorTexture(maxAniso);
    texturesToDispose.push(marbleTex);

    const floorMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.2,
      metalness: 0.45
    });
    const obsidianStoneMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d10,
      roughness: 0.5,
      metalness: 0.25
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      roughness: 0.3,
      metalness: 0.86
    });
    const champagneBrassMat = new THREE.MeshStandardMaterial({
      color: 0xd4c19c,
      roughness: 0.26,
      metalness: 0.94
    });
    const warmLightMat = new THREE.MeshBasicMaterial({
      color: 0xfff3dd,
      transparent: true,
      opacity: 0.82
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
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff0d4,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    disposables.push(
      floorMat,
      obsidianStoneMat,
      darkMetalMat,
      champagneBrassMat,
      warmLightMat,
      matPassePartout,
      glassDoorMat,
      beamMat
    );

    // Sol en marbre noir veiné couvrant entrée + galerie + rotonde
    const floorGeo = new THREE.PlaneGeometry(54, 96);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -14);
    scene.add(floorMesh);

    const brassLineGeo = new THREE.PlaneGeometry(0.03, 28);
    [-2.5, 2.5].forEach((xPos) => {
      const line = new THREE.Mesh(brassLineGeo, champagneBrassMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(xPos, 0.006, 1);
      scene.add(line);
    });
    disposables.push(floorGeo, brassLineGeo);

    // =========================================================================
    // 1. FAÇADE MONUMENTALE "ALLFASHION" + PORTES VITRÉES COULISSANTES (z = 11)
    // =========================================================================
    const entranceGroup = new THREE.Group();
    entranceGroup.position.set(0, 0, 11);

    const facadePillarGeo = new THREE.BoxGeometry(1.35, 6.6, 0.85);
    [-4.2, 4.2].forEach((x) => {
      const col = new THREE.Mesh(facadePillarGeo, obsidianStoneMat);
      col.position.set(x, 3.3, 0);
      entranceGroup.add(col);

      const trimGeo = new THREE.BoxGeometry(0.045, 6.4, 0.88);
      const trim = new THREE.Mesh(trimGeo, champagneBrassMat);
      trim.position.set(x > 0 ? x - 0.68 : x + 0.68, 3.2, 0);
      entranceGroup.add(trim);
      disposables.push(trimGeo);
    });

    const lintelGeo = new THREE.BoxGeometry(9.8, 1.9, 0.9);
    const lintel = new THREE.Mesh(lintelGeo, obsidianStoneMat);
    lintel.position.set(0, 5.6, 0);
    entranceGroup.add(lintel);

    const signTex = createFacadeSignTexture(maxAniso);
    texturesToDispose.push(signTex);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signGeo = new THREE.PlaneGeometry(7.0, 1.75);
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set(0, 5.6, 0.465);
    entranceGroup.add(signMesh);

    const thresholdGlowGeo = new THREE.BoxGeometry(7.0, 0.04, 0.08);
    const thresholdGlow = new THREE.Mesh(thresholdGlowGeo, warmLightMat);
    thresholdGlow.position.set(0, 4.62, 0.42);
    entranceGroup.add(thresholdGlow);

    const doorWidth = 3.48;
    const doorHeight = 4.6;
    const doorGeo = new THREE.BoxGeometry(doorWidth, doorHeight, 0.05);
    const doorFrameVertGeo = new THREE.BoxGeometry(0.055, doorHeight, 0.07);
    const doorHandleGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.48, 12);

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
    // CHARGEMENT DES VISUELS DES TENUES EXPOSÉES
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
    // 2. GALERIE DES VITRINES EN QUINCONCE (z = 5 à z = -11)
    // =========================================================================
    const alcoveBackGeo = new THREE.BoxGeometry(2.85, 4.05, 0.08);
    const alcoveLightGeo = new THREE.BoxGeometry(2.5, 0.03, 0.06);
    const brassRailGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.5, 12);
    const brassStemGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.62, 8);
    const outerFrameGeo = new THREE.BoxGeometry(2.34, 3.02, 0.06);
    const passePartoutGeo = new THREE.PlaneGeometry(2.22, 2.90);
    const artworkGeo = new THREE.PlaneGeometry(2.0, 2.66);
    const plinthGeo = new THREE.BoxGeometry(2.7, 0.14, 0.62);
    const plaqueGeo = new THREE.PlaneGeometry(1.42, 0.35);
    const archPillarGeo = new THREE.BoxGeometry(0.16, 5.8, 0.24);
    const archBeamGeo = new THREE.BoxGeometry(12.2, 0.16, 0.24);
    const ceilingStripGeo = new THREE.BoxGeometry(4.4, 0.025, 0.05);

    disposables.push(
      alcoveBackGeo,
      alcoveLightGeo,
      brassRailGeo,
      brassStemGeo,
      outerFrameGeo,
      passePartoutGeo,
      artworkGeo,
      plinthGeo,
      plaqueGeo,
      archPillarGeo,
      archBeamGeo,
      ceilingStripGeo
    );

    const floatingPanels = [];

    const createCoutureShowcase = (itemData, includeAlcove = true) => {
      const group = new THREE.Group();

      if (includeAlcove) {
        const backWall = new THREE.Mesh(alcoveBackGeo, obsidianStoneMat);
        backWall.position.set(0, 2.22, -0.22);
        group.add(backWall);

        const topGlow = new THREE.Mesh(alcoveLightGeo, warmLightMat);
        topGlow.position.set(0, 4.15, -0.05);
        group.add(topGlow);

        const rail = new THREE.Mesh(brassRailGeo, champagneBrassMat);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(0, 3.82, 0.04);
        group.add(rail);

        [-1.06, 1.06].forEach((sx) => {
          const stem = new THREE.Mesh(brassStemGeo, champagneBrassMat);
          stem.position.set(sx, 3.98, 0.04);
          group.add(stem);
        });

        const plinth = new THREE.Mesh(plinthGeo, obsidianStoneMat);
        plinth.position.set(0, 0.07, 0.02);
        group.add(plinth);
      }

      const panelGroup = new THREE.Group();
      const frame = new THREE.Mesh(outerFrameGeo, darkMetalMat);
      frame.position.set(0, 2.2, 0.02);
      panelGroup.add(frame);

      const matBoard = new THREE.Mesh(passePartoutGeo, matPassePartout);
      matBoard.position.set(0, 2.2, 0.052);
      panelGroup.add(matBoard);

      const artMat = new THREE.MeshStandardMaterial({
        map: itemData.tex,
        roughness: 0.4,
        metalness: 0.06
      });
      disposables.push(artMat);

      const artFront = new THREE.Mesh(artworkGeo, artMat);
      artFront.position.set(0, 2.2, 0.056);
      panelGroup.add(artFront);

      if (!includeAlcove) {
        const matBoardBack = new THREE.Mesh(passePartoutGeo, matPassePartout);
        matBoardBack.position.set(0, 2.2, -0.012);
        matBoardBack.rotation.y = Math.PI;
        panelGroup.add(matBoardBack);

        const artBack = new THREE.Mesh(artworkGeo, artMat);
        artBack.position.set(0, 2.2, -0.016);
        artBack.rotation.y = Math.PI;
        panelGroup.add(artBack);
      }

      group.add(panelGroup);
      floatingPanels.push({ mesh: panelGroup, phase: Math.random() * Math.PI * 2 });

      const plaqueMat = new THREE.MeshBasicMaterial({ map: itemData.plaqueTex });
      disposables.push(plaqueMat);
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 0.42, 0.16);
      plaque.rotation.x = -0.22;
      group.add(plaque);

      return group;
    };

    // Portiques de l'allée
    [4.5, -2.5, -9.5].forEach((zPos) => {
      const arch = new THREE.Group();
      arch.position.set(0, 0, zPos);

      const pL = new THREE.Mesh(archPillarGeo, obsidianStoneMat);
      pL.position.set(-6.0, 2.9, 0);
      const pR = new THREE.Mesh(archPillarGeo, obsidianStoneMat);
      pR.position.set(6.0, 2.9, 0);
      const beam = new THREE.Mesh(archBeamGeo, obsidianStoneMat);
      beam.position.set(0, 5.8, 0);
      const strip = new THREE.Mesh(ceilingStripGeo, warmLightMat);
      strip.position.set(0, 5.7, 0);

      arch.add(pL, pR, beam, strip);
      scene.add(arch);
    });

    // 6 grandes vitrines en quinconce le long de la galerie
    const galleryPositions = [
      { x: -4.25, z: 4.5, rotY: 0.48 },
      { x: 4.25, z: 1.0, rotY: -0.48 },
      { x: -4.25, z: -2.8, rotY: 0.48 },
      { x: 4.25, z: -6.2, rotY: -0.48 },
      { x: -4.25, z: -9.8, rotY: 0.48 },
      { x: 4.25, z: -12.6, rotY: -0.48 }
    ];

    galleryPositions.forEach((pos, idx) => {
      const item = loadedShowcases[idx % loadedShowcases.length];
      const display = createCoutureShowcase(item, true);
      display.position.set(pos.x, 0, pos.z);
      display.rotation.y = pos.rotY;
      scene.add(display);
    });

    // =========================================================================
    // 3. LA ROTONDE CENTRALE & PODIUM ROTATIF 360° HAUTE COUTURE (z = -23)
    // =========================================================================
    const ROTUNDA_Z = -23;
    const rotundaGroup = new THREE.Group();
    rotundaGroup.position.set(0, 0, ROTUNDA_Z);

    // Podium circulaire à 2 niveaux en pierre noire + cerclage laiton
    const baseStepGeo = new THREE.CylinderGeometry(5.6, 5.9, 0.22, 64);
    const baseStep = new THREE.Mesh(baseStepGeo, obsidianStoneMat);
    baseStep.position.y = 0.11;
    rotundaGroup.add(baseStep);

    const upperStepGeo = new THREE.CylinderGeometry(4.2, 4.4, 0.24, 64);
    const upperStep = new THREE.Mesh(upperStepGeo, obsidianStoneMat);
    upperStep.position.y = 0.34;
    rotundaGroup.add(upperStep);

    const ringFloorOuterGeo = new THREE.TorusGeometry(5.62, 0.032, 16, 96);
    const ringFloorOuter = new THREE.Mesh(ringFloorOuterGeo, champagneBrassMat);
    ringFloorOuter.rotation.x = Math.PI / 2;
    ringFloorOuter.position.y = 0.22;
    rotundaGroup.add(ringFloorOuter);

    const ringFloorInnerGeo = new THREE.TorusGeometry(4.22, 0.028, 16, 96);
    const ringFloorInner = new THREE.Mesh(ringFloorInnerGeo, warmLightMat);
    ringFloorInner.rotation.x = Math.PI / 2;
    ringFloorInner.position.y = 0.46;
    rotundaGroup.add(ringFloorInner);

    // Lustre sculptural suspendu (3 anneaux dorés/lumineux en rotation lente)
    const chandelierGroup = new THREE.Group();
    chandelierGroup.position.y = 5.4;

    const halo1Geo = new THREE.TorusGeometry(4.4, 0.035, 16, 96);
    const halo1 = new THREE.Mesh(halo1Geo, champagneBrassMat);
    halo1.rotation.x = Math.PI / 2;
    chandelierGroup.add(halo1);

    const halo2Geo = new THREE.TorusGeometry(3.1, 0.025, 16, 80);
    const halo2 = new THREE.Mesh(halo2Geo, warmLightMat);
    halo2.rotation.x = Math.PI / 2 + 0.14;
    halo2.position.y = -0.45;
    chandelierGroup.add(halo2);

    const halo3Geo = new THREE.TorusGeometry(1.9, 0.022, 16, 64);
    const halo3 = new THREE.Mesh(halo3Geo, champagneBrassMat);
    halo3.rotation.x = Math.PI / 2 - 0.18;
    halo3.position.y = -0.85;
    chandelierGroup.add(halo3);

    rotundaGroup.add(chandelierGroup);

    // Faisceau lumineux volumétrique doux descendant sur le podium
    const beamConeGeo = new THREE.ConeGeometry(4.8, 7.2, 48, 1, true);
    const beamCone = new THREE.Mesh(beamConeGeo, beamMat);
    beamCone.position.y = 3.8;
    rotundaGroup.add(beamCone);

    // Carrousel rotatif de 4 pièces maîtresses sur le podium central
    const carouselGroup = new THREE.Group();
    carouselGroup.position.y = 0.46;
    const CAROUSEL_COUNT = 4;
    const CAROUSEL_RADIUS = 2.75;

    for (let c = 0; c < CAROUSEL_COUNT; c++) {
      const angle = (c / CAROUSEL_COUNT) * Math.PI * 2;
      const item = loadedShowcases[(c + 6) % loadedShowcases.length];
      const pedestalPiece = createCoutureShowcase(item, false);
      pedestalPiece.position.set(
        Math.sin(angle) * CAROUSEL_RADIUS,
        0,
        Math.cos(angle) * CAROUSEL_RADIUS
      );
      pedestalPiece.rotation.y = angle;
      carouselGroup.add(pedestalPiece);
    }
    rotundaGroup.add(carouselGroup);

    // Colonnes architecturales périphériques de la rotonde
    const rotundaColGeo = new THREE.CylinderGeometry(0.14, 0.14, 7.2, 16);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      // Laisser l'ouverture côté galerie dégagée
      if (Math.cos(a) > 0.72) continue;
      const col = new THREE.Mesh(rotundaColGeo, obsidianStoneMat);
      col.position.set(Math.sin(a) * 10.5, 3.6, Math.cos(a) * 10.5);
      rotundaGroup.add(col);
    }

    scene.add(rotundaGroup);
    disposables.push(
      baseStepGeo,
      upperStepGeo,
      ringFloorOuterGeo,
      ringFloorInnerGeo,
      halo1Geo,
      halo2Geo,
      halo3Geo,
      beamConeGeo,
      rotundaColGeo
    );

    // Particules dorées flottantes dans toute la maison
    const particleCount = isMobile ? 65 : 130;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 1] = Math.random() * 6.0 + 0.4;
      particlePositions[i * 3 + 2] = 16 - Math.random() * 52;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe6d6b8,
      size: 0.032,
      transparent: true,
      opacity: 0.36
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // =========================================================================
    // CHORÉGRAPHIE DE CAMÉRA MULTI-ACTES (COURBES 3D FLUIDES & VARIÉES)
    // =========================================================================
    const cameraPath = new THREE.CatmullRomCurve3(
      [
        // Acte 1 : Face à la façade monumentale ALLFASHION -> passage des portes vitrées
        new THREE.Vector3(0.0, 2.05, 19.8),
        new THREE.Vector3(0.0, 1.95, 14.2),
        new THREE.Vector3(0.0, 1.85, 8.6),
        // Acte 2 : Slalom élégant dans la galerie (approches gauche puis droite)
        new THREE.Vector3(-1.35, 1.85, 4.2),
        new THREE.Vector3(1.35, 1.95, 0.2),
        new THREE.Vector3(-1.45, 1.88, -4.0),
        new THREE.Vector3(1.25, 1.95, -8.5),
        // Acte 3 : Orbite 360° majestueuse autour du Podium Rotatif Haute Couture
        new THREE.Vector3(4.8, 2.15, -14.8),
        new THREE.Vector3(8.2, 2.35, -21.5),
        new THREE.Vector3(5.8, 2.85, -29.8),
        new THREE.Vector3(-1.8, 3.2, -31.8),
        new THREE.Vector3(-7.9, 2.55, -25.5),
        new THREE.Vector3(-6.2, 2.3, -17.2),
        // Acte 4 : Élévation panoramique et retour cinématographique vers la façade
        new THREE.Vector3(-2.6, 3.85, -9.5),
        new THREE.Vector3(1.6, 3.45, 2.5),
        new THREE.Vector3(0.5, 2.55, 15.2)
      ],
      true,
      'catmullrom',
      0.5
    );

    const lookAtPath = new THREE.CatmullRomCurve3(
      [
        // Acte 1 : Regard sur l'enseigne lumineuse ALLFASHION puis l'allée
        new THREE.Vector3(0.0, 4.2, 11.0),
        new THREE.Vector3(0.0, 3.4, 9.0),
        new THREE.Vector3(0.0, 2.1, -6.0),
        // Acte 2 : Regard tourné vers chaque vitrine tour à tour
        new THREE.Vector3(-3.8, 2.1, 3.5),
        new THREE.Vector3(3.8, 2.1, -0.5),
        new THREE.Vector3(-3.8, 2.1, -4.8),
        new THREE.Vector3(3.6, 2.1, -10.5),
        // Acte 3 : Regard verrouillé sur le Podium Rotatif Central
        new THREE.Vector3(0.0, 2.2, ROTUNDA_Z),
        new THREE.Vector3(0.0, 2.3, ROTUNDA_Z),
        new THREE.Vector3(0.0, 2.4, ROTUNDA_Z),
        new THREE.Vector3(0.0, 2.3, ROTUNDA_Z),
        new THREE.Vector3(0.0, 2.2, ROTUNDA_Z),
        new THREE.Vector3(0.0, 2.1, ROTUNDA_Z),
        // Acte 4 : Panorama de toute la galerie puis retour sur l'entrée
        new THREE.Vector3(0.0, 2.2, -18.0),
        new THREE.Vector3(0.0, 2.6, -6.0),
        new THREE.Vector3(0.0, 4.0, 11.0)
      ],
      true,
      'catmullrom',
      0.5
    );

    // Contrôle interactif du curseur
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
        cursorBoost = Math.min(0.13, cursorBoost + velocity * 0.00055);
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
    let progress = 0.0;
    let lastReportedChapter = 0;

    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const forwardVec = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.055;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.055;

      // Saut fluide vers un chapitre si l'utilisateur clique sur un onglet en bas
      if (jumpTargetRef.current !== null) {
        let diff = jumpTargetRef.current - progress;
        if (diff > 0.5) diff -= 1;
        if (diff < -0.5) diff += 1;
        progress = (progress + diff * Math.min(1, delta * 3.8) + 1) % 1;
        if (Math.abs(diff) < 0.004) {
          progress = jumpTargetRef.current;
          jumpTargetRef.current = null;
        }
      } else {
        cursorBoost *= Math.pow(0.08, delta);
        const baseProgressSpeed = 0.022; // ~45s pour le tour complet des 4 actes
        progress = (progress + (baseProgressSpeed + cursorBoost) * delta) % 1;
      }

      // Mise à jour discrète de l'indicateur d'acte actif
      const currentChapter =
        progress < 0.22 ? 0 : progress < 0.52 ? 1 : progress < 0.82 ? 2 : 3;
      if (currentChapter !== lastReportedChapter) {
        lastReportedChapter = currentChapter;
        setActiveChapter(currentChapter);
      }

      // Position & cible sur les splines cinématographiques
      cameraPath.getPointAt(progress, camPos);
      lookAtPath.getPointAt(progress, lookPos);

      // Parallaxe interactive du curseur dans le repère de la caméra
      forwardVec.subVectors(lookPos, camPos).normalize();
      rightVec.crossVectors(forwardVec, upAxis).normalize();

      camPos.addScaledVector(rightVec, currentMouse.x * 0.95);
      camPos.y += currentMouse.y * 0.35 + Math.sin(elapsed * 1.6) * 0.03;

      lookPos.addScaledVector(rightVec, currentMouse.x * 1.9);
      lookPos.y += currentMouse.y * 0.65;

      camera.position.copy(camPos);
      camera.lookAt(lookPos);

      // Projecteur qui suit la caméra pour éclairer les pièces approchées
      followerSpot.position.set(camPos.x, camPos.y + 1.4, camPos.z);

      // Ouverture automatique des portes vitrées quand la caméra approche de la façade (z ≈ 11)
      const distToDoor = Math.abs(camPos.z - 11);
      const doorOpen = THREE.MathUtils.clamp(1 - (distToDoor - 1.5) / 6.5, 0, 1);
      const easedDoor = doorOpen * doorOpen * (3 - 2 * doorOpen);
      leftDoor.position.x = -doorWidth / 2 - easedDoor * 2.45;
      rightDoor.position.x = doorWidth / 2 + easedDoor * 2.45;

      // Animations vivantes du showroom : carrousel 360°, lustre doré, flottement des cadres
      carouselGroup.rotation.y = elapsed * 0.24 + currentMouse.x * 0.2;
      halo1.rotation.z = elapsed * 0.18;
      halo2.rotation.z = -elapsed * 0.26;
      halo3.rotation.z = elapsed * 0.34;
      beamCone.rotation.y = elapsed * 0.12;

      for (let i = 0; i < floatingPanels.length; i++) {
        const fp = floatingPanels[i];
        fp.mesh.position.y = Math.sin(elapsed * 1.2 + fp.phase) * 0.045;
      }

      // Légère ouverture du champ de vision lors des accélérations au curseur
      const desiredFov = baseFov + Math.min(7, cursorBoost * 65);
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * 0.07;
        camera.updateProjectionMatrix();
      }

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

  const handleSelectChapter = (chapter) => {
    jumpTargetRef.current = chapter.progress;
    setActiveChapter(chapter.id);
  };

  return (
    <>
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

      {/* Barre de chapitres interactive en bas du Hero pour changer de point de vue */}
      <div
        style={{
          position: 'absolute',
          bottom: '1.35rem',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          padding: '0.35rem 0.5rem',
          backgroundColor: 'rgba(8, 8, 10, 0.58)',
          border: '1px solid rgba(212, 193, 156, 0.28)',
          backdropFilter: 'blur(8px)',
          zIndex: 15,
          maxWidth: '94vw',
          overflowX: 'auto'
        }}
      >
        {CHAPTERS.map((chap) => {
          const isActive = activeChapter === chap.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => handleSelectChapter(chap)}
              style={{
                background: isActive ? 'rgba(212, 193, 156, 0.16)' : 'transparent',
                border: 'none',
                borderBottom: isActive ? '1px solid #D4C19C' : '1px solid transparent',
                color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                letterSpacing: '0.16em',
                padding: '0.38rem 0.72rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.25s ease'
              }}
            >
              <span style={{ color: '#D4C19C', marginRight: '0.35rem' }}>{chap.code}</span>
              {chap.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
