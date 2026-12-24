import * as THREE from 'three';
import type { ProceduralTextures } from './textures';

export type ArtStyle = 'realism' | 'maquette' | 'hybrid';

export interface StyleKit {
  style: ArtStyle;
  skyTop: THREE.Color;
  skyBottom: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  useEdgeLines: boolean;
  edgeColor: number;
  edgeOpacity: number;
  materials: {
    ground: THREE.MeshStandardMaterial;
    redEarth: THREE.MeshStandardMaterial;
    road: THREE.MeshStandardMaterial;
    water: THREE.MeshStandardMaterial;
    hillsFar: THREE.MeshStandardMaterial;
    hillsMid: THREE.MeshStandardMaterial;
    terrazzoFloor: THREE.MeshStandardMaterial;
    parapet: THREE.MeshStandardMaterial;
    guomaoCore: THREE.MeshStandardMaterial;
    guomaoSlab: THREE.MeshStandardMaterial;
    safetyNet: THREE.MeshStandardMaterial;
    craneSteel: THREE.MeshStandardMaterial;
    redBanner: THREE.MeshStandardMaterial;
    beigeTower: THREE.MeshStandardMaterial;
    beigePodium: THREE.MeshStandardMaterial;
    danwei: THREE.MeshStandardMaterial;
    shedWall: THREE.MeshStandardMaterial;
    shedRoof: THREE.MeshStandardMaterial;
    villageWall: THREE.MeshStandardMaterial;
    villageRoof: THREE.MeshStandardMaterial;
    villageRental: THREE.MeshStandardMaterial;
    factory: THREE.MeshStandardMaterial;
    foliage: THREE.MeshStandardMaterial;
    vehicleWhite: THREE.MeshStandardMaterial;
    vehicleAccent: THREE.MeshStandardMaterial;
    darkMetal: THREE.MeshStandardMaterial;
  };
  dispose: () => void;
}

