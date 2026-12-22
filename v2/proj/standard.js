/* MASTER LOOK STANDARD for the film. Every outdoor set, material and frame reads its numbers from here; shots never override them. */
export const LOOK = {
  sun: { dir: [-0.50, 0.776, 0.383], color: [1.0, 0.915, 0.80], power: 7.6 },   // 37 degrees up, across the track, fixed for all daylight shots
  sky: { fill: 0.44, back: 0.60, bounce: 0.26, bounceColor: 0x9a8661 },          // little fill, so shadow sides stay dark and readable
  haze: { color: 0xa6bcd2, near: 240, far: 4800 },
  contact: { strength: 1.25, reach: 0.12 },
  lens: { bloom: 0.17, threshold: 0.90, shutter: 0.16, grain: 0.010, vignette: 0.12 },
  grade: { cool: 0.018, contrast: 1.0 },
  glow: { coil: 0.035, core: 1.35, halo: 0.13, lamp: 1.15 },                      // cyan and orange light share these
  rim: { wide: 0.022, near: 0.007 },                                              // orange cut edge, metres
  navy: { fill: 0.20 },
};
