const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
const ctx = canvas.getContext('2d');

// Full-Screen Canvas Setup
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Big World Settings (2400 x 1800)
const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1800;

const camera = { x: 0, y: 0 };

// ==========================================
// OFFSCREEN CACHED NEON CITY FLOOR + SOLID TREES (60 FPS)
// ==========================================
const floorCanvas = document.createElement('canvas');
floorCanvas.width = WORLD_WIDTH;
floorCanvas.height = WORLD_HEIGHT;
const fctx = floorCanvas.getContext('2d');

// Solid Tree Trunks for Collision
const trees = [];

function drawTree(tx, ty, r = 24) {
    // Compact trunk collider so enemies & player can weave between trees easily
    trees.push({ x: tx, y: ty, r: Math.round(r * 0.45) });

    fctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    fctx.beginPath();
    fctx.arc(tx + 6, ty + 6, r, 0, Math.PI * 2);
    fctx.fill();

    fctx.fillStyle = '#14452f';
    fctx.beginPath();
    fctx.arc(tx, ty, r, 0, Math.PI * 2);
    fctx.fill();

    fctx.fillStyle = '#1e6b43';
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + (tx % 3);
        fctx.beginPath();
        fctx.arc(tx + Math.cos(a) * (r * 0.38), ty + Math.sin(a) * (r * 0.38), r * 0.55, 0, Math.PI * 2);
        fctx.fill();
    }

    fctx.fillStyle = '#2ea35c';
    fctx.beginPath();
    fctx.arc(tx - r * 0.2, ty - r * 0.2, r * 0.42, 0, Math.PI * 2);
    fctx.fill();
}

function drawBush(bx, by, r = 12) {
    fctx.fillStyle = '#165234';
    fctx.beginPath();
    fctx.arc(bx, by, r, 0, Math.PI * 2);
    fctx.fill();
    fctx.fillStyle = '#28854d';
    fctx.beginPath();
    fctx.arc(bx - 3, by - 3, r * 0.6, 0, Math.PI * 2);
    fctx.fill();
}

