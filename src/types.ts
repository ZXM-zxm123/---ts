export type Pole = 'positive' | 'negative';

export interface Point {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface PuzzlePiece {
    id: number;
    gridX: number;
    gridY: number;
    x: number;
    y: number;
    width: number;
    height: number;
    pole: Pole;
    isChaotic: boolean;
    isDragging: boolean;
    groupId: number;
    image: HTMLImageElement | null;
    velocity: Point;
}

export interface LevelConfig {
    level: number;
    gridSize: number;
    maxMoves: number;
    imageUrl: string;
    chaoticCount: number;
}

export interface GameRecord {
    level: number;
    time: number;
    moves: number;
}

export interface Item {
    id: string;
    name: string;
    count: number;
    icon: string;
}
