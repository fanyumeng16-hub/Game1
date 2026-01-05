
export const lerp = (start: number, end: number, factor: number): number => {
  return start + (end - start) * factor;
};

export const getDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

export const clamp = (val: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, val));
};

export const getNearestWallPoint = (pos: { x: number; y: number }, width: number, height: number): { x: number, y: number } => {
  const distLeft = pos.x;
  const distRight = width - pos.x;
  const distTop = pos.y;
  const distBottom = height - pos.y;

  const minDist = Math.min(distLeft, distRight, distTop, distBottom);

  if (minDist === distLeft) return { x: 0, y: pos.y };
  if (minDist === distRight) return { x: width, y: pos.y };
  if (minDist === distTop) return { x: pos.x, y: 0 };
  return { x: pos.x, y: height };
};
