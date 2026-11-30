export const W = 1280;
export const H = 720;
export const GROUND = 640;
export const DT = 1000 / 60;
export const PX_PER_METER = 12;

// Centre-based: the top face of the platform sits exactly on GROUND.
export const PLATFORM = { x: 330, y: 656, w: 420, h: 32 };

export function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PARTS = {
  woodBeam: {
    label: 'WOOD BEAM', shape: 'rect', size: { w: 160, h: 20 },
    density: 0.0016, fill: '#b9793f', edge: '#f4c88d', detail: 'wood'
  },
  steelGirder: {
    label: 'STEEL GIRDER', shape: 'rect', size: { w: 180, h: 16 },
    density: 0.0030, fill: '#5f7c96', edge: '#c4ddf5', detail: 'steel'
  },
  stoneBlock: {
    label: 'STONE BLOCK', shape: 'rect', size: { w: 56, h: 56 },
    density: 0.0028, fill: '#7c8794', edge: '#cfdae6', detail: 'stone'
  },
  wheel: {
    label: 'WHEEL', shape: 'circle', size: { r: 32 },
    density: 0.0020, fill: '#2c3440', edge: '#9bb0c9', detail: 'wheel'
  },
  springPlate: {
    label: 'SPRING PLATE', shape: 'rect', size: { w: 96, h: 14 },
    density: 0.0022, fill: '#c9972f', edge: '#ffe28a', detail: 'spring'
  },
  liftBalloon: {
    label: 'LIFT BALLOON', shape: 'circle', size: { r: 38 },
    density: 0.0006, fill: '#e06fa8', edge: '#ffd4ec', detail: 'balloon'
  },
  bomb: {
    label: 'BOMB', shape: 'circle', size: { r: 22 },
    density: 0.0040, fill: '#c0392b', edge: '#ff9b8f', detail: 'bomb'
  }
};

export const ORDER = [
  'woodBeam', 'steelGirder', 'stoneBlock', 'wheel',
  'springPlate', 'liftBalloon', 'bomb'
];
