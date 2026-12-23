// How much lighter or darker the finished picture is than the fast preview, per shot (red, green, blue). Written by
//   node tools/quick.mjs <film folder>
// The preview is corrected by it, so what you watch has the light of the finished film. Empty = no correction.
export const quick = {
  found: [1.003, 1.001, 1.007],
  shiver: [1.013, 1.006, 1.015],
  nocollar: [1.007, 1.003, 1.011],
  posters: [1.002, 1.002, 1.006],
  nobody: [0.863, 0.866, 0.871],
  vet: [0.939, 0.911, 0.908],
  reads: [0.950, 0.949, 0.949],
  hers: [1.030, 1.031, 1.077],
  sent: [1.064, 1.055, 1.037],
  home: [0.932, 0.962, 0.972],
};