function buildNeonCityFloor() {
    trees.length = 0;

    // 1. Base City Sidewalk / Concrete
    fctx.fillStyle = '#181e2c';
    fctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    fctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    fctx.lineWidth = 1;
    for (let x = 0; x <= WORLD_WIDTH; x += 60) {
        fctx.beginPath(); fctx.moveTo(x, 0); fctx.lineTo(x, WORLD_HEIGHT); fctx.stroke();
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += 60) {
        fctx.beginPath(); fctx.moveTo(0, y); fctx.lineTo(WORLD_WIDTH, y); fctx.stroke();
    }

    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const roadW = 340;

    // 2. Lush Green Grass Parks & Roadside Lawns
    const grassZones = [
        { x: 326,  y: 326,  w: 678, h: 378 },
        { x: 1396, y: 326,  w: 678, h: 378 },
        { x: 326,  y: 1096, w: 678, h: 378 },
        { x: 1396, y: 1096, w: 678, h: 378 },
        { x: 0,    y: 0,    w: WORLD_WIDTH, h: 118 },
        { x: 0,    y: 1682, w: WORLD_WIDTH, h: 118 },
        { x: 0,    y: 118,  w: 118, h: WORLD_HEIGHT - 236 },
        { x: 2282, y: 118,  w: 118, h: WORLD_HEIGHT - 236 }
    ];

    grassZones.forEach((g) => {
        fctx.fillStyle = '#163826';
        fctx.fillRect(g.x, g.y, g.w, g.h);

        for (let i = 0; i < Math.floor((g.w * g.h) / 900); i++) {
            const gx = g.x + Math.random() * g.w;
            const gy = g.y + Math.random() * g.h;
            fctx.fillStyle = Math.random() < 0.5 ? '#1e4d33' : '#102b1c';
            fctx.fillRect(gx, gy, 4, 4);
        }

        fctx.strokeStyle = '#334054';
        fctx.lineWidth = 4;
        fctx.strokeRect(g.x, g.y, g.w, g.h);
    });

    // 3. Main Asphalt Roads
    fctx.fillStyle = '#1d212b';
    fctx.fillRect(0, cy - roadW / 2, WORLD_WIDTH, roadW);
    fctx.fillRect(cx - roadW / 2, 0, roadW, WORLD_HEIGHT);
    fctx.fillRect(140, 140, WORLD_WIDTH - 280, 160);
    fctx.fillRect(140, WORLD_HEIGHT - 300, WORLD_WIDTH - 280, 160);
    fctx.fillRect(140, 140, 160, WORLD_HEIGHT - 280);
    fctx.fillRect(WORLD_WIDTH - 300, 140, 160, WORLD_HEIGHT - 280);

    for (let i = 0; i < 1400; i++) {
        const rx = Math.random() * WORLD_WIDTH;
        const ry = Math.random() * WORLD_HEIGHT;
        fctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)';
        fctx.fillRect(rx, ry, 3, 3);
    }

    // 4. Road Curbs
    fctx.strokeStyle = '#3c4861';
    fctx.lineWidth = 6;
    fctx.beginPath();
    fctx.moveTo(0, cy - roadW / 2); fctx.lineTo(cx - roadW / 2, cy - roadW / 2);
    fctx.moveTo(cx + roadW / 2, cy - roadW / 2); fctx.lineTo(WORLD_WIDTH, cy - roadW / 2);
    fctx.moveTo(0, cy + roadW / 2); fctx.lineTo(cx - roadW / 2, cy + roadW / 2);
    fctx.moveTo(cx + roadW / 2, cy + roadW / 2); fctx.lineTo(WORLD_WIDTH, cy + roadW / 2);
    fctx.moveTo(cx - roadW / 2, 0); fctx.lineTo(cx - roadW / 2, cy - roadW / 2);
    fctx.moveTo(cx - roadW / 2, cy + roadW / 2); fctx.lineTo(cx - roadW / 2, WORLD_HEIGHT);
    fctx.moveTo(cx + roadW / 2, 0); fctx.lineTo(cx + roadW / 2, cy - roadW / 2);
    fctx.moveTo(cx + roadW / 2, cy + roadW / 2); fctx.lineTo(cx + roadW / 2, WORLD_HEIGHT);
    fctx.stroke();

    // 5. Double Yellow Center Lines
    fctx.strokeStyle = '#e6b800';
    fctx.lineWidth = 4;
    [-6, 6].forEach((off) => {
        fctx.beginPath();
        fctx.moveTo(0, cy + off); fctx.lineTo(cx - roadW / 2 - 45, cy + off);
        fctx.moveTo(cx + roadW / 2 + 45, cy + off); fctx.lineTo(WORLD_WIDTH, cy + off);
        fctx.stroke();

        fctx.beginPath();
        fctx.moveTo(cx + off, 0); fctx.lineTo(cx + off, cy - roadW / 2 - 45);
        fctx.moveTo(cx + off, cy + roadW / 2 + 45); fctx.lineTo(cx + off, WORLD_HEIGHT);
        fctx.stroke();
    });

    // 6. White Dashed Lane Markings
    fctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    fctx.lineWidth = 3;
    fctx.setLineDash([28, 28]);
    [-roadW / 4, roadW / 4].forEach((off) => {
        fctx.beginPath();
        fctx.moveTo(0, cy + off); fctx.lineTo(cx - roadW / 2 - 45, cy + off);
        fctx.moveTo(cx + roadW / 2 + 45, cy + off); fctx.lineTo(WORLD_WIDTH, cy + off);
        fctx.stroke();

        fctx.beginPath();
        fctx.moveTo(cx + off, 0); fctx.lineTo(cx + off, cy - roadW / 2 - 45);
        fctx.moveTo(cx + off, cy + roadW / 2 + 45); fctx.lineTo(cx + off, WORLD_HEIGHT);
        fctx.stroke();
    });
    fctx.setLineDash([]);

    // 7. Zebra Crossings
    fctx.fillStyle = 'rgba(240, 245, 255, 0.78)';
    const stripeCount = 8;
    const stripeGap = roadW / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
        const sy = cy - roadW / 2 + i * stripeGap + 10;
        fctx.fillRect(cx - roadW / 2 - 40, sy, 34, stripeGap - 18);
        fctx.fillRect(cx + roadW / 2 + 6, sy, 34, stripeGap - 18);

        const sx = cx - roadW / 2 + i * stripeGap + 10;
        fctx.fillRect(sx, cy - roadW / 2 - 40, stripeGap - 18, 34);
        fctx.fillRect(sx, cy + roadW / 2 + 6, stripeGap - 18, 34);
    }

    // 8. Roadside Trees & Bushes
    for (let x = 380; x <= 960; x += 130) {
        drawTree(x, 668, 24);
        drawBush(x + 62, 678, 11);
        drawTree(x, 1132, 24);
        drawBush(x + 62, 1122, 11);
    }
    for (let x = 1440; x <= 2020; x += 130) {
        drawTree(x, 668, 24);
        drawBush(x + 62, 678, 11);
        drawTree(x, 1132, 24);
        drawBush(x + 62, 1122, 11);
    }

    for (let y = 390; y <= 610; y += 120) {
        drawTree(966, y, 23);
        drawTree(1434, y, 23);
    }
    for (let y = 1190; y <= 1410; y += 120) {
        drawTree(966, y, 23);
        drawTree(1434, y, 23);
    }

    for (let x = 80; x <= WORLD_WIDTH - 80; x += 135) {
        if (Math.abs(x - cx) > 200) {
            drawTree(x, 60, 26);
            drawTree(x, WORLD_HEIGHT - 60, 26);
        }
    }
    for (let y = 190; y <= WORLD_HEIGHT - 190; y += 135) {
        if (Math.abs(y - cy) > 200) {
            drawTree(60, y, 26);
            drawTree(WORLD_WIDTH - 60, y, 26);
        }
    }

    // 9. Subtle Neon Streetlight Reflections
    const puddles = [
        { x: cx - 420, y: cy - 80, r: 90, col: 'rgba(0, 243, 255, 0.08)' },
        { x: cx + 440, y: cy + 70, r: 100, col: 'rgba(255, 0, 128, 0.08)' },
        { x: cx - 70,  y: cy - 420, r: 85, col: 'rgba(0, 243, 255, 0.07)' },
        { x: cx + 80,  y: cy + 430, r: 95, col: 'rgba(255, 0, 128, 0.07)' }
    ];
    puddles.forEach((p) => {
        const grad = fctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
        grad.addColorStop(0, p.col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = grad;
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fctx.fill();
    });
}
buildNeonCityFloor();

