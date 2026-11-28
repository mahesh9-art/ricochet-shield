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

// Cover Crates / Obstacles in the Big Map
const obstacles = [
    { x: 420,  y: 350,  w: 160, h: 90 },
    { x: 1820, y: 350,  w: 160, h: 90 },
    { x: 420,  y: 1360, w: 160, h: 90 },
    { x: 1820, y: 1360, w: 160, h: 90 },
    { x: 1080, y: 500,  w: 240, h: 70 },
    { x: 1080, y: 1230, w: 240, h: 70 },
    { x: 750,  y: 820,  w: 90,  h: 180 },
    { x: 1560, y: 820,  w: 90,  h: 180 }
];

// Player Object (20 HP Capacity)
const player = {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2,
    radius: 18,
    speed: 5.2,
    hp: 20,
    maxHp: 20,
    shieldAngle: 0,
    shieldRadius: 42,
    shieldArc: Math.PI * 0.65,
    hitFlash: 0
};

let enemies = [];
let bullets = [];
let respawnQueue = [];
let particles = [];

// Controls
const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2 };

window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    // 'F' for Fullscreen Toggle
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

// Helper: Check if circle overlaps any obstacle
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

// Spawn Enemy safely inside the Big Map
function spawnEnemy() {
    const cfg = DIFFICULTIES[currentDifficulty];
    let ex, ey, tries = 0;

    do {
        ex = 100 + Math.random() * (WORLD_WIDTH - 200);
        ey = 100 + Math.random() * (WORLD_HEIGHT - 200);
        tries++;
    } while (
        tries < 50 &&
        (Math.hypot(ex - player.x, ey - player.y) < 420 || hitsObstacle(ex, ey, 28))
    );

    enemies.push({
        x: ex,
        y: ey,
        radius: 18,
        speed: cfg.enemySpeed,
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

function createSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4;
        particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 22 + Math.random() * 14,
            color
        });
    }
}

