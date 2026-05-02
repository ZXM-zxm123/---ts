import { PuzzlePiece } from './PuzzlePiece';
import { LEVELS, CANVAS_WIDTH, CANVAS_HEIGHT, MAGNETIC_RANGE, SNAP_DISTANCE, REPULSE_STRENGTH, SPRING_STIFFNESS, ITEMS_CONFIG } from './config';
import { GameRecord, Point, Item } from './types';

export class Game {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    pieces: PuzzlePiece[];
    currentLevel: number;
    moves: number;
    maxMoves: number;
    time: number;
    isRunning: boolean;
    isTimeFrozen: boolean;
    items: { [key: string]: Item };
    draggingPiece: PuzzlePiece | null;
    dragOffset: Point;
    animationFrameId: number | null;
    lastTime: number;
    onUpdate: (() => void) | null;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.pieces = [];
        this.currentLevel = 1;
        this.moves = 0;
        this.maxMoves = 20;
        this.time = 0;
        this.isRunning = false;
        this.isTimeFrozen = false;
        this.items = {
            reset: { ...ITEMS_CONFIG.resetMagnet },
            auto: { ...ITEMS_CONFIG.autoAttach },
            freeze: { ...ITEMS_CONFIG.timeFreeze }
        };
        this.draggingPiece = null;
        this.dragOffset = { x: 0, y: 0 };
        this.animationFrameId = null;
        this.lastTime = 0;
        this.onUpdate = null;