// Game State
let gameState = 'MENU'; // 'MENU', 'PLAYING', 'GAMEOVER'
let score = 0;
let gameStartTime = 0;
let currentDifficulty = 'MEDIUM';

const DIFFICULTIES = {
    EASY:   { label: 'EASY',   color: '#00ff88', maxEnemies: 4, enemySpeed: 1.5, fireRate: 130, bulletSpeed: 5.5 },
    MEDIUM: { label: 'MEDIUM', color: '#ffaa00', maxEnemies: 6, enemySpeed: 2.1, fireRate: 95,  bulletSpeed: 7.0 },
    HARD:   { label: 'HARD',   color: '#ff2255', maxEnemies: 8, enemySpeed: 2.7, fireRate: 65,  bulletSpeed: 8.5 }
};

// Multi-Color Shipping Containers (Cover Obstacles)
const obstacles = [
    { x: 420,  y: 350,  w: 160, h: 90,  color: '#c0392b', dark: '#802018', light: '#e74c3c' },
    { x: 1820, y: 350,  w: 160, h: 90,  color: '#2471a3', dark: '#154360', light: '#3498db' },
    { x: 420,  y: 1360, w: 160, h: 90,  color: '#d4ac0d', dark: '#9a7d0a', light: '#f1c40f' },
    { x: 1820, y: 1360, w: 160, h: 90,  color: '#1e8449', dark: '#145a32', light: '#2ecc71' },
    { x: 1080, y: 500,  w: 240, h: 76,  color: '#d35400', dark: '#873600', light: '#e67e22' },
    { x: 1080, y: 1230, w: 240, h: 76,  color: '#138d75', dark: '#0b5345', light: '#1abc9c' },
    { x: 750,  y: 810,  w: 86,  h: 180, color: '#7d3c98', dark: '#4a235a', light: '#9b59b6' },
    { x: 1560, y: 810,  w: 86,  h: 180, color: '#a04000', dark: '#6e2c00', light: '#ca6f1e' }
];

// Draw Detailed Top-Down Shipping Container
function drawContainer(o) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(o.x + 8, o.y + 8, o.w, o.h);

    ctx.fillStyle = o.color;
    ctx.fillRect(o.x, o.y, o.w, o.h);

    const isHorizontal = o.w >= o.h;
    if (isHorizontal) {
        for (let rx = o.x + 12; rx < o.x + o.w - 10; rx += 14) {
            ctx.fillStyle = o.dark;
            ctx.fillRect(rx, o.y + 6, 5, o.h - 12);
            ctx.fillStyle = o.light;
            ctx.fillRect(rx + 5, o.y + 6, 3, o.h - 12);
        }
    } else {
        for (let ry = o.y + 12; ry < o.y + o.h - 10; ry += 14) {
            ctx.fillStyle = o.dark;
            ctx.fillRect(o.x + 6, ry, o.w - 12, 5);
            ctx.fillStyle = o.light;
            ctx.fillRect(o.x + 6, ry + 5, o.w - 12, 3);
        }
    }

    ctx.strokeStyle = o.dark;
    ctx.lineWidth = 4;
    ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x + 2, o.y + o.h - 2);
    ctx.lineTo(o.x + 2, o.y + 2);
    ctx.lineTo(o.x + o.w - 2, o.y + 2);
    ctx.stroke();

    ctx.fillStyle = '#22262e';
    const cs = 10;
    ctx.fillRect(o.x, o.y, cs, cs);
    ctx.fillRect(o.x + o.w - cs, o.y, cs, cs);
    ctx.fillRect(o.x, o.y + o.h - cs, cs, cs);
    ctx.fillRect(o.x + o.w - cs, o.y + o.h - cs, cs, cs);
}

// Player Object (Vigor - 20 HP Capacity)
const player = {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2,
    radius: 20,
    speed: 5.2,
    hp: 20,
    maxHp: 20,
    shieldAngle: 0,
    shieldRadius: 46,
    shieldArc: Math.PI * 0.65,
    hitFlash: 0,
    walkCycle: 0,
    isMoving: false
};

let enemies = [];
let bullets = [];
let respawnQueue = [];
let particles = [];

const MAX_PARTICLES = 80;
const MAX_BULLETS = 120;

// Controls
const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2 };

