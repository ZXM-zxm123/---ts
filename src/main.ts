import { Game } from './Game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const game = new Game(canvas);

const levelDisplay = document.getElementById('level-display')!;
const movesDisplay = document.getElementById('moves-display')!;
const timeDisplay = document.getElementById('time-display')!;
const winModal = document.getElementById('win-modal')!;
const loseModal = document.getElementById('lose-modal')!;
const winMessage = document.getElementById('win-message')!;
const recordsList = document.getElementById('records-list')!;

const themeButtons = document.querySelectorAll('.theme-btn') as NodeListOf<HTMLButtonElement>;
const levelButtons = document.querySelectorAll('.level-btn') as NodeListOf<HTMLButtonElement>;
const itemButtons = document.querySelectorAll('.item-btn') as NodeListOf<HTMLButtonElement>;

document.body.setAttribute('data-theme', 'tech-blue');
themeButtons[0].classList.add('active');
levelButtons[0].classList.add('active');

themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme')!;
        document.body.setAttribute('data-theme', theme);
        themeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

levelButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
        const level = parseInt(btn.getAttribute('data-level')!);
        levelButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        await game.initLevel(level);
        updateUI();
    });
});

itemButtons.forEach(btn => {
    const itemId = btn.id.replace('item-', '');
    btn.addEventListener('click', () => {
        game.useItem(itemId);
        updateItemButtons();
    });
});

document.getElementById('restart-btn')?.addEventListener('click', async () => {
    await game.initLevel(game.currentLevel);
    updateUI();
});

document.getElementById('next-btn')?.addEventListener('click', async () => {
    winModal.classList.add('hidden');
    const nextLevel = Math.min(game.currentLevel + 1, 5);
    levelButtons.forEach(b => b.classList.remove('active'));
    levelButtons[nextLevel - 1].classList.add('active');
    await game.initLevel(nextLevel);
    updateUI();
});

document.getElementById('retry-btn')?.addEventListener('click', async () => {
    loseModal.classList.add('hidden');
    await game.initLevel(game.currentLevel);
    updateUI();
});

game.onUpdate = () => {
    updateUI();
    checkGameState();
};

function updateUI(): void {
    levelDisplay.textContent = `关卡: ${game.currentLevel}`;
    movesDisplay.textContent = `步数: ${game.moves}/${game.maxMoves}${game.isTimeFrozen ? ' ⏸️' : ''}`;
    timeDisplay.textContent = `时间: ${Math.floor(game.time)}s`;
    updateItemButtons();
    updateRecords();
}

function updateItemButtons(): void {
    itemButtons.forEach(btn => {
        const itemId = btn.id.replace('item-', '');
        const item = game.items[itemId];
        btn.textContent = `${item.icon} ${item.name} (${item.count})`;
        btn.disabled = item.count <= 0;
    });
}

function updateRecords(): void {
    const records = game.getRecords();
    recordsList.innerHTML = records.map(r =>
        `<li>关卡 ${r.level}: ${Math.floor(r.time)}s, ${r.moves}步</li>`
    ).join('');
}

function checkGameState(): void {
    if (game.checkWin()) {
        winMessage.textContent = `用时: ${Math.floor(game.time)}s, 步数: ${game.moves}`;
        winModal.classList.remove('hidden');
    } else if (game.checkLose()) {
        loseModal.classList.remove('hidden');
    }
}

async function init(): Promise<void> {
    updateRecords();
    updateItemButtons();
    await game.initLevel(1);
    updateUI();
}

init();
