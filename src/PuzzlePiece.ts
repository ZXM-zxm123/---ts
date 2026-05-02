import { PuzzlePiece as IPuzzlePiece, Pole, Point } from './types';

export class PuzzlePiece implements IPuzzlePiece {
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
    targetX: number | null;
    targetY: number | null;

    constructor(
        id: number,
        gridX: number,
        gridY: number,
        x: number,
        y: number,
        width: number,
        height: number,
        pole: Pole,
        isChaotic: boolean = false
    ) {
        this.id = id;
        this.gridX = gridX;
        this.gridY = gridY;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.pole = pole;
        this.isChaotic = isChaotic;
        this.isDragging = false;
        this.groupId = id;
        this.image = null;
        this.velocity = { x: 0, y: 0 };
        this.targetX = null;
        this.targetY = null;
    }

    static randomPole(): Pole {
        return Math.random() > 0.5 ? 'positive' : 'negative';
    }

    togglePole(): void {
        this.pole = this.pole === 'positive' ? 'negative' : 'positive';
    }

    getCenter(): Point {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    containsPoint(point: Point): boolean {
        return (
            point.x >= this.x &&
            point.x <= this.x + this.width &&
            point.y >= this.y &&
            point.y <= this.y + this.height
        );
    }

    distanceTo(other: PuzzlePiece): number {
        const centerA = this.getCenter();
        const centerB = other.getCenter();
        const dx = centerA.x - centerB.x;
        const dy = centerA.y - centerB.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    isAdjacent(other: PuzzlePiece): boolean {
        const dx = Math.abs(this.gridX - other.gridX);
        const dy = Math.abs(this.gridY - other.gridY);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    }

    isOppositePole(other: PuzzlePiece): boolean {
        return this.pole !== other.pole;
    }

    applyForce(force: Point): void {
        this.velocity.x += force.x;
        this.velocity.y += force.y;
    }

    update(): void {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.velocity.x *= 0.85;
        this.velocity.y *= 0.85;
    }
}