window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === 'f') {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }

    if (gameState === 'MENU') {
        if (k === '1') startGame('EASY');
        if (k === '2') startGame('MEDIUM');
        if (k === '3') startGame('HARD');
    } else if (gameState === 'GAMEOVER') {
        if (k === 'r') startGame(currentDifficulty);
        if (k === 'm') gameState = 'MENU';
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('click', (e) => {
    if (gameState !== 'MENU') return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const btnW = 240, btnH = 54;
    const startY = canvas.height / 2 - 20;
    const list = ['EASY', 'MEDIUM', 'HARD'];

    list.forEach((diff, i) => {
        const bx = canvas.width / 2 - btnW / 2;
        const by = startY + i * 74;
        if (cx >= bx && cx <= bx + btnW && cy >= by && cy <= by + btnH) {
            startGame(diff);
        }
    });
});

// Helper: Check if circle overlaps any container
function hitsObstacle(x, y, r) {
    for (const o of obstacles) {
        const closestX = Math.max(o.x, Math.min(x, o.x + o.w));
        const closestY = Math.max(o.y, Math.min(y, o.y + o.h));
        const dx = x - closestX;
        const dy = y - closestY;
        if (dx * dx + dy * dy < r * r) return o;
    }
    return null;
}

// Helper: Check if circle overlaps any solid tree trunk
function hitsTree(x, y, r) {
    for (const t of trees) {
        const dx = x - t.x;
        const dy = y - t.y;
        const minDist = r + t.r;
        if (dx * dx + dy * dy < minDist * minDist) return t;
    }
    return null;
}

// Helper: Combined solid check for movement/spawning
function hitsSolid(x, y, r) {
    return hitsObstacle(x, y, r) || hitsTree(x, y, r);
}

// Helper: Find which container is blocking line of sight
function getBlockingObstacle(x1, y1, x2, y2, pad = 12) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(dist / 14);
    for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        for (const o of obstacles) {
            if (px >= o.x - pad && px <= o.x + o.w + pad && py >= o.y - pad && py <= o.y + o.h + pad) {
                return o;
            }
        }
    }
    return null;
}

// Helper: Check if any tree trunk is blocking line of sight
function getBlockingTree(x1, y1, x2, y2, pad = 4) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(dist / 16);
    for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        for (const tr of trees) {
            const dx = px - tr.x;
            const dy = py - tr.y;
            const rr = tr.r + pad;
            if (dx * dx + dy * dy <= rr * rr) return tr;
        }
    }
    return null;
}

// Spawn Enemy (Mix of Zombies & Terrorists)
function spawnEnemy() {
    const cfg = DIFFICULTIES[currentDifficulty];
    let ex, ey, tries = 0;

    do {
        ex = 140 + Math.random() * (WORLD_WIDTH - 280);
        ey = 140 + Math.random() * (WORLD_HEIGHT - 280);
        tries++;
    } while (
        tries < 50 &&
        (Math.hypot(ex - player.x, ey - player.y) < 420 || hitsSolid(ex, ey, 34))
    );

    const type = Math.random() < 0.45 ? 'ZOMBIE' : 'TERRORIST';

    enemies.push({
        x: ex,
        y: ey,
        type: type,
        radius: 20,
        speed: type === 'ZOMBIE' ? cfg.enemySpeed * 1.15 : cfg.enemySpeed * 0.9,
        angle: 0,
        walkCycle: Math.random() * 10,
        steerDir: Math.random() < 0.5 ? 1 : -1,
        steerTimer: 0,
        muzzleFlash: 0,
        fireCooldown: Math.floor(Math.random() * cfg.fireRate) + 30
    });
}

function startGame(diff) {
    currentDifficulty = diff;
    gameState = 'PLAYING';
    score = 0;
    gameStartTime = Date.now();

    player.x = WORLD_WIDTH / 2;
    player.y = WORLD_HEIGHT / 2;
    player.hp = player.maxHp;
    player.hitFlash = 0;
    player.walkCycle = 0;

    enemies = [];
    bullets = [];
    respawnQueue = [];
    particles = [];

    const cfg = DIFFICULTIES[currentDifficulty];
    for (let i = 0; i < cfg.maxEnemies; i++) {
        spawnEnemy();
    }

    camera.x = player.x - canvas.width / 2;
    camera.y = player.y - canvas.height / 2;
}

function createSparks(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4;
        particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 20 + Math.random() * 12,
            color
        });
    }
}

