
export interface Point {
  x: number;
  y: number;
}

export type MonsterState = 'IDLE' | 'THINKING' | 'CHASING' | 'RETURNING';

export interface BlobState {
  state: MonsterState;
  position: Point;
  targetPosition: Point;
  excitation: number;
  thinkingProgress: number; // 0 to 1
}
