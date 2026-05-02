import { LevelConfig } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const MAGNETIC_RANGE = 50;
export const SNAP_DISTANCE = 20;
export const REPULSE_STRENGTH = 8;
export const SPRING_STIFFNESS = 0.3;
export const DAMPING = 0.85;

export const LEVELS: LevelConfig[] = [
    {
        level: 1,
        gridSize: 2,
        maxMoves: 20,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20landscape%20with%20mountains%20and%20lake&image_size=square_hd',
        chaoticCount: 0
    },
    {
        level: 2,
        gridSize: 3,
        maxMoves: 35,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20sunset%20over%20ocean&image_size=square_hd',
        chaoticCount: 1
    },
    {
        level: 3,
        gridSize: 4,
        maxMoves: 50,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=forest%20with%20autumn%20colors&image_size=square_hd',
        chaoticCount: 2
    },
    {
        level: 4,
        gridSize: 5,
        maxMoves: 70,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stars%20in%20space%20nebula&image_size=square_hd',
        chaoticCount: 3
    },
    {
        level: 5,
        gridSize: 6,
        maxMoves: 100,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fantasy%20castle%20in%20mountains&image_size=square_hd',
        chaoticCount: 4
    }
];

export const ITEMS_CONFIG = {
    resetMagnet: {
        id: 'reset',
        name: '重置磁极',
        count: 3,
        icon: '🧲'
    },
    autoAttach: {
        id: 'auto',
        name: '自动吸附',
        count: 2,
        icon: '✨'
    },
    timeFreeze: {
        id: 'freeze',
        name: '时间停止',
        count: 2,
        icon: '⏸️'
    }
};