function update() {
    if (gameState !== 'PLAYING') return;

    const cfg = DIFFICULTIES[currentDifficulty];
    const now = Date.now();
    const elapsedSec = (now - gameStartTime) / 1000;

    // 1. Shield Aiming with Deadzone (No spinning glitch when mouse is on character!)
    const worldMouseX = mouse.x + camera.x;
    const worldMouseY = mouse.y + camera.y;
    const mouseDist = Math.hypot(worldMouseX - player.x, worldMouseY - player.y);

    if (mouseDist > 12) {
        player.shieldAngle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
    }

    // 2. Aim-Relative Player Movement
    let forward = 0, strafe = 0;
    if (keys['w'] || keys['arrowup']) forward += 1;
    if (keys['s'] || keys['arrowdown']) forward -= 1;
    if (keys['d'] || keys['arrowright']) strafe += 1;
    if (keys['a'] || keys['arrowleft']) strafe -= 1;

    // Stop forward jitter if cursor is directly on top of Vigor
    if (forward > 0 && mouseDist < 18) {
        forward = 0;
    }

    player.isMoving = (forward !== 0 || strafe !== 0);
    if (player.isMoving) {
        player.walkCycle += 0.25;
    }

    if (forward !== 0 && strafe !== 0) {
        forward *= 0.7071;
        strafe *= 0.7071;
    }

    const cosA = Math.cos(player.shieldAngle);
    const sinA = Math.sin(player.shieldAngle);

    const dx = forward * cosA - strafe * sinA;
    const dy = forward * sinA + strafe * cosA;

    const nextX = Math.max(player.radius, Math.min(WORLD_WIDTH - player.radius, player.x + dx * player.speed));
    if (!hitsSolid(nextX, player.y, player.radius)) player.x = nextX;

    const nextY = Math.max(player.radius, Math.min(WORLD_HEIGHT - player.radius, player.y + dy * player.speed));
    if (!hitsSolid(player.x, nextY, player.radius)) player.y = nextY;

    if (player.hitFlash > 0) player.hitFlash--;

    // 3. Smooth Camera Follow
    const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width / 2));
    const targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, player.y - canvas.height / 2));
    camera.x += (targetCamX - camera.x) * 0.12;
    camera.y += (targetCamY - camera.y) * 0.12;

    // 4. Smart 5-Minute Respawn Rule
    for (let i = respawnQueue.length - 1; i >= 0; i--) {
        if (now >= respawnQueue[i]) {
            if (enemies.length < cfg.maxEnemies) spawnEnemy();
            respawnQueue.splice(i, 1);
        }
    }

    // 5. Update Enemies (Container Pathfinding + Smooth Tangent Tree-Avoidance)
    enemies.forEach((en, idx) => {
        const directAngle = Math.atan2(player.y - en.y, player.x - en.x);
        const dist = Math.hypot(player.x - en.x, player.y - en.y);
        const stopDist = en.type === 'ZOMBIE' ? 140 : 280;

        const blockingWall = getBlockingObstacle(en.x, en.y, player.x, player.y, 12);
        const blockingTree = getBlockingTree(en.x, en.y, player.x, player.y, 4);
        const canSee = (blockingWall === null && blockingTree === null);

        if (dist > stopDist || !canSee) {
            let targetX = player.x;
            let targetY = player.y;

            // Container Corner Pathfinding
            if (blockingWall) {
                const margin = en.radius + 20;
                const corners = [
                    { x: blockingWall.x - margin, y: blockingWall.y - margin },
                    { x: blockingWall.x + blockingWall.w + margin, y: blockingWall.y - margin },
                    { x: blockingWall.x - margin, y: blockingWall.y + blockingWall.h + margin },
                    { x: blockingWall.x + blockingWall.w + margin, y: blockingWall.y + blockingWall.h + margin }
                ];

                let validCorners = corners.filter((c) => {
                    const dToEn = Math.hypot(c.x - en.x, c.y - en.y);
                    return dToEn > 26 &&
                        !getBlockingObstacle(en.x, en.y, c.x, c.y, 4) &&
                        !getBlockingObstacle(c.x, c.y, player.x, player.y, 4);
                });

                if (validCorners.length === 0) {
                    validCorners = corners.filter((c) => {
                        const dToEn = Math.hypot(c.x - en.x, c.y - en.y);
                        return dToEn > 26 && !getBlockingObstacle(en.x, en.y, c.x, c.y, 4);
                    });
                }

                if (validCorners.length > 0) {
                    let bestCorner = validCorners[0];
                    let bestScore = Infinity;
                    for (const c of validCorners) {
                        const scoreDist = Math.hypot(c.x - en.x, c.y - en.y) + Math.hypot(player.x - c.x, player.y - c.y);
                        if (scoreDist < bestScore) {
                            bestScore = scoreDist;
                            bestCorner = c;
                        }
                    }
                    targetX = bestCorner.x;
                    targetY = bestCorner.y;
                }
            }

            let moveAngle = Math.atan2(targetY - en.y, targetX - en.x);

            // Smooth Tangent Avoidance around Trees (commits to one side, never vibrates!)
            const aheadX = en.x + Math.cos(moveAngle) * (en.radius + 14);
            const aheadY = en.y + Math.sin(moveAngle) * (en.radius + 14);
            const nearTree = hitsTree(aheadX, aheadY, en.radius);

            if (nearTree) {
                const toTree = Math.atan2(nearTree.y - en.y, nearTree.x - en.x);
                if (en.steerTimer <= 0) {
                    // Pick whichever side of the tree is closer to the player
                    let diff = directAngle - toTree;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    en.steerDir = diff >= 0 ? 1 : -1;
                    en.steerTimer = 24;
                }
                moveAngle = toTree + en.steerDir * (Math.PI * 0.58);
            } else if (en.steerTimer > 0) {
                en.steerTimer--;
            }

            let vx = Math.cos(moveAngle) * en.speed;
            let vy = Math.sin(moveAngle) * en.speed;

            // Gentle enemy-to-enemy separation
            for (let j = 0; j < enemies.length; j++) {
                if (j === idx) continue;
                const other = enemies[j];
                const d = Math.hypot(en.x - other.x, en.y - other.y);
                if (d > 0 && d < 46) {
                    vx += ((en.x - other.x) / d) * 0.9;
                    vy += ((en.y - other.y) / d) * 0.9;
                }
            }

            const nx = Math.max(en.radius, Math.min(WORLD_WIDTH - en.radius, en.x + vx));
            const ny = Math.max(en.radius, Math.min(WORLD_HEIGHT - en.radius, en.y + vy));

            if (!hitsSolid(nx, en.y, en.radius)) en.x = nx;
            if (!hitsSolid(en.x, ny, en.radius)) en.y = ny;

            en.angle = canSee ? directAngle : moveAngle;
            en.walkCycle += en.type === 'ZOMBIE' ? 0.16 : 0.2;
        } else {
            en.angle = directAngle;
        }

        if (en.muzzleFlash > 0) en.muzzleFlash--;

        en.fireCooldown--;
        if (en.fireCooldown <= 0 && dist < 850 && canSee) {
            if (bullets.length >= MAX_BULLETS) bullets.shift();
            const isZombie = en.type === 'ZOMBIE';
            const bSpd = isZombie ? cfg.bulletSpeed * 0.85 : cfg.bulletSpeed;

            bullets.push({
                x: en.x + Math.cos(directAngle) * 26,
                y: en.y + Math.sin(directAngle) * 26,
                vx: Math.cos(directAngle) * bSpd,
                vy: Math.sin(directAngle) * bSpd,
                radius: isZombie ? 7 : 5,
                deflected: false,
                toxic: isZombie,
                bounces: 0
            });
            en.muzzleFlash = 6;
            en.fireCooldown = isZombie ? Math.floor(cfg.fireRate * 1.15) : cfg.fireRate;
        }
    });

    // 6. Update Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        const prevX = b.x;
        const prevY = b.y;
        b.x += b.vx;
        b.y += b.vy;

        // World Wall Bounce
        let bounced = false;
        if (b.x - b.radius <= 0 || b.x + b.radius >= WORLD_WIDTH) {
            b.vx *= -1;
            b.x = Math.max(b.radius, Math.min(WORLD_WIDTH - b.radius, b.x));
            bounced = true;
        }
        if (b.y - b.radius <= 0 || b.y + b.radius >= WORLD_HEIGHT) {
            b.vy *= -1;
            b.y = Math.max(b.radius, Math.min(WORLD_HEIGHT - b.radius, b.y));
            bounced = true;
        }

        // Container Bounce
        const hitObs = hitsObstacle(b.x, b.y, b.radius);
        if (hitObs) {
            if (prevX + b.radius <= hitObs.x || prevX - b.radius >= hitObs.x + hitObs.w) {
                b.vx *= -1;
            } else {
                b.vy *= -1;
            }
            b.x = prevX;
            b.y = prevY;
            bounced = true;
        }

        // Tree Trunk Hit
        const hitT = hitsTree(b.x, b.y, b.radius);
        if (hitT) {
            createSparks(b.x, b.y, '#2ea35c', 5);
            bullets.splice(i, 1);
            continue;
        }

        if (bounced) {
            b.bounces++;
            createSparks(b.x, b.y, b.deflected ? '#00f3ff' : (b.toxic ? '#66ff33' : '#ffaa00'), 4);
            if (b.bounces > (b.deflected ? 4 : 2)) {
                bullets.splice(i, 1);
                continue;
            }
        }

        // Tighter Shield Deflection
        const distToPlayer = Math.hypot(b.x - player.x, b.y - player.y);
        if (!b.deflected && distToPlayer <= player.shieldRadius + b.radius + 5 && distToPlayer >= player.radius - 6) {
            const bulletAngle = Math.atan2(b.y - player.y, b.x - player.x);
            let angleDiff = Math.abs(bulletAngle - player.shieldAngle);
            if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

            if (angleDiff <= player.shieldArc / 2 + 0.08) {
                b.deflected = true;
                b.toxic = false;
                const spd = Math.hypot(b.vx, b.vy) * 1.35;
                b.vx = Math.cos(player.shieldAngle) * spd;
                b.vy = Math.sin(player.shieldAngle) * spd;
                b.x = player.x + Math.cos(player.shieldAngle) * (player.shieldRadius + b.radius + 2);
                b.y = player.y + Math.sin(player.shieldAngle) * (player.shieldRadius + b.radius + 2);
                b.bounces = 0;
                createSparks(b.x, b.y, '#00f3ff', 10);
                continue;
            }
        }

        // Player Hit
        if (!b.deflected && distToPlayer < player.radius + b.radius) {
            player.hp--;
            player.hitFlash = 10;
            createSparks(player.x, player.y, '#ff2255', 10);
            bullets.splice(i, 1);
            if (player.hp <= 0) {
                player.hp = 0;
                gameState = 'GAMEOVER';
            }
            continue;
        }

        // Deflected Bullet Hitting Enemies
        if (b.deflected) {
            let hitEnemy = false;
            for (let j = enemies.length - 1; j >= 0; j--) {
                const en = enemies[j];
                if (Math.hypot(b.x - en.x, b.y - en.y) < en.radius + b.radius) {
                    createSparks(en.x, en.y, en.type === 'ZOMBIE' ? '#66ff33' : '#ff3366', 14);
                    enemies.splice(j, 1);
                    score += 100 + b.bounces * 50;
                    hitEnemy = true;

                    if (elapsedSec <= 300) {
                        respawnQueue.push(now + 3000);
                    }
                    break;
                }
            }
            if (hitEnemy) {
                bullets.splice(i, 1);
                continue;
            }
        }
    }

    // 7. Update Sparks
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
    }
}