function update() {
    if (gameState !== 'PLAYING') return;

    const cfg = DIFFICULTIES[currentDifficulty];
    const now = Date.now();
    const elapsedSec = (now - gameStartTime) / 1000;

    // 1. Shield Aiming (Pehle calculate hoga taaki movement iske hisaab se chale)
    const worldMouseX = mouse.x + camera.x;
    const worldMouseY = mouse.y + camera.y;
    player.shieldAngle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);

    // 2. Aim-Relative Player Movement (W = Forward toward shield, S = Back, A/D = Strafe)
    let forward = 0, strafe = 0;
    if (keys['w'] || keys['arrowup']) forward += 1;
    if (keys['s'] || keys['arrowdown']) forward -= 1;
    if (keys['d'] || keys['arrowright']) strafe += 1;
    if (keys['a'] || keys['arrowleft']) strafe -= 1;

    if (forward !== 0 && strafe !== 0) {
        forward *= 0.7071;
        strafe *= 0.7071;
    }

    const cosA = Math.cos(player.shieldAngle);
    const sinA = Math.sin(player.shieldAngle);

    const dx = forward * cosA - strafe * sinA;
    const dy = forward * sinA + strafe * cosA;

    const nextX = Math.max(player.radius, Math.min(WORLD_WIDTH - player.radius, player.x + dx * player.speed));
    if (!hitsObstacle(nextX, player.y, player.radius)) player.x = nextX;

    const nextY = Math.max(player.radius, Math.min(WORLD_HEIGHT - player.radius, player.y + dy * player.speed));
    if (!hitsObstacle(player.x, nextY, player.radius)) player.y = nextY;

    if (player.hitFlash > 0) player.hitFlash--;

    // 3. Smooth Camera Follow (Clamped to World Bounds)
    const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width / 2));
    const targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, player.y - canvas.height / 2));
    camera.x += (targetCamX - camera.x) * 0.12;
    camera.y += (targetCamY - camera.y) * 0.12;

    // 4. Smart 5-Minute Respawn Rule (First 300 seconds -> 3 sec respawn)
    for (let i = respawnQueue.length - 1; i >= 0; i--) {
        if (now >= respawnQueue[i]) {
            if (enemies.length < cfg.maxEnemies) spawnEnemy();
            respawnQueue.splice(i, 1);
        }
    }

    // 5. Update Enemies
    enemies.forEach((en) => {
        const ang = Math.atan2(player.y - en.y, player.x - en.x);
        const dist = Math.hypot(player.x - en.x, player.y - en.y);

        if (dist > 260) {
            const nx = en.x + Math.cos(ang) * en.speed;
            const ny = en.y + Math.sin(ang) * en.speed;
            if (!hitsObstacle(nx, en.y, en.radius)) en.x = nx;
            if (!hitsObstacle(en.x, ny, en.radius)) en.y = ny;
        }

        en.fireCooldown--;
        if (en.fireCooldown <= 0 && dist < 850) {
            bullets.push({
                x: en.x + Math.cos(ang) * 22,
                y: en.y + Math.sin(ang) * 22,
                vx: Math.cos(ang) * cfg.bulletSpeed,
                vy: Math.sin(ang) * cfg.bulletSpeed,
                radius: 6,
                deflected: false,
                bounces: 0
            });
            en.fireCooldown = cfg.fireRate;
        }
    });

    // 6. Update Bullets (Shield Deflection + Wall & Crate Ricochet)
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

        // Obstacle / Crate Bounce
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

        if (bounced) {
            b.bounces++;
            createSparks(b.x, b.y, b.deflected ? '#00f3ff' : '#ff3366', 5);
            if (b.bounces > (b.deflected ? 4 : 2)) {
                bullets.splice(i, 1);
                continue;
            }
        }

        // Check Shield Deflection
        const distToPlayer = Math.hypot(b.x - player.x, b.y - player.y);
        if (!b.deflected && distToPlayer <= player.shieldRadius + b.radius && distToPlayer >= player.radius) {
            const bulletAngle = Math.atan2(b.y - player.y, b.x - player.x);
            let angleDiff = Math.abs(bulletAngle - player.shieldAngle);
            if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

            if (angleDiff <= player.shieldArc / 2) {
                b.deflected = true;
                const spd = Math.hypot(b.vx, b.vy) * 1.35;
                b.vx = Math.cos(player.shieldAngle) * spd;
                b.vy = Math.sin(player.shieldAngle) * spd;
                b.bounces = 0;
                createSparks(b.x, b.y, '#00f3ff', 12);
                continue;
            }
        }

        // Player Hit (20 HP System)
        if (!b.deflected && distToPlayer < player.radius + b.radius) {
            player.hp--;
            player.hitFlash = 10;
            createSparks(player.x, player.y, '#ff2255', 14);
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
                    createSparks(en.x, en.y, '#00ff88', 18);
                    enemies.splice(j, 1);
                    score += 100 + b.bounces * 50;
                    hitEnemy = true;

                    // Respawn after 3 seconds if within first 5 minutes (300s)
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
// 6th STYLE RETRO PIXEL-ART 20 HP BAR
// ==========================================
function drawPixelHealthBar(x, y, hp, maxHp) {
    const px = 4; // Pixel block size

    // 1. Pixel Heart (White Outline + Red Core + Shine)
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

    // 2. Pixel Bar Frame (White Stepped Border)
    const bx = x + 56;
    const by = y + 6;
    const bw = 240;
    const bh = 26;

    // Outer white stepped pixel frame
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + px, by, bw - px * 2, bh);
    ctx.fillRect(bx, by + px, bw, bh - px * 2);

    // Inner grey empty bar
    const ix = bx + px;
    const iy = by + px;
    const iw = bw - px * 2;
    const ih = bh - px * 2;

    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(ix, iy, iw, ih);

    // Lime-Green HP Fill (20 HP capacity)
    const ratio = Math.max(0, hp / maxHp);
    const fillW = Math.round(iw * ratio);
    if (fillW > 0) {
        ctx.fillStyle = '#8ce000'; // Classic vibrant lime green
        ctx.fillRect(ix, iy, fillW, ih);

        // Top pixel highlight
        ctx.fillStyle = '#b4ff39';
        ctx.fillRect(ix, iy, fillW, px);

        // Bottom pixel shade
        ctx.fillStyle = '#6bb000';
        ctx.fillRect(ix, iy + ih - px, fillW, px);
    }

    // HP Count Label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${hp}/${maxHp}`, bx + 4, by + bh + 18);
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

    // Background
    ctx.fillStyle = 'rgba(8, 12, 24, 0.85)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, mw, mh);

    // Obstacles
    ctx.fillStyle = 'rgba(0, 243, 255, 0.35)';
    obstacles.forEach((o) => {
        ctx.fillRect(mx + o.x * sx, my + o.y * sy, o.w * sx, o.h * sy);
    });

    // Enemies
    ctx.fillStyle = '#ff3366';
    enemies.forEach((en) => {
        ctx.beginPath();
        ctx.arc(mx + en.x * sx, my + en.y * sy, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    // Player
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.arc(mx + player.x * sx, my + player.y * sy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Camera Viewport Box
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

    // ==========================================
    // WORLD SPACE RENDERING (CAMERA APPLIED)
    // ==========================================
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    // Neon Floor Grid
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.08)';
    ctx.lineWidth = 1;
    const grid = 80;
    const startX = Math.floor(camera.x / grid) * grid;
    const startY = Math.floor(camera.y / grid) * grid;
    for (let gx = startX; gx <= camera.x + canvas.width; gx += grid) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD_HEIGHT); ctx.stroke();
    }
    for (let gy = startY; gy <= camera.y + canvas.height; gy += grid) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD_WIDTH, gy); ctx.stroke();
    }

    // Arena Outer Wall
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Cover Crates / Obstacles
    obstacles.forEach((o) => {
        ctx.fillStyle = '#12182b';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
    });

    // Particles
    particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / 35);
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Enemies
    enemies.forEach((en) => {
        ctx.fillStyle = '#ff2255';
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Bullets
    bullets.forEach((b) => {
        ctx.fillStyle = b.deflected ? '#00f3ff' : '#ffaa00';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
    });

    // Player
    ctx.fillStyle = player.hitFlash > 0 ? '#ff2255' : '#00ff88';
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    // Ricochet Shield Arc
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(
        player.x,
        player.y,
        player.shieldRadius,
        player.shieldAngle - player.shieldArc / 2,
        player.shieldAngle + player.shieldArc / 2
    );
    ctx.stroke();

    ctx.restore();

    // ==========================================
    // HUD (FIXED ON SCREEN)
    // ==========================================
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