export function createStyleKit(style: ArtStyle, tex: ProceduralTextures): StyleKit {
  if (style === 'realism') {
    const materials = {
      ground: new THREE.MeshStandardMaterial({ color: 0x8f8876, roughness: 0.96, metalness: 0.0 }),
      redEarth: new THREE.MeshStandardMaterial({ map: tex.redEarthRoad, roughness: 0.95, metalness: 0.0 }),
      road: new THREE.MeshStandardMaterial({ map: tex.asphaltRoad, roughness: 0.9, metalness: 0.02 }),
      water: new THREE.MeshStandardMaterial({ color: 0x4c6b6a, roughness: 0.22, metalness: 0.15 }),
      hillsFar: new THREE.MeshStandardMaterial({ color: 0x6f7c72, roughness: 0.98, metalness: 0.0 }),
      hillsMid: new THREE.MeshStandardMaterial({ color: 0x5c6e58, roughness: 0.96, metalness: 0.0 }),
      terrazzoFloor: new THREE.MeshStandardMaterial({ map: tex.terrazzoRoof, roughness: 0.78, metalness: 0.02 }),
      parapet: new THREE.MeshStandardMaterial({ map: tex.rawConcrete, color: 0xd8d3c8, roughness: 0.84 }),
      guomaoCore: new THREE.MeshStandardMaterial({ map: tex.guomaoFacade, roughness: 0.88, metalness: 0.04 }),
      guomaoSlab: new THREE.MeshStandardMaterial({ map: tex.rawConcrete, color: 0xb2b0a6, roughness: 0.9 }),
      safetyNet: new THREE.MeshStandardMaterial({
        map: tex.safetyNet,
        transparent: true,
        opacity: 0.86,
        roughness: 0.92,
        side: THREE.DoubleSide,
      }),
      craneSteel: new THREE.MeshStandardMaterial({ color: 0xb8843b, roughness: 0.62, metalness: 0.35 }),
      redBanner: new THREE.MeshStandardMaterial({ map: tex.redBanner, roughness: 0.82 }),
      beigeTower: new THREE.MeshStandardMaterial({ map: tex.beigeTowerFacade, roughness: 0.78, metalness: 0.05 }),
      beigePodium: new THREE.MeshStandardMaterial({ map: tex.rawConcrete, color: 0xd6cdb8, roughness: 0.82 }),
      danwei: new THREE.MeshStandardMaterial({ map: tex.danweiFacade, roughness: 0.86 }),
      shedWall: new THREE.MeshStandardMaterial({ map: tex.rawConcrete, color: 0x9e9585, roughness: 0.94 }),
      shedRoof: new THREE.MeshStandardMaterial({ map: tex.tinRoof, roughness: 0.72, metalness: 0.2 }),
      villageWall: new THREE.MeshStandardMaterial({ map: tex.villageWall, roughness: 0.92 }),
      villageRoof: new THREE.MeshStandardMaterial({ map: tex.clayTileRoof, roughness: 0.9 }),
      villageRental: new THREE.MeshStandardMaterial({ map: tex.danweiFacade, color: 0xd0c7b8, roughness: 0.88 }),
      factory: new THREE.MeshStandardMaterial({ map: tex.rawConcrete, color: 0xc5c3ba, roughness: 0.86 }),
      foliage: new THREE.MeshStandardMaterial({ color: 0x455c3c, roughness: 0.94 }),
      vehicleWhite: new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.45, metalness: 0.1 }),
      vehicleAccent: new THREE.MeshStandardMaterial({ color: 0xa44234, roughness: 0.5, metalness: 0.1 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x3b3e3d, roughness: 0.65, metalness: 0.4 }),
    };

    return {
      style,
      skyTop: new THREE.Color(0xcbd3d1),
      skyBottom: new THREE.Color(0xe3ded2),
      fogColor: new THREE.Color(0xdad7cc),
      fogDensity: 0.0024,
      sunColor: 0xfff3de,
      sunIntensity: 2.1,
      hemiSky: 0xdde5e8,
      hemiGround: 0x7c6a58,
      hemiIntensity: 1.05,
      useEdgeLines: false,
      edgeColor: 0x000000,
      edgeOpacity: 0,
      materials,
      dispose: () => Object.values(materials).forEach((m) => m.dispose()),
    };
  }

  if (style === 'hybrid') {
    // Sample C: Hybrid ("Illustrated Maquette")
    // Clean architectural-diorama palette & subtle ink edges + crisp procedural facades
    const materials = {
      ground: new THREE.MeshStandardMaterial({ color: 0xdad2bf, roughness: 0.94, metalness: 0.0 }),
      redEarth: new THREE.MeshStandardMaterial({ map: tex.hybridRedEarth, roughness: 0.93, metalness: 0.0 }),
      road: new THREE.MeshStandardMaterial({ color: 0xb6afa3, roughness: 0.9, metalness: 0.0 }),
      water: new THREE.MeshStandardMaterial({ color: 0x628c90, roughness: 0.28, metalness: 0.12 }),
      hillsFar: new THREE.MeshStandardMaterial({ color: 0x8ea48e, roughness: 0.96, flatShading: true }),
      hillsMid: new THREE.MeshStandardMaterial({ color: 0x769074, roughness: 0.95, flatShading: true }),
      terrazzoFloor: new THREE.MeshStandardMaterial({ map: tex.hybridTerrazzo, roughness: 0.82 }),
      parapet: new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.84 }),
      guomaoCore: new THREE.MeshStandardMaterial({ map: tex.hybridGuomao, roughness: 0.86 }),
      guomaoSlab: new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.85 }),
      safetyNet: new THREE.MeshStandardMaterial({
        map: tex.safetyNet,
        transparent: true,
        opacity: 0.84,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
      craneSteel: new THREE.MeshStandardMaterial({ color: 0xd49434, roughness: 0.58, metalness: 0.22 }),
      redBanner: new THREE.MeshStandardMaterial({ map: tex.redBanner, roughness: 0.8 }),
      beigeTower: new THREE.MeshStandardMaterial({ map: tex.hybridBeigeTower, roughness: 0.82 }),
      beigePodium: new THREE.MeshStandardMaterial({ color: 0xe8dec8, roughness: 0.84 }),
      danwei: new THREE.MeshStandardMaterial({ map: tex.hybridDanwei, roughness: 0.86 }),
      shedWall: new THREE.MeshStandardMaterial({ color: 0xc5baa4, roughness: 0.9 }),
      shedRoof: new THREE.MeshStandardMaterial({ map: tex.tinRoof, color: 0xbcb6aa, roughness: 0.78, metalness: 0.12 }),
      villageWall: new THREE.MeshStandardMaterial({ color: 0xdad1be, roughness: 0.9 }),
      villageRoof: new THREE.MeshStandardMaterial({ map: tex.hybridClayTile, roughness: 0.88 }),
      villageRental: new THREE.MeshStandardMaterial({ map: tex.hybridDanwei, color: 0xddd4c4, roughness: 0.86 }),
      factory: new THREE.MeshStandardMaterial({ map: tex.hybridDanwei, color: 0xd3d8d4, roughness: 0.86 }),
      foliage: new THREE.MeshStandardMaterial({ color: 0x57774e, roughness: 0.92, flatShading: true }),
      vehicleWhite: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.48, metalness: 0.08 }),
      vehicleAccent: new THREE.MeshStandardMaterial({ color: 0xc24938, roughness: 0.52, metalness: 0.08 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x454a49, roughness: 0.68, metalness: 0.28 }),
    };

    return {
      style,
      skyTop: new THREE.Color(0xd2dfe3),
      skyBottom: new THREE.Color(0xf0eadc),
      fogColor: new THREE.Color(0xe7e2d5),
      fogDensity: 0.0017,
      sunColor: 0xfff5e2,
      sunIntensity: 2.25,
      hemiSky: 0xebf2f5,
      hemiGround: 0xa4927a,
      hemiIntensity: 1.1,
      useEdgeLines: true,
      edgeColor: 0x2f2d29,
      edgeOpacity: 0.16,
      materials,
      dispose: () => Object.values(materials).forEach((m) => m.dispose()),
    };
  }

  // Sample B: Stylized Low-Poly / Architectural Maquette
  const mat = (color: number, roughness = 0.85, metalness = 0.0, extra?: Partial<THREE.MeshStandardMaterialParameters>) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      flatShading: true,
      ...extra,
    });

  const materials = {
    ground: mat(0xe3dccb, 0.92),
    redEarth: mat(0xc77d5c, 0.94),
    road: mat(0xc2bbb0, 0.88),
    water: mat(0x7ca2a6, 0.35, 0.08),
    hillsFar: mat(0x9fb29c, 0.95),
    hillsMid: mat(0x88a084, 0.95),
    terrazzoFloor: mat(0xede7da, 0.84),
    parapet: mat(0xf4efe4, 0.82),
    guomaoCore: mat(0x959994, 0.86),
    guomaoSlab: mat(0xdcd6c8, 0.84),
    safetyNet: mat(0x4b8763, 0.88, 0, { transparent: true, opacity: 0.82, side: THREE.DoubleSide }),
    craneSteel: mat(0xd89c3a, 0.6, 0.15),
    redBanner: mat(0xc64133, 0.8),
    beigeTower: mat(0xdfd3b9, 0.84),
    beigePodium: mat(0xece3cf, 0.82),
    danwei: mat(0xd6cfc2, 0.86),
    shedWall: mat(0xc9bfa9, 0.9),
    shedRoof: mat(0x8f8c84, 0.82),
    villageWall: mat(0xded5c3, 0.88),
    villageRoof: mat(0x6c5e54, 0.88),
    villageRental: mat(0xcfc6b8, 0.86),
    factory: mat(0xd4d6d2, 0.86),
    foliage: mat(0x638259, 0.92),
    vehicleWhite: mat(0xf6f3ec, 0.55),
    vehicleAccent: mat(0xc44c3c, 0.6),
    darkMetal: mat(0x4f5452, 0.72, 0.18),
  };

  return {
    style,
    skyTop: new THREE.Color(0xdce6eb),
    skyBottom: new THREE.Color(0xf4efe4),
    fogColor: new THREE.Color(0xefeae0),
    fogDensity: 0.0014,
    sunColor: 0xfff6e5,
    sunIntensity: 2.35,
    hemiSky: 0xf4f7fa,
    hemiGround: 0xb8a68e,
    hemiIntensity: 1.15,
    useEdgeLines: true,
    edgeColor: 0x3b3832,
    edgeOpacity: 0.24,
    materials,
    dispose: () => Object.values(materials).forEach((m) => m.dispose()),
  };
}