// ==========================================
// REAL TOP-DOWN ANIMATED HUMANOIDS (60 FPS)
// ==========================================
function drawHeroVigor(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.shieldAngle);

    const legSwing = p.isMoving ? Math.sin(p.walkCycle) * 7 : 0;

    ctx.fillStyle = '#1b2234';
    ctx.fillRect(-6 + legSwing, -13, 12, 7);
    ctx.fillRect(-6 - legSwing, 6, 12, 7);

    ctx.fillStyle = p.hitFlash > 0 ? '#ff2255' : '#142642';
    ctx.beginPath();
    ctx.roundRect(-12, -17, 22, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f1c27d';
    ctx.fillRect(6, -15, 11, 6);
    ctx.fillRect(6, 9, 11, 6);

    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(15, -7, 6, 14);

    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#181820';
    ctx.beginPath();
    ctx.arc(-2, 0, 10, Math.PI * 0.45, Math.PI * 1.55);
    ctx.fill();

    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(5, -6, 4, 12);

    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.28)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.shieldRadius, p.shieldAngle - p.shieldArc / 2, p.shieldAngle + p.shieldArc / 2);
    ctx.stroke();

    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.shieldRadius, p.shieldAngle - p.shieldArc / 2, p.shieldAngle + p.shieldArc / 2);
    ctx.stroke();
    ctx.restore();
}