        this.initCanvas();
        this.setupEventListeners();
    }

    initCanvas(): void {
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;
    }

    setupEventListeners(): void {
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        this.canvas.addEventListener('mouseleave', this.handleMouseUp.bind(this));

        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    getMousePos(e: MouseEvent | Touch): Point {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    handleMouseDown(e: MouseEvent): void {
        const pos = this.getMousePos(e);
        const piece = this.getPieceAt(pos);
        if (piece) {
            this.startDragging(piece, pos);
        }
    }

    handleMouseMove(e: MouseEvent): void {
        if (this.draggingPiece) {
            const pos = this.getMousePos(e);
            this.dragPiece(pos);
        }
    }

    handleMouseUp(): void {
        if (this.draggingPiece) {
            this.stopDragging();
        }
    }

    handleTouchStart(e: TouchEvent): void {
        e.preventDefault();
        const touch = e.touches[0];
        const pos = this.getMousePos(touch);
        const piece = this.getPieceAt(pos);
        if (piece) {
            this.startDragging(piece, pos);
        }
    }

    handleTouchMove(e: TouchEvent): void {
        e.preventDefault();
        if (this.draggingPiece && e.touches.length > 0) {
            const touch = e.touches[0];
            const pos = this.getMousePos(touch);
            this.dragPiece(pos);
        }
    }

    handleTouchEnd(): void {
        if (this.draggingPiece) {
            this.stopDragging();
        }
    }

    getPieceAt(pos: Point): PuzzlePiece | null {
        for (let i = this.pieces.length - 1; i >= 0; i--) {
            if (this.pieces[i].containsPoint(pos)) {
                return this.pieces[i];
            }
        }
        return null;
    }

    startDragging(piece: PuzzlePiece, pos: Point): void {
        this.draggingPiece = piece;
        piece.isDragging = true;
        this.dragOffset = {
            x: pos.x - piece.x,
            y: pos.y - piece.y
        };

        const index = this.pieces.indexOf(piece);
        if (index > -1) {
            this.pieces.splice(index, 1);
            this.pieces.push(piece);
        }
    }

    dragPiece(pos: Point): void {
        if (this.draggingPiece) {
            this.draggingPiece.x = pos.x - this.dragOffset.x;
            this.draggingPiece.y = pos.y - this.dragOffset.y;
            this.draggingPiece.velocity = { x: 0, y: 0 };

            this.applyMagneticForces();
        }
    }

    stopDragging(): void {
        if (this.draggingPiece) {
            this.draggingPiece.isDragging = false;
            this.draggingPiece = null;
            this.moves++;
            this.checkCollisions();
            this.checkWin();
            this.checkLose();
            if (this.onUpdate) this.onUpdate();
        }
    }

    async initLevel(level: number): Promise<void> {
        this.currentLevel = level;
        const config = LEVELS[level - 1];
        this.maxMoves = config.maxMoves;
        this.moves = 0;
        this.time = 0;
        this.pieces = [];

        const image = await this.loadImage(config.imageUrl);
        const pieceWidth = CANVAS_WIDTH / config.gridSize;
        const pieceHeight = CANVAS_HEIGHT / config.gridSize;

        let id = 0;
        const chaoticIds = new Set<number>();
        while (chaoticIds.size < config.chaoticCount) {
            chaoticIds.add(Math.floor(Math.random() * config.gridSize * config.gridSize));
        }

        for (let gy = 0; gy < config.gridSize; gy++) {
            for (let gx = 0; gx < config.gridSize; gx++) {
                const x = Math.random() * (CANVAS_WIDTH - pieceWidth);
                const y = Math.random() * (CANVAS_HEIGHT - pieceHeight);
                const pole = PuzzlePiece.randomPole();
                const isChaotic = chaoticIds.has(id);

                const piece = new PuzzlePiece(id, gx, gy, x, y, pieceWidth, pieceHeight, pole, isChaotic);
                piece.image = image;
                this.pieces.push(piece);
                id++;
            }
        }

        if (!this.isRunning) {
            this.start();
        }
    }

    loadImage(url: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
        });
    }

    start(): void {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    gameLoop(currentTime = 0): void {
        if (!this.isTimeFrozen) {
            const deltaTime = (currentTime - this.lastTime) / 1000;
            this.time += deltaTime;
        }
        this.lastTime = currentTime;

        this.update();
        this.render();

        if (this.onUpdate) this.onUpdate();
        this.animationFrameId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(): void {
        for (const piece of this.pieces) {
            if (!piece.isDragging) {
                piece.update();
            }
        }

        if (!this.draggingPiece) {
            this.applyMagneticForces();
        }
    }

    applyMagneticForces(): void {
        for (let i = 0; i < this.pieces.length; i++) {
            for (let j = i + 1; j < this.pieces.length; j++) {
                const a = this.pieces[i];
                const b = this.pieces[j];

                if (a.groupId === b.groupId) continue;

                const distance = a.distanceTo(b);
                if (distance > MAGNETIC_RANGE) continue;

                const centerA = a.getCenter();
                const centerB = b.getCenter();
                const dx = centerB.x - centerA.x;
                const dy = centerB.y - centerA.y;
                const direction = {
                    x: dx / distance,
                    y: dy / distance
                };

                const polesAreOpposite = a.pole !== b.pole;
                const methodSaysOpposite = a.isOppositePole(b);

                if (polesAreOpposite && methodSaysOpposite) {
                    const strength = (MAGNETIC_RANGE - distance) / MAGNETIC_RANGE * 3;
                    if (!a.isDragging) {
                        a.velocity.x += direction.x * strength;
                        a.velocity.y += direction.y * strength;
                    }
                    if (!b.isDragging) {
                        b.velocity.x -= direction.x * strength;
                        b.velocity.y -= direction.y * strength;
                    }
                } else {
                    const strength = (MAGNETIC_RANGE - distance) / MAGNETIC_RANGE * REPULSE_STRENGTH * 1.5;
                    if (!a.isDragging) {
                        a.velocity.x -= direction.x * strength;
                        a.velocity.y -= direction.y * strength;
                    }
                    if (!b.isDragging) {
                        b.velocity.x += direction.x * strength;
                        b.velocity.y += direction.y * strength;
                    }
                }
            }
        }
    }

    checkCollisions(): void {
        let merged = true;
        while (merged) {
            merged = false;
            for (let i = 0; i < this.pieces.length; i++) {
                for (let j = i + 1; j < this.pieces.length; j++) {
                    const a = this.pieces[i];
                    const b = this.pieces[j];

                    if (a.groupId === b.groupId) continue;
                    if (!a.isAdjacent(b)) continue;

                    const distance = a.distanceTo(b);
                    if (distance > SNAP_DISTANCE) continue;

                    const polesAreOpposite = a.pole !== b.pole;
                    if (!polesAreOpposite) continue;
                    if (!a.isOppositePole(b)) continue;

                    this.mergeGroup(a, b);
                    if (a.isChaotic || b.isChaotic) {
                        const target = a.isChaotic ? b : a;
                        target.togglePole();
                    }
                    merged = true;
                    break;
                }
                if (merged) break;
            }
        }
    }

    mergeGroup(a: PuzzlePiece, b: PuzzlePiece): void {
        const targetGroupId = Math.min(a.groupId, b.groupId);
        const oldGroupId = Math.max(a.groupId, b.groupId);

        for (const piece of this.pieces) {
            if (piece.groupId === oldGroupId) {
                piece.groupId = targetGroupId;
            }
        }
    }

    checkWin(): boolean {
        if (this.pieces.length === 0) return false;
        const firstGroupId = this.pieces[0].groupId;
        const allSameGroup = this.pieces.every(p => p.groupId === firstGroupId);

        if (allSameGroup) {
            this.isRunning = false;
            this.saveRecord();
            return true;
        }
        return false;
    }

    checkLose(): boolean {
        if (this.moves >= this.maxMoves && !this.isTimeFrozen) {
            this.isRunning = false;
            return true;
        }
        return false;
    }

    useItem(itemId: string): boolean {
        if (this.items[itemId].count <= 0) return false;

        this.items[itemId].count--;

        switch (itemId) {
            case 'reset':
                this.resetAllPoles();
                break;
            case 'auto':
                this.autoAttach();
                break;
            case 'freeze':
                this.toggleTimeFreeze();
                break;
        }

        if (this.onUpdate) this.onUpdate();
        return true;
    }

    resetAllPoles(): void {
        for (const piece of this.pieces) {
            piece.pole = PuzzlePiece.randomPole();
        }
        this.forceRender();
    }

    forceRender(): void {
        if (this.ctx) {
            this.ctx.fillStyle = '#1a2f45';
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            for (const piece of this.pieces) {
                this.renderPiece(piece);
            }
        }
    }

    autoAttach(): void {
        if (this.pieces.length < 2) return;

        let bestPair: [PuzzlePiece, PuzzlePiece] | null = null;
        let minDistance = Infinity;

        for (let i = 0; i < this.pieces.length; i++) {
            for (let j = i + 1; j < this.pieces.length; j++) {
                const a = this.pieces[i];
                const b = this.pieces[j];

                if (a.groupId === b.groupId) continue;
                if (!a.isAdjacent(b)) continue;

                const distance = a.distanceTo(b);
                if (distance < minDistance) {
                    minDistance = distance;
                    bestPair = [a, b];
                }
            }
        }

        if (bestPair) {
            const [a, b] = bestPair;
            if (!a.isOppositePole(b)) {
                b.togglePole();
            }

            const centerA = a.getCenter();
            const centerB = b.getCenter();
            const dx = centerA.x - centerB.x;
            const dy = centerA.y - centerB.y;

            b.x += dx * 0.5;
            b.y += dy * 0.5;

            this.checkCollisions();
            this.checkWin();
        }
    }

    toggleTimeFreeze(): void {
        this.isTimeFrozen = !this.isTimeFrozen;
        if (this.isTimeFrozen) {
            setTimeout(() => {
                this.isTimeFrozen = false;
                if (this.onUpdate) this.onUpdate();
            }, 5000);
        }
    }

    saveRecord(): void {
        const records = this.getRecords();
        const newRecord: GameRecord = {
            level: this.currentLevel,
            time: this.time,
            moves: this.moves
        };

        const existingIndex = records.findIndex(r => r.level === this.currentLevel);
        if (existingIndex >= 0) {
            if (newRecord.time < records[existingIndex].time) {
                records[existingIndex] = newRecord;
            }
        } else {
            records.push(newRecord);
        }

        records.sort((a, b) => a.level - b.level);
        localStorage.setItem('magneticPuzzleRecords', JSON.stringify(records));
    }

    getRecords(): GameRecord[] {
        const data = localStorage.getItem('magneticPuzzleRecords');
        return data ? JSON.parse(data) : [];
    }

    render(): void {
        this.ctx.fillStyle = '#1a2f45';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        for (const piece of this.pieces) {
            this.renderPiece(piece);
        }
    }

    renderPiece(piece: PuzzlePiece): void {
        const { x, y, width, height, pole, isChaotic, isDragging, gridX, gridY, image } = piece;

        this.ctx.save();

        if (image) {
            const sx = gridX * (image.width / LEVELS[this.currentLevel - 1].gridSize);
            const sy = gridY * (image.height / LEVELS[this.currentLevel - 1].gridSize);
            const sw = image.width / LEVELS[this.currentLevel - 1].gridSize;
            const sh = image.height / LEVELS[this.currentLevel - 1].gridSize;

            this.ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
        } else {
            this.ctx.fillStyle = pole === 'positive' ? '#00d4ff' : '#ff4466';
            this.ctx.fillRect(x, y, width, height);
        }

        this.ctx.strokeStyle = pole === 'positive' ? '#00d4ff' : '#ff4466';
        this.ctx.lineWidth = isDragging ? 4 : 2;
        this.ctx.strokeRect(x, y, width, height);

        this.ctx.fillStyle = pole === 'positive' ? '#00d4ff' : '#ff4466';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(pole === 'positive' ? 'N' : 'S', x + width / 2, y + height / 2);

        if (isChaotic) {
            this.ctx.fillStyle = '#ffff00';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.fillText('⚡', x + width - 15, y + 15);
        }

        this.ctx.restore();
    }
}
