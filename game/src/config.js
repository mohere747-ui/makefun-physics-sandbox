// Central tuning: world size, palette, seeded randomness and the part catalogue.
export const W = 1280, H = 720;
export const GROUND = 640;
export const PLATFORM = { x: 250, y: 566, w: 360, h: 20 };
export const DT = 1000 / 60;
// Fixed 60 Hz stepping keeps every screenshot deterministic and every collapse fair.

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

export const PARTS = {
  wood:    { label: 'WOOD BEAM',    shape: 'rect',   w: 150, h: 16, density: 0.0014, fill: '#b9824a', edge: '#7a4f26' },
  steel:   { label: 'STEEL GIRDER', shape: 'rect',   w: 176, h: 14, density: 0.0042, fill: '#8da7bb', edge: '#4b647a' },
  stone:   { label: 'STONE BLOCK',  shape: 'rect',   w: 62,  h: 62, density: 0.0060, fill: '#9a9d92', edge: '#666a61' },
  wheel:   { label: 'WHEEL',        shape: 'circle', r: 27,         density: 0.0026, fill: '#333a46', edge: '#161b23' },
  spring:  { label: 'SPRING PLATE', shape: 'rect',   w: 84,  h: 12, density: 0.0020, fill: '#d9b23c', edge: '#8d6d13' },
  balloon: { label: 'LIFT BALLOON', shape: 'circle', r: 26,         density: 0.0004, fill: '#e46b8a', edge: '#9c3654' },
  bomb:    { label: 'BOMB',         shape: 'circle', r: 19,         density: 0.0030, fill: '#d5523f', edge: '#7c271c' },
};
export const ORDER = ['wood','steel','stone','wheel','spring','balloon','bomb'];