function drawZombie(en) {
    ctx.save();
    ctx.translate(en.x, en.y);
    ctx.rotate(en.angle);

    const legSwing = Math.sin(en.walkCycle) * 6;
    const armSway = Math.cos(en.walkCycle) * 2.5;

    ctx.fillStyle = '#263022';
    ctx.fillRect(-6 + legSwing, -11, 10, 6);
    ctx.fillRect(-6 - legSwing, 5, 10, 6);

    ctx.fillStyle = '#3b4a36';
    ctx.beginPath();
    ctx.roundRect(-11, -15, 20, 30, 7);
    ctx.fill();
    ctx.strokeStyle = '#66ff33';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#74b857';
    ctx.fillRect(5, -14 + armSway, 16, 6);
    ctx.fillRect(5, 8 - armSway, 16, 6);

    ctx.fillStyle = '#74b857';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff2244';
    ctx.fillRect(5, -5, 3, 3);
    ctx.fillRect(5, 2, 3, 3);

    ctx.restore();
}

function drawTerrorist(en) {
    ctx.save();
    ctx.translate(en.x, en.y);
    ctx.rotate(en.angle);

    const legSwing = Math.sin(en.walkCycle) * 6;

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-6 + legSwing, -11, 10, 6);
    ctx.fillRect(-6 - legSwing, 5, 10, 6);

    ctx.fillStyle = '#3a2228';
    ctx.beginPath();
    ctx.roundRect(-11, -16, 20, 32, 6);
    ctx.fill();
    ctx.strokeStyle = '#ff3355';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#d4a373';
    ctx.fillRect(4, -12, 10, 5);
    ctx.fillRect(6, 5, 10, 5);

    ctx.fillStyle = '#222228';
    ctx.fillRect(8, -2, 22, 5);

    if (en.muzzleFlash > 0) {
        ctx.fillStyle = '#ffdd55';
        ctx.beginPath();
        ctx.arc(32, 0.5, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff2244';
    ctx.beginPath();
    ctx.arc(-1, 0, 9.5, Math.PI * 0.4, Math.PI * 1.6);
    ctx.fill();

    ctx.restore();
}

// ==========================================
// 6th STYLE RETRO PIXEL-ART 20 HP BAR
// ==========================================
function drawPixelHealthBar(x, y, hp, maxHp) {
    const px = 4;

    const heartMap = [
        '00110001100',
        '01221012210',
        '12322122221',
        '12222222221',
        '12222222221',
        '01222222210',
        '00122222100',
        '00012221000',
        '00001210000',
        '00000100000'
    ];

    heartMap.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
            const val = row[c];
            if (val === '0') continue;
            if (val === '1') ctx.fillStyle = '#ffffff';
            if (val === '2') ctx.fillStyle = '#ff2a3c';
            if (val === '3') ctx.fillStyle = '#ff99a2';
            ctx.fillRect(x + c * px, y + r * px, px, px);
        }
    });

    const bx = x + 56;
    const by = y + 6;
    const bw = 240;
    const bh = 26;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + px, by, bw - px * 2, bh);
    ctx.fillRect(bx, by + px, bw, bh - px * 2);

    const ix = bx + px;
    const iy = by + px;
    const iw = bw - px * 2;
    const ih = bh - px * 2;

    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(ix, iy, iw, ih);

    const ratio = Math.max(0, hp / maxHp);
    const fillW = Math.round(iw * ratio);
    if (fillW > 0) {
        ctx.fillStyle = '#8ce000';
        ctx.fillRect(ix, iy, fillW, ih);
        ctx.fillStyle = '#b4ff39';
        ctx.fillRect(ix, iy, fillW, px);
        ctx.fillStyle = '#6bb000';
        ctx.fillRect(ix, iy + ih - px, fillW, px);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`VIGOR  HP ${hp}/${maxHp}`, bx + 4, by + bh + 18);
}

// ==========================================
// LIVE MINI-MAP (Bottom-Right)
// ==========================================
function drawMiniMap() {
    const mw = 200;
    const mh = 150;
    const mx = canvas.width - mw - 20;
    const my = canvas.height - mh - 20;
    const sx = mw / WORLD_WIDTH;
    const sy = mh / WORLD_HEIGHT;

    ctx.fillStyle = 'rgba(8, 12, 24, 0.85)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, mw, mh);

    obstacles.forEach((o) => {
        ctx.fillStyle = o.light;
        ctx.fillRect(mx + o.x * sx, my + o.y * sy, o.w * sx, o.h * sy);
    });

    enemies.forEach((en) => {
        ctx.fillStyle = en.type === 'ZOMBIE' ? '#66ff33' : '#ff3366';
        ctx.beginPath();
        ctx.arc(mx + en.x * sx, my + en.y * sy, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.arc(mx + player.x * sx, my + player.y * sy, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + camera.x * sx, my + camera.y * sy, canvas.width * sx, canvas.height * sy);
}

function draw() {
    ctx.fillStyle = '#070710';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // START MENU
    if (gameState === 'MENU') {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00f3ff';
        ctx.font = 'bold 54px monospace';
        ctx.fillText('RICOCHET SHIELD', canvas.width / 2, canvas.height / 2 - 110);

        ctx.fillStyle = '#aaaaaa';
        ctx.font = '18px monospace';
        ctx.fillText('Select Difficulty (Click or Press 1, 2, 3)  |  Press F for Fullscreen', canvas.width / 2, canvas.height / 2 - 60);

        const btnW = 240, btnH = 54;
        const startY = canvas.height / 2 - 20;
        const list = ['EASY', 'MEDIUM', 'HARD'];

        list.forEach((diff, i) => {
            const cfg = DIFFICULTIES[diff];
            const bx = canvas.width / 2 - btnW / 2;
            const by = startY + i * 74;

            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fillRect(bx, by, btnW, btnH);
            ctx.strokeStyle = cfg.color;
            ctx.lineWidth = 3;
            ctx.strokeRect(bx, by, btnW, btnH);

            ctx.fillStyle = cfg.color;
            ctx.font = 'bold 24px monospace';
            ctx.fillText(`${i + 1}. ${cfg.label}`, canvas.width / 2, by + 35);
        });
        ctx.textAlign = 'left';
        return;
    }

    // WORLD SPACE RENDERING
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    // Draw Cached Neon City Road + Trees Floor (Instant 60 FPS!)
    ctx.drawImage(floorCanvas, 0, 0);

    // Arena Outer Wall
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Multi-Color Shipping Containers
    obstacles.forEach((o) => {
        drawContainer(o);
    });

    // Particles
    particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / 32);
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Animated Enemies (Zombies & Terrorists)
    enemies.forEach((en) => {
        if (en.type === 'ZOMBIE') drawZombie(en);
        else drawTerrorist(en);
    });

    // Bullets
    bullets.forEach((b) => {
        ctx.fillStyle = b.deflected ? '#00f3ff' : (b.toxic ? '#66ff33' : '#ffaa00');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
    });

    // Animated Hero (Vigor)
    drawHeroVigor(player);

    ctx.restore();

    // HUD
    drawPixelHealthBar(22, 20, player.hp, player.maxHp);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`SCORE: ${score}`, canvas.width - 24, 40);

    ctx.fillStyle = DIFFICULTIES[currentDifficulty].color;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`MODE: ${currentDifficulty}  |  [F] Fullscreen`, canvas.width - 24, 66);
    ctx.textAlign = 'left';

    drawMiniMap();

    // GAME OVER SCREEN
    if (gameState === 'GAMEOVER') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff0055';
        ctx.font = 'bold 52px monospace';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px monospace';
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 18);
        ctx.fillStyle = '#00f3ff';
        ctx.font = '18px monospace';
        ctx.fillText("Press 'R' to Restart  |  Press 'M' for Menu", canvas.width / 2, canvas.height / 2 + 64);
        ctx.textAlign = 'left';
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();