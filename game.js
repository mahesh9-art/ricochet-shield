const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1800;
const camera = { x: 0, y: 0 };

const UI_FONT = '"Comic Sans MS", "Comic Sans", cursive';

function roundBox(x, y, w, h, r = 12) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
}

function fitText(text, x, y, maxWidth, baseSize, bold = true) {
  let size = baseSize;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${UI_FONT}`;
  while (size > 10 && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${UI_FONT}`;
  }
  ctx.fillText(text, x, y);
}

// floor + trees ek baar bake kar liye taaki fps mast rahe
const floorCanvas = document.createElement('canvas');
floorCanvas.width = WORLD_WIDTH;
floorCanvas.height = WORLD_HEIGHT;
const fctx = floorCanvas.getContext('2d');

const trees = [];

function drawTree(tx, ty, r = 24) {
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
  fctx.arc(bx + 3, by + 3, r * 0.6, 0, Math.PI * 2);
  fctx.fill();
}

function buildNeonCityFloor() {
  trees.length = 0;

  fctx.fillStyle = '#181e2c';
  fctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  fctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  fctx.lineWidth = 1;
  for (let x = 0; x <= WORLD_WIDTH; x += 60) {
    fctx.beginPath();
    fctx.moveTo(x, 0);
    fctx.lineTo(x, WORLD_HEIGHT);
    fctx.stroke();
  }
  for (let y = 0; y <= WORLD_HEIGHT; y += 60) {
    fctx.beginPath();
    fctx.moveTo(0, y);
    fctx.lineTo(WORLD_WIDTH, y);
    fctx.stroke();
  }

  const cx = WORLD_WIDTH / 2;
  const cy = WORLD_HEIGHT / 2;
  const roadW = 340;

  const grassZones = [
    { x: 326, y: 326, w: 678, h: 378 },
    { x: 1396, y: 326, w: 678, h: 378 },
    { x: 326, y: 1096, w: 678, h: 378 },
    { x: 1396, y: 1096, w: 678, h: 378 },
    { x: 0, y: 0, w: WORLD_WIDTH, h: 118 },
    { x: 0, y: 1682, w: WORLD_WIDTH, h: 118 },
    { x: 0, y: 118, w: 118, h: WORLD_HEIGHT - 236 },
    { x: 2282, y: 118, w: 118, h: WORLD_HEIGHT - 236 }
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

  fctx.strokeStyle = '#3c4861';
  fctx.lineWidth = 6;
  fctx.beginPath();
  fctx.moveTo(0, cy - roadW / 2);
  fctx.lineTo(cx - roadW / 2, cy - roadW / 2);
  fctx.moveTo(cx + roadW / 2, cy - roadW / 2);
  fctx.lineTo(WORLD_WIDTH, cy - roadW / 2);
  fctx.moveTo(0, cy + roadW / 2);
  fctx.lineTo(cx - roadW / 2, cy + roadW / 2);
  fctx.moveTo(cx + roadW / 2, cy + roadW / 2);
  fctx.lineTo(WORLD_WIDTH, cy + roadW / 2);
  fctx.moveTo(cx - roadW / 2, 0);
  fctx.lineTo(cx - roadW / 2, cy - roadW / 2);
  fctx.moveTo(cx - roadW / 2, cy + roadW / 2);
  fctx.lineTo(cx - roadW / 2, WORLD_HEIGHT);
  fctx.moveTo(cx + roadW / 2, 0);
  fctx.lineTo(cx + roadW / 2, cy - roadW / 2);
  fctx.moveTo(cx + roadW / 2, cy + roadW / 2);
  fctx.lineTo(cx + roadW / 2, WORLD_HEIGHT);
  fctx.stroke();

  fctx.strokeStyle = '#e6b800';
  fctx.lineWidth = 4;
  [-6, 6].forEach((off) => {
    fctx.beginPath();
    fctx.moveTo(0, cy + off);
    fctx.lineTo(cx - roadW / 2 - 45, cy + off);
    fctx.moveTo(cx + roadW / 2 + 45, cy + off);
    fctx.lineTo(WORLD_WIDTH, cy + off);
    fctx.stroke();

    fctx.beginPath();
    fctx.moveTo(cx + off, 0);
    fctx.lineTo(cx + off, cy - roadW / 2 - 45);
    fctx.moveTo(cx + off, cy + roadW / 2 + 45);
    fctx.lineTo(cx + off, WORLD_HEIGHT);
    fctx.stroke();
  });

  fctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  fctx.lineWidth = 3;
  fctx.setLineDash([28, 28]);
  [-roadW / 4, roadW / 4].forEach((off) => {
    fctx.beginPath();
    fctx.moveTo(0, cy + off);
    fctx.lineTo(cx - roadW / 2 - 45, cy + off);
    fctx.moveTo(cx + roadW / 2 + 45, cy + off);
    fctx.lineTo(WORLD_WIDTH, cy + off);
    fctx.stroke();

    fctx.beginPath();
    fctx.moveTo(cx + off, 0);
    fctx.lineTo(cx + off, cy - roadW / 2 - 45);
    fctx.moveTo(cx + off, cy + roadW / 2 + 45);
    fctx.lineTo(cx + off, WORLD_HEIGHT);
    fctx.stroke();
  });
  fctx.setLineDash([]);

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

  const puddles = [
    { x: cx - 420, y: cy - 80, r: 90, col: 'rgba(0, 243, 255, 0.08)' },
    { x: cx + 440, y: cy + 70, r: 100, col: 'rgba(255, 0, 128, 0.08)' },
    { x: cx - 70, y: cy - 420, r: 85, col: 'rgba(0, 243, 255, 0.07)' },
    { x: cx + 80, y: cy + 430, r: 95, col: 'rgba(255, 0, 128, 0.07)' }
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

const PORTRAIT_PATHS = {
  vigor: 'assets/sprites/vigor.png',
  sakura: 'assets/sprites/sakura.png',
  yuna: 'assets/sprites/yuna.png',
  falcon: 'assets/sprites/falcon.png',
  mahi: 'assets/sprites/mahi.png'
};

const loadedPortraits = {};

Object.entries(PORTRAIT_PATHS).forEach(([key, src]) => {
  const img = new Image();
  img.loadedOk = false;
  img.onload = () => {
    img.loadedOk = true;
  };
  img.onerror = () => {
    img.loadedOk = false;
  };
  img.src = src;
  loadedPortraits[key] = img;
});

function drawCharImg(charId, x, y, w, h, fallbackFn) {
  const img = loadedPortraits[charId];
  if (img && img.loadedOk && img.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.clip();
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
    return;
  }
  fallbackFn();
}

function drawGunIcon(gun, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = gun.color;
  roundBox(-16, -4, 24, 6, 3);
  ctx.fill();
  roundBox(-12, 2, 7, 9, 3);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  roundBox(6, -3, 10, 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawDiamondShape(cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);

  const w = size * 1.15;
  const topW = size * 0.48;
  const topY = -size * 0.85;
  const crownBaseY = -size * 0.25;
  const girdleY = -size * 0.05;
  const botY = size * 0.92;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-topW + 2, topY + 3);
  ctx.lineTo(topW + 2, topY + 3);
  ctx.lineTo(w + 2, girdleY + 3);
  ctx.lineTo(2, botY + 3);
  ctx.lineTo(-w + 2, girdleY + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.moveTo(-topW, topY);
  ctx.lineTo(topW, topY);
  ctx.lineTo(topW * 0.85, crownBaseY);
  ctx.lineTo(-topW * 0.85, crownBaseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#93e5ff';
  ctx.beginPath();
  ctx.moveTo(-topW, topY);
  ctx.lineTo(-topW * 0.85, crownBaseY);
  ctx.lineTo(-w, girdleY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5bb5f0';
  ctx.beginPath();
  ctx.moveTo(-topW * 0.85, crownBaseY);
  ctx.lineTo(topW * 0.85, crownBaseY);
  ctx.lineTo(topW * 1.15, girdleY);
  ctx.lineTo(-topW * 1.15, girdleY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.moveTo(topW, topY);
  ctx.lineTo(w, girdleY);
  ctx.lineTo(topW * 0.85, crownBaseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.moveTo(-w, girdleY);
  ctx.lineTo(-topW * 1.15, girdleY);
  ctx.lineTo(0, botY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.moveTo(-topW * 1.15, girdleY);
  ctx.lineTo(topW * 1.15, girdleY);
  ctx.lineTo(0, botY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.moveTo(topW * 1.15, girdleY);
  ctx.lineTo(w, girdleY);
  ctx.lineTo(0, botY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
  ctx.lineWidth = Math.max(0.8, size * 0.08);
  ctx.beginPath();
  ctx.moveTo(-topW, topY);
  ctx.lineTo(topW, topY);
  ctx.lineTo(w, girdleY);
  ctx.lineTo(0, botY);
  ctx.lineTo(-w, girdleY);
  ctx.closePath();
  ctx.moveTo(-w, girdleY);
  ctx.lineTo(w, girdleY);
  ctx.moveTo(-topW * 0.85, crownBaseY);
  ctx.lineTo(topW * 0.85, crownBaseY);
  ctx.moveTo(-topW * 1.15, girdleY);
  ctx.lineTo(0, botY);
  ctx.moveTo(topW * 1.15, girdleY);
  ctx.lineTo(0, botY);
  ctx.stroke();

  const spX = -topW * 0.85;
  const spY = crownBaseY;
  const spR = size * 0.28;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, size * 0.09);
  ctx.beginPath();
  ctx.moveTo(spX - spR, spY);
  ctx.lineTo(spX + spR, spY);
  ctx.moveTo(spX, spY - spR);
  ctx.lineTo(spX, spY + spR);
  ctx.stroke();

  ctx.restore();
}

// Language dictionaries: HINDI-ENGLISH vs ENGLISH
const LANG_TEXT = {
  HINDI_ENGLISH: {
    settingsBtn: '⚙ SETTINGS',
    settingsTitle: 'SETTINGS',
    closeBtn: 'CLOSE',
    controlModeLabel: 'CONTROL MODE',
    lockMode: 'MOUSE LOCKED IN GAME',
    freeMode: 'FREE CURSOR AIM',
    languageLabel: 'LANGUAGE',
    langHindiEng: 'HINDI-ENGLISH',
    langEng: 'ENGLISH',
    displayLabel: 'DISPLAY',
    enterFs: 'ENTER FULLSCREEN [F]',
    exitFs: 'EXIT FULLSCREEN [F]',
    aboutTitle: 'ABOUT THE GAME',
    playBtn: 'PLAY ▶',
    resetSave: 'RESET SAVE',
    step1: 'STEP 1 OF 3',
    selectHero: 'SELECT YOUR HERO',
    step2: 'STEP 2 OF 3',
    selectDiffLvl: 'SELECT DIFFICULTY & LEVEL',
    step3: 'STEP 3 OF 3',
    nextDiff: 'NEXT: DIFFICULTY ▶',
    backBtn: '◀ BACK',
    startGame: 'START GAME ▶',
    equipped: 'EQUIPPED',
    select: 'SELECT',
    equipGun: 'EQUIP GUN',
    locked: 'LOCKED',
    noGun: 'NO GUN (SHIELD ONLY)',
    unbeatableMsg: 'MONSTER IS UNBEATABLE IN THIS MODE!',
    impossibleTitle: (diff) => `LEVEL 12 (${diff}) — MONSTER STORYBOARD`,
    impossibleLine1: 'IT IS IMPOSSIBLE TO BEAT THE MONSTER IN EASY AND NORMAL!',
    impossibleLine2: 'Is monster ko harane ke liye HARD mode mein jao jahan iski HP 40 hogi!',
    impossibleLine3: 'Menu mein jakar HARD difficulty select karo aur Level 12 monster ko harao.',
    goHardBtn: 'GO TO MENU (HARD MODE) ▶',
    storyDoneTitle: (lvl, diff) => `STORYBOARD — LEVEL ${lvl} COMPLETED (${diff})`,
    mahiBanner: 'FEMALE HELPER: MAHI (LVL 8 & 9 SQUAD)',
    playNextBtn: (lvl) => `PLAY NEXT LEVEL (LVL ${lvl}) ▶`,
    victoryTitle: 'YOU BEAT THE GAME! — HARD LEVEL 12 CLEARED',
    victoryMenuBtn: 'BACK TO MENU ▶',
    levelStories: {
      1: 'Level 1: Rogue zombies aur gunmen ne neon docks par hamla kiya hai taaki power grid kabza kar sakein—unhe rokna padega!',
      2: 'Level 2: Dushmanon ki pehli tukdi main road cross karke city center ki taraf badh rahi hai; civilian zone bachana hai.',
      3: 'Level 3: Containers ke peeche chhup kar terrorists aur infected runners street lights tod rahe hain taaki andhera fail sake.',
      4: 'Level 4: East aur west lanes mein dushmanon ne supply vans gher li hain—unko eliminate karke city ki supply bachao.',
      5: 'Level 5: Toxic outlaws aur terrorists ne downtown crossroads par naaka laga liya hai; shield deflect se unhe peeche dhakelo.',
      6: 'Level 6: Raat badhne ke saath dushmanon ka jhund park aur trees ke paas ikattha ho raha hai—har threat ko saaf karo!',
      7: 'Level 7: Dushmanon ka main vanguard city core ke kaafi kareeb aa chuka hai; aakhiri defense line strong rakhni hogi.',
      8: 'Level 8: Female helper Mahi apni rifle ke saath hamari madad ke liye aayi hai! Mahi 8 aur 9 level mein saath degi!',
      9: 'Level 9: Mahi ke saath milkar dushmanon ki heavy wave ko todna hai—iske baad aage ki ladai akele sambhalni hogi!',
      10: 'Level 10: Mahi apni doosri sector duty par nikal gayi hai; ab city ke har corner se aate dushmanon ko akele rokna hai!',
      11: 'Level 11: Final street push shuru! Dushmanon ki aakhiri fauj city ko tabah karne aayi hai—unhe harakar Level 12 tak pahuncho!'
    },
    victoryLines: [
      'Titan Monster gir chuka hai aur Neon City aakhirkar surakshit ho gayi...',
      'Zombies aur terrorists ki fauj peeche hat chuki hai.',
      'Vigor, Sakura, Yuna, Blazing Falcon aur Mahi ne milkar shehar ko bachaya.',
      'Har deflected bullet aur har ek shot ne city ki roshni wapas laayi.',
      'Ab street lamps phir se chamak rahe hain aur log bina dar ke chal sakte hain.',
      'Tumne HARD mode ke aakhiri monster ko hara kar asli champion ban ke dikhaya.',
      'THE END — RICOCHET SHIELD STORY COMPLETE!'
    ]
  },
  ENGLISH: {
    settingsBtn: '⚙ SETTINGS',
    settingsTitle: 'SETTINGS',
    closeBtn: 'CLOSE',
    controlModeLabel: 'CONTROL MODE',
    lockMode: 'MOUSE LOCKED IN GAME',
    freeMode: 'FREE CURSOR AIM',
    languageLabel: 'LANGUAGE',
    langHindiEng: 'HINDI-ENGLISH',
    langEng: 'ENGLISH',
    displayLabel: 'DISPLAY',
    enterFs: 'ENTER FULLSCREEN [F]',
    exitFs: 'EXIT FULLSCREEN [F]',
    aboutTitle: 'ABOUT THE GAME',
    playBtn: 'PLAY ▶',
    resetSave: 'RESET SAVE',
    step1: 'STEP 1 OF 3',
    selectHero: 'SELECT YOUR HERO',
    step2: 'STEP 2 OF 3',
    selectDiffLvl: 'SELECT DIFFICULTY & LEVEL',
    step3: 'STEP 3 OF 3',
    nextDiff: 'NEXT: DIFFICULTY ▶',
    backBtn: '◀ BACK',
    startGame: 'START GAME ▶',
    equipped: 'EQUIPPED',
    select: 'SELECT',
    equipGun: 'EQUIP GUN',
    locked: 'LOCKED',
    noGun: 'NO GUN (SHIELD ONLY)',
    unbeatableMsg: 'THE MONSTER IS UNBEATABLE IN THIS MODE!',
    impossibleTitle: (diff) => `LEVEL 12 (${diff}) — MONSTER STORYBOARD`,
    impossibleLine1: 'IT IS IMPOSSIBLE TO BEAT THE MONSTER IN EASY AND NORMAL!',
    impossibleLine2: 'Switch to HARD mode to face the monster with 40 HP and beat the game!',
    impossibleLine3: 'Go to the menu, select HARD difficulty, and defeat the Level 12 monster.',
    goHardBtn: 'GO TO MENU (HARD MODE) ▶',
    storyDoneTitle: (lvl, diff) => `STORYBOARD — LEVEL ${lvl} COMPLETED (${diff})`,
    mahiBanner: 'FEMALE HELPER: MAHI (LVL 8 & 9 SQUAD)',
    playNextBtn: (lvl) => `PLAY NEXT LEVEL (LVL ${lvl}) ▶`,
    victoryTitle: 'YOU BEAT THE GAME! — HARD LEVEL 12 CLEARED',
    victoryMenuBtn: 'BACK TO MENU ▶',
    levelStories: {
      1: 'Level 1: Rogue zombies and gunmen raided the neon docks to seize the power grid—push them back!',
      2: 'Level 2: The first enemy squad is crossing the main road toward the city center—protect the streets.',
      3: 'Level 3: Hiding behind containers, terrorists and runners are smashing street lights to plunge the city into dark.',
      4: 'Level 4: Hostiles surrounded supply vans on the east and west lanes—clear them out to save city supplies.',
      5: 'Level 5: Toxic outlaws and terrorists set up a blockade at the downtown crossroads—deflect their shots back!',
      6: 'Level 6: As night deepens, hostile hordes gather near the park and trees—eliminate every threat!',
      7: 'Level 7: The enemy vanguard is closing in on the city core—hold the defense line strong.',
      8: 'Level 8: Female helper Mahi joins with her rifle to assist you! Mahi fights alongside you in Levels 8 and 9.',
      9: 'Level 9: Team up with Mahi to break through the heavy wave—after this, the next fight is yours alone!',
      10: 'Level 10: Mahi deploys to another sector; hold off enemies across every street corner on your own!',
      11: 'Level 11: Final street push begins! The last enemy wave is marching to ruin the city—reach Level 12!'
    },
    victoryLines: [
      'The Titan Monster falls and Neon City is finally safe once more...',
      'The zombie and terrorist forces have been driven back.',
      'Vigor, Sakura, Yuna, Blazing Falcon, and Mahi stood together to save the city.',
      'Every deflected bullet and every shot brought light back to the streets.',
      'Street lamps glow again and citizens can walk without fear.',
      'You defeated the final HARD mode monster and became the true champion.',
      'THE END — RICOCHET SHIELD STORY COMPLETE!'
    ]
  }
};

const CHARACTERS = [
  {
    id: 'vigor',
    name: 'VIGOR',
    tag: 'SHIELD VANGUARD',
    currency: 'COIN',
    cost: 0,
    speed: 5.2,
    shieldArc: Math.PI * 0.65,
    deflectBoost: 1.35,
    accent: '#00f3ff',
    suit: '#142642',
    perk: 'Balanced shield & smooth street mobility.'
  },
  {
    id: 'sakura',
    name: 'SAKURA',
    tag: 'SWIFT STRIKER',
    currency: 'COIN',
    cost: 300,
    speed: 6.1,
    shieldArc: Math.PI * 0.68,
    deflectBoost: 1.4,
    accent: '#ff5ea8',
    suit: '#3b1832',
    perk: 'Faster movement speed for quick flanks.'
  },
  {
    id: 'yuna',
    name: 'YUNA',
    tag: 'AEGIS BASTION',
    currency: 'DIAMOND',
    cost: 4,
    speed: 5.4,
    shieldArc: Math.PI * 0.85,
    deflectBoost: 1.45,
    accent: '#38f2af',
    suit: '#13362e',
    perk: 'Wider shield arc to block heavy fire.'
  },
  {
    id: 'falcon',
    name: 'BLAZING FALCON',
    tag: 'INTERCEPTOR',
    currency: 'DIAMOND',
    cost: 7,
    speed: 6.5,
    shieldArc: Math.PI * 0.72,
    deflectBoost: 1.65,
    accent: '#ff9900',
    suit: '#3d2208',
    perk: 'Top speed + strong bullet ricochet boost.'
  }
];

const GUNS = [
  { id: 'pulse_pistol', slot: 1, name: 'PULSE PISTOL', tag: 'STARTER BLASTER', currency: 'COIN', cost: 100, pellets: 1, spread: 0, speedMult: 1.15, fireDelay: 18, bulletSpeed: 10.5, maxBounces: 3, scoreBonus: 0, slowEnemies: false, color: '#00f3ff', desc: 'Reliable starter shot & clean bounce.' },
  { id: 'twin_striker', slot: 2, name: 'TWIN STRIKER', tag: 'DUAL SPLIT', currency: 'COIN', cost: 200, pellets: 2, spread: 0.14, speedMult: 1.2, fireDelay: 20, bulletSpeed: 11.0, maxBounces: 3, scoreBonus: 25, slowEnemies: false, color: '#38bdf8', desc: 'Fires 2 angled bolts per shot.' },
  { id: 'rail_ricochet', slot: 3, name: 'RAIL RICOCHET', tag: 'HIGH BOUNCE', currency: 'COIN', cost: 350, pellets: 1, spread: 0, speedMult: 1.55, fireDelay: 22, bulletSpeed: 14.5, maxBounces: 5, scoreBonus: 50, slowEnemies: false, color: '#22d3ee', desc: 'Fast bolt with up to 5 bounces.' },
  { id: 'scatter_cannon', slot: 4, name: 'SCATTER CANNON', tag: '3-WAY BURST', currency: 'COIN', cost: 500, pellets: 3, spread: 0.18, speedMult: 1.15, fireDelay: 25, bulletSpeed: 10.5, maxBounces: 3, scoreBonus: 60, slowEnemies: false, color: '#fb923c', desc: '3-pellet spread for close crowds.' },
  { id: 'plasma_ripper', slot: 5, name: 'PLASMA RIPPER', tag: 'RAPID PLASMA', currency: 'DIAMOND', cost: 3, pellets: 2, spread: 0.09, speedMult: 1.45, fireDelay: 16, bulletSpeed: 13.0, maxBounces: 4, scoreBonus: 85, slowEnemies: false, color: '#e879f9', desc: 'Quick plasma stream with 4 bounces.' },
  { id: 'cryo_volt', slot: 6, name: 'CRYO VOLT', tag: 'SLOW FIELD', currency: 'DIAMOND', cost: 5, pellets: 2, spread: 0.12, speedMult: 1.35, fireDelay: 18, bulletSpeed: 12.0, maxBounces: 4, scoreBonus: 95, slowEnemies: true, color: '#67e8f9', desc: 'Slows down hit enemies briefly.' },
  { id: 'solar_lance', slot: 7, name: 'SOLAR LANCE', tag: 'HYPER TRIO', currency: 'DIAMOND', cost: 8, pellets: 3, spread: 0.1, speedMult: 1.65, fireDelay: 19, bulletSpeed: 15.0, maxBounces: 5, scoreBonus: 120, slowEnemies: false, color: '#facc15', desc: '3-way high speed lance shots.' },
  { id: 'omega_sovereign', slot: 8, name: 'OMEGA SOVEREIGN', tag: '4X CRYO-ORBS', currency: 'DIAMOND', cost: 12, pellets: 4, spread: 0.15, speedMult: 1.6, fireDelay: 15, bulletSpeed: 14.5, maxBounces: 6, scoreBonus: 160, slowEnemies: true, color: '#f43f5e', desc: '4-shot heavy ricochet + slow.' }
];

const DIFFICULTIES = {
  EASY: {
    label: 'EASY',
    desc: '12 Levels • Lvl 12 Unbeatable Boss + Squad • 1x Coins',
    color: '#00ff88',
    baseEnemies: 3,
    enemySpeed: 1.45,
    fireRate: 135,
    bulletSpeed: 5.2,
    coinMult: 1,
    levelTask: (lvl) =>
      lvl === 12
        ? { killsNeeded: 999, deflectsNeeded: 0, isBossLevel: true, bossUnbeatable: true, bossHp: 999999, escortEnemies: 7 }
        : { killsNeeded: 3 + lvl * 2, deflectsNeeded: 2 + Math.floor(lvl * 1.5), isBossLevel: false, bossUnbeatable: false, bossHp: 0, escortEnemies: 0 }
  },
  MEDIUM: {
    label: 'MEDIUM',
    desc: '12 Levels • Lvl 12 Unbeatable Boss + Squad • 1.5x Coins',
    color: '#ffaa00',
    baseEnemies: 5,
    enemySpeed: 2.05,
    fireRate: 95,
    bulletSpeed: 6.8,
    coinMult: 1.5,
    levelTask: (lvl) =>
      lvl === 12
        ? { killsNeeded: 999, deflectsNeeded: 0, isBossLevel: true, bossUnbeatable: true, bossHp: 999999, escortEnemies: 8 }
        : { killsNeeded: 5 + lvl * 2, deflectsNeeded: 4 + lvl * 2, isBossLevel: false, bossUnbeatable: false, bossHp: 0, escortEnemies: 0 }
  },
  HARD: {
    label: 'HARD',
    desc: '12 Levels • Lvl 12 Boss (40 HP) + Squad • 2x Coins',
    color: '#ff2255',
    baseEnemies: 7,
    enemySpeed: 2.65,
    fireRate: 65,
    bulletSpeed: 8.4,
    coinMult: 2,
    levelTask: (lvl) =>
      lvl === 12
        ? { killsNeeded: 1, deflectsNeeded: 0, isBossLevel: true, bossUnbeatable: false, bossHp: 40, escortEnemies: 9 }
        : { killsNeeded: 7 + lvl * 3, deflectsNeeded: 6 + lvl * 2, isBossLevel: false, bossUnbeatable: false, bossHp: 0, escortEnemies: 0 }
  }
};

const SAVE_KEY = 'ricochet_shield_save_v8';

function createDefaultGunsByDiff() {
  return {
    EASY: { unlocked: [], selected: '' },
    MEDIUM: { unlocked: [], selected: '' },
    HARD: { unlocked: [], selected: '' }
  };
}

function createDefaultLevelsByDiff() {
  return {
    EASY: 1,
    MEDIUM: 1,
    HARD: 1
  };
}

function loadSaveData() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return {
        coins: 400,
        diamonds: 2,
        language: 'HINDI_ENGLISH',
        unlockedChars: ['vigor'],
        selectedCharId: 'vigor',
        gunsByDiff: createDefaultGunsByDiff(),
        unlockedLevelByDiff: createDefaultLevelsByDiff(),
        selectedLevelByDiff: createDefaultLevelsByDiff()
      };
    }
    const p = JSON.parse(raw);
    const defGuns = createDefaultGunsByDiff();
    const defLvls = createDefaultLevelsByDiff();
    ['EASY', 'MEDIUM', 'HARD'].forEach((d) => {
      if (p.gunsByDiff && p.gunsByDiff[d]) {
        defGuns[d].unlocked = Array.isArray(p.gunsByDiff[d].unlocked) ? p.gunsByDiff[d].unlocked : [];
        defGuns[d].selected = typeof p.gunsByDiff[d].selected === 'string' ? p.gunsByDiff[d].selected : '';
      }
      if (p.unlockedLevelByDiff && typeof p.unlockedLevelByDiff[d] === 'number') {
        defLvls[d] = Math.max(1, Math.min(12, p.unlockedLevelByDiff[d]));
      }
    });
    const selLvls = { ...defLvls };
    ['EASY', 'MEDIUM', 'HARD'].forEach((d) => {
      if (p.selectedLevelByDiff && typeof p.selectedLevelByDiff[d] === 'number') {
        selLvls[d] = Math.max(1, Math.min(defLvls[d], p.selectedLevelByDiff[d]));
      }
    });
    const lang = p.language === 'ENGLISH' ? 'ENGLISH' : 'HINDI_ENGLISH';
    return {
      coins: typeof p.coins === 'number' ? p.coins : 400,
      diamonds: typeof p.diamonds === 'number' ? p.diamonds : 2,
      language: lang,
      unlockedChars: Array.isArray(p.unlockedChars) && p.unlockedChars.length ? p.unlockedChars : ['vigor'],
      selectedCharId: p.selectedCharId || 'vigor',
      gunsByDiff: defGuns,
      unlockedLevelByDiff: defLvls,
      selectedLevelByDiff: selLvls
    };
  } catch {
    return {
      coins: 400,
      diamonds: 2,
      language: 'HINDI_ENGLISH',
      unlockedChars: ['vigor'],
      selectedCharId: 'vigor',
      gunsByDiff: createDefaultGunsByDiff(),
      unlockedLevelByDiff: createDefaultLevelsByDiff(),
      selectedLevelByDiff: createDefaultLevelsByDiff()
    };
  }
}

let currentDifficulty = 'MEDIUM';

let {
  coins: walletCoins,
  diamonds: walletDiamonds,
  language: gameLanguage,
  unlockedChars: unlockedCharIds,
  selectedCharId,
  gunsByDiff,
  unlockedLevelByDiff,
  selectedLevelByDiff
} = loadSaveData();

function L() {
  return LANG_TEXT[gameLanguage] || LANG_TEXT.HINDI_ENGLISH;
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: walletCoins,
      diamonds: walletDiamonds,
      language: gameLanguage,
      unlockedChars: unlockedCharIds,
      selectedCharId,
      gunsByDiff,
      unlockedLevelByDiff,
      selectedLevelByDiff
    }));
  } catch {}
}

function getDiffGunState(diff = currentDifficulty) {
  if (!gunsByDiff[diff]) gunsByDiff[diff] = { unlocked: [], selected: '' };
  return gunsByDiff[diff];
}

function getCurrentLevel(diff = currentDifficulty) {
  const maxUnl = unlockedLevelByDiff[diff] || 1;
  const sel = selectedLevelByDiff[diff] || 1;
  return Math.max(1, Math.min(maxUnl, sel, 12));
}

function getCurrentLevelTask(diff = currentDifficulty, lvl = getCurrentLevel(diff)) {
  return DIFFICULTIES[diff].levelTask(lvl);
}

function resetSaveData() {
  walletCoins = 400;
  walletDiamonds = 2;
  unlockedCharIds = ['vigor'];
  selectedCharId = 'vigor';
  gunsByDiff = createDefaultGunsByDiff();
  unlockedLevelByDiff = createDefaultLevelsByDiff();
  selectedLevelByDiff = createDefaultLevelsByDiff();
  saveProgress();
  applySelectedCharacterStats();
  showStatus(gameLanguage === 'ENGLISH' ? 'Save reset! Only VIGOR unlocked.' : 'Save reset! Sirf VIGOR unlocked hai.');
}

function getSelectedCharacter() {
  return CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
}

function getSelectedGun(diff = currentDifficulty) {
  const gState = getDiffGunState(diff);
  if (!gState.selected || !gState.unlocked.includes(gState.selected)) return null;
  return GUNS.find((g) => g.id === gState.selected) || null;
}

let gameState = 'MENU';
let storyboardMode = 'LEVEL_CLEAR';
let pendingNextLevel = 2;
let victoryScrollY = 0;

let menuStep = 'TITLE'; // 'TITLE' -> 'CHAR_SELECT' -> 'DIFFICULTY' -> 'GUN_SHOP'
let settingsOpen = false;
let gamePaused = false;
let controlMode = 'POINTER_LOCK'; // 'POINTER_LOCK' | 'FREE_CURSOR'
let score = 0;
let levelKills = 0;
let levelDeflects = 0;
let gameStartTime = 0;
let statusBanner = '';
let statusBannerTimer = 0;
let gunFireCooldown = 0;
let mahiFireCooldown = 0;

function isPointerLockedNow() {
  return document.pointerLockElement === canvas;
}

function requestGamePointerLock() {
  if (controlMode !== 'POINTER_LOCK' || gameState !== 'PLAYING' || settingsOpen || gamePaused) return;
  if (canvas && canvas.requestPointerLock && !isPointerLockedNow()) {
    try {
      canvas.requestPointerLock();
    } catch {}
  }
}

function releaseGamePointerLock() {
  if (document.exitPointerLock && isPointerLockedNow()) {
    try {
      document.exitPointerLock();
    } catch {}
  }
}

function setPausedState(paused) {
  if (gameState !== 'PLAYING') return;
  gamePaused = paused;
  mouse.isDown = false;
  if (gamePaused) {
    releaseGamePointerLock();
  } else if (controlMode === 'POINTER_LOCK') {
    requestGamePointerLock();
  }
}

const skills = {
  surgeActiveTimer: 0,
  surgeCooldown: 0,
  surgeMaxCooldown: 480,
  pulseCooldown: 0,
  pulseMaxCooldown: 360,
  pulseVisualRadius: 0,
  pulseVisualAlpha: 0
};

function showStatus(msg) {
  statusBanner = msg;
  statusBannerTimer = 165;
}

const obstacles = [
  { x: 420, y: 350, w: 160, h: 90, color: '#c0392b', dark: '#802018', light: '#e74c3c' },
  { x: 1820, y: 350, w: 160, h: 90, color: '#2471a3', dark: '#154360', light: '#3498db' },
  { x: 420, y: 1360, w: 160, h: 90, color: '#d4ac0d', dark: '#9a7d0a', light: '#f1c40f' },
  { x: 1820, y: 1360, w: 160, h: 90, color: '#1e8449', dark: '#145a32', light: '#2ecc71' },
  { x: 1080, y: 500, w: 240, h: 76, color: '#d35400', dark: '#873600', light: '#e67e22' },
  { x: 1080, y: 1230, w: 240, h: 76, color: '#138d75', dark: '#0b5345', light: '#1abc9c' },
  { x: 750, y: 810, w: 86, h: 180, color: '#7d3c98', dark: '#4a235a', light: '#9b59b6' },
  { x: 1560, y: 810, w: 86, h: 180, color: '#a04000', dark: '#6e2c00', light: '#ca6f1e' }
];

function drawContainer(o) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  roundBox(o.x + 8, o.y + 8, o.w, o.h, 8);
  ctx.fill();

  ctx.fillStyle = o.color;
  roundBox(o.x, o.y, o.w, o.h, 8);
  ctx.fill();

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
  roundBox(o.x + 2, o.y + 2, o.w - 4, o.h - 4, 8);
  ctx.stroke();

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
  deflectBoost: 1.35,
  hitFlash: 0,
  walkCycle: 0,
  isMoving: false
};

const mahiAlly = {
  active: false,
  x: WORLD_WIDTH / 2 - 60,
  y: WORLD_HEIGHT / 2 + 40,
  radius: 19,
  speed: 4.8,
  angle: 0,
  walkCycle: 0,
  isMoving: false
};

function applySelectedCharacterStats() {
  const ch = getSelectedCharacter();
  player.speed = ch.speed;
  player.shieldArc = ch.shieldArc;
  player.deflectBoost = ch.deflectBoost;
}
applySelectedCharacterStats();

let enemies = [];
let bullets = [];
let diamondDrops = [];
let respawnQueue = [];
let particles = [];
const MAX_PARTICLES = 80;
const MAX_BULLETS = 150;
const MAX_DIAMONDS = 40;

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, isDown: false };

let uiButtons = [];

function registerButton(id, x, y, w, h, onClick) {
  uiButtons.push({ id, x, y, w, h, onClick });
}

function fireEquippedGun() {
  if (gameState !== 'PLAYING' || gamePaused || gunFireCooldown > 0) return;

  const gun = getSelectedGun(currentDifficulty);
  if (!gun) return;

  const aimAngle = player.shieldAngle;
  const muzzleX = player.x + Math.cos(aimAngle) * 28;
  const muzzleY = player.y + Math.sin(aimAngle) * 28;

  for (let pIdx = 0; pIdx < gun.pellets; pIdx++) {
    if (bullets.length >= MAX_BULLETS) bullets.shift();
    const offsetAngle = gun.pellets === 1 ? 0 : (pIdx - (gun.pellets - 1) / 2) * gun.spread;
    const shotAngle = aimAngle + offsetAngle;
    bullets.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(shotAngle) * gun.bulletSpeed,
      vy: Math.sin(shotAngle) * gun.bulletSpeed,
      radius: gun.id === 'omega_sovereign' ? 7 : 5.5,
      deflected: true,
      fromPlayerGun: true,
      fromMahi: false,
      fromBoss: false,
      toxic: false,
      bounces: 0,
      maxBounces: gun.maxBounces,
      slowOnHit: gun.slowEnemies,
      color: gun.color
    });
  }

  createSparks(muzzleX, muzzleY, gun.color, 5);
  gunFireCooldown = gun.fireDelay;
}

function spawnDiamondDrop(x, y) {
  if (diamondDrops.length >= MAX_DIAMONDS) diamondDrops.shift();
  diamondDrops.push({
    x,
    y,
    radius: 13,
    amount: 1,
    bob: Math.random() * Math.PI * 2
  });
}

function openLevelCompleteStoryboard(completedLvl) {
  const bonusCoins = 60 + completedLvl * 20;
  walletCoins += bonusCoins;
  if (completedLvl % 3 === 0) {
    walletDiamonds += 1;
  }

  const nextLvl = Math.min(12, completedLvl + 1);
  if ((unlockedLevelByDiff[currentDifficulty] || 1) < nextLvl) {
    unlockedLevelByDiff[currentDifficulty] = nextLvl;
  }
  pendingNextLevel = nextLvl;
  levelKills = 0;
  levelDeflects = 0;
  saveProgress();

  mouse.isDown = false;
  releaseGamePointerLock();
  storyboardMode = 'LEVEL_CLEAR';
  gameState = 'STORYBOARD';
}

function playNextLevelFromStoryboard() {
  selectedLevelByDiff[currentDifficulty] = pendingNextLevel;
  saveProgress();
  startGame(currentDifficulty);
}

function checkLevelTaskCompletion() {
  const lvl = getCurrentLevel(currentDifficulty);
  const task = getCurrentLevelTask(currentDifficulty, lvl);
  if (task.isBossLevel) return;

  if (levelKills >= task.killsNeeded && levelDeflects >= task.deflectsNeeded) {
    openLevelCompleteStoryboard(lvl);
  }
}

function handleCharacterSelectOrBuy(ch) {
  if (unlockedCharIds.includes(ch.id)) {
    selectedCharId = ch.id;
    applySelectedCharacterStats();
    saveProgress();
    showStatus(`${ch.name} ${gameLanguage === 'ENGLISH' ? 'equipped!' : 'select ho gaya!'}`);
    return;
  }

  if (ch.currency === 'DIAMOND') {
    if (walletDiamonds >= ch.cost) {
      walletDiamonds -= ch.cost;
      unlockedCharIds.push(ch.id);
      selectedCharId = ch.id;
      applySelectedCharacterStats();
      saveProgress();
      showStatus(`${ch.name} unlocked (${ch.cost} Diamonds)!`);
    } else {
      showStatus(
        gameLanguage === 'ENGLISH'
          ? `Need ${ch.cost - walletDiamonds} more Diamonds for ${ch.name}`
          : `${ch.name} ke liye ${ch.cost - walletDiamonds} aur Diamonds chahiye`
      );
    }
    return;
  }

  if (walletCoins >= ch.cost) {
    walletCoins -= ch.cost;
    unlockedCharIds.push(ch.id);
    selectedCharId = ch.id;
    applySelectedCharacterStats();
    saveProgress();
    showStatus(`${ch.name} bought & equipped!`);
  } else {
    showStatus(
      gameLanguage === 'ENGLISH'
        ? `Need ${ch.cost - walletCoins} more coins for ${ch.name}`
        : `${ch.name} ke liye ${ch.cost - walletCoins} aur coins chahiye`
    );
  }
}

function handleGunSelectOrBuy(gun) {
  const gState = getDiffGunState(currentDifficulty);
  if (gState.unlocked.includes(gun.id)) {
    gState.selected = gun.id;
    saveProgress();
    showStatus(`[${currentDifficulty}] ${gun.name} equipped!`);
    return;
  }

  if (gun.currency === 'DIAMOND') {
    if (walletDiamonds >= gun.cost) {
      walletDiamonds -= gun.cost;
      gState.unlocked.push(gun.id);
      gState.selected = gun.id;
      saveProgress();
      showStatus(`[${currentDifficulty}] ${gun.name} unlocked (${gun.cost} Diamonds)!`);
    } else {
      showStatus(
        gameLanguage === 'ENGLISH'
          ? `Need ${gun.cost - walletDiamonds} more Diamonds for ${gun.name}`
          : `${gun.name} ke liye ${gun.cost - walletDiamonds} aur Diamonds chahiye`
      );
    }
    return;
  }

  if (walletCoins >= gun.cost) {
    walletCoins -= gun.cost;
    gState.unlocked.push(gun.id);
    gState.selected = gun.id;
    saveProgress();
    showStatus(`[${currentDifficulty}] ${gun.name} bought (${gun.cost} Coins)!`);
  } else {
    showStatus(
      gameLanguage === 'ENGLISH'
        ? `Need ${gun.cost - walletCoins} more coins for ${gun.name}`
        : `${gun.name} ke liye ${gun.cost - walletCoins} aur coins chahiye`
    );
  }
}

function triggerAegisSurge() {
  if (skills.surgeCooldown > 0) return;
  skills.surgeActiveTimer = 240;
  skills.surgeCooldown = skills.surgeMaxCooldown;
  createSparks(player.x, player.y, '#00f3ff', 18);
  showStatus('AEGIS SURGE ACTIVE!');
}

function triggerShockwavePulse() {
  if (skills.pulseCooldown > 0) return;
  skills.pulseCooldown = skills.pulseMaxCooldown;
  skills.pulseVisualRadius = 24;
  skills.pulseVisualAlpha = 0.9;

  const pulseRange = 230;
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (!b.deflected && Math.hypot(b.x - player.x, b.y - player.y) <= pulseRange) {
      createSparks(b.x, b.y, '#38bdf8', 5);
      bullets.splice(i, 1);
    }
  }

  enemies.forEach((en) => {
    const dx = en.x - player.x;
    const dy = en.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 0 && d <= pulseRange) {
      if (!en.unbeatable) {
        const kx = player.x + (dx / d) * Math.min(pulseRange, d + 42);
        const ky = player.y + (dy / d) * Math.min(pulseRange, d + 42);
        if (!hitsSolid(kx, en.y, en.radius)) en.x = kx;
        if (!hitsSolid(en.x, ky, en.radius)) en.y = ky;
      }
      en.slowTimer = 150;
      createSparks(en.x, en.y, '#38bdf8', 8);
    }
  });
}

window.addEventListener('blur', () => {
  mouse.isDown = false;
  for (const key in keys) {
    keys[key] = false;
  }
});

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

  if (gameState === 'MENU' && settingsOpen) {
    if (k === 'escape') settingsOpen = false;
    return;
  }

  if (gameState === 'STORYBOARD' && storyboardMode === 'LEVEL_CLEAR') {
    if (k === 'enter' || k === ' ') {
      playNextLevelFromStoryboard();
    }
    return;
  }

  if (gameState === 'MENU') {
    if (menuStep === 'TITLE' && (k === 'enter' || k === ' ')) {
      menuStep = 'CHAR_SELECT';
    } else if (menuStep === 'DIFFICULTY') {
      if (k === '1') currentDifficulty = 'EASY';
      if (k === '2') currentDifficulty = 'MEDIUM';
      if (k === '3') currentDifficulty = 'HARD';
      if (k === 'enter') menuStep = 'GUN_SHOP';
    }
  } else if (gameState === 'PLAYING') {
    if (k === 'p') {
      setPausedState(!gamePaused);
      return;
    }
    if (gamePaused) {
      if (k === 'escape') setPausedState(false);
      return;
    }
    if (k === 'q') triggerAegisSurge();
    if (k === 'e') triggerShockwavePulse();
    const num = parseInt(k, 10);
    if (num >= 1 && num <= 8) {
      const gun = GUNS[num - 1];
      const gState = getDiffGunState(currentDifficulty);
      if (gun && gState.unlocked.includes(gun.id)) {
        gState.selected = gun.id;
        saveProgress();
        showStatus(`[${currentDifficulty}] ${gun.name}`);
      }
    }
  } else if (gameState === 'GAMEOVER') {
    if (k === 'r') startGame(currentDifficulty);
    if (k === 'm') {
      menuStep = 'TITLE';
      gameState = 'MENU';
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  if (controlMode === 'POINTER_LOCK' && isPointerLockedNow() && gameState === 'PLAYING' && !gamePaused) {
    const sens = 1.35;
    mouse.x = Math.max(0, Math.min(canvas.width, mouse.x + e.movementX * sens));
    mouse.y = Math.max(0, Math.min(canvas.height, mouse.y + e.movementY * sens));
  } else {
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  if (!(controlMode === 'POINTER_LOCK' && isPointerLockedNow() && gameState === 'PLAYING')) {
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }
  mouse.isDown = true;

  if (gameState === 'PLAYING' && !gamePaused) {
    if (controlMode === 'POINTER_LOCK' && !isPointerLockedNow()) {
      requestGamePointerLock();
    }
    const worldMouseX = mouse.x + camera.x;
    const worldMouseY = mouse.y + camera.y;
    if (Math.hypot(worldMouseX - player.x, worldMouseY - player.y) > 12) {
      player.shieldAngle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
    }
    fireEquippedGun();
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    mouse.isDown = false;
  }
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;

  for (let i = uiButtons.length - 1; i >= 0; i--) {
    const btn = uiButtons[i];
    if (cx >= btn.x && cx <= btn.x + btn.w && cy >= btn.y && cy <= btn.y + btn.h) {
      mouse.isDown = false;
      btn.onClick();
      return;
    }
  }
});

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

function hitsTree(x, y, r) {
  for (const t of trees) {
    const dx = x - t.x;
    const dy = y - t.y;
    const minDist = r + t.r;
    if (dx * dx + dy * dy < minDist * minDist) return t;
  }
  return null;
}

function hitsSolid(x, y, r) {
  return hitsObstacle(x, y, r) || hitsTree(x, y, r);
}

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
      if (dx * dx + dy * dy < rr * rr) return tr;
    }
  }
  return null;
}

function getLevelEnemyCount(diff = currentDifficulty) {
  const cfg = DIFFICULTIES[diff];
  const lvl = getCurrentLevel(diff);
  if (lvl === 12) {
    return (cfg.escortEnemies || 7) + 1;
  }
  return Math.min(12, cfg.baseEnemies + Math.floor((lvl - 1) * 0.5));
}

function spawnEnemy() {
  const cfg = DIFFICULTIES[currentDifficulty];
  const lvl = getCurrentLevel(currentDifficulty);
  const lvlSpeedBoost = 1 + (lvl - 1) * 0.04;

  let ex, ey, tries = 0;
  do {
    ex = 140 + Math.random() * (WORLD_WIDTH - 280);
    ey = 140 + Math.random() * (WORLD_HEIGHT - 280);
    tries++;
  } while (tries < 50 && (Math.hypot(ex - player.x, ey - player.y) < 380 || hitsSolid(ex, ey, 34)));

  const type = Math.random() < 0.45 ? 'ZOMBIE' : 'TERRORIST';
  enemies.push({
    x: ex,
    y: ey,
    type,
    isBoss: false,
    unbeatable: false,
    hp: 1,
    maxHp: 1,
    radius: 20,
    speed: (type === 'ZOMBIE' ? cfg.enemySpeed * 1.15 : cfg.enemySpeed * 0.9) * lvlSpeedBoost,
    angle: 0,
    walkCycle: Math.random() * 10,
    steerDir: Math.random() < 0.5 ? 1 : -1,
    steerTimer: 0,
    slowTimer: 0,
    muzzleFlash: 0,
    fireCooldown: Math.floor(Math.random() * cfg.fireRate) + 30
  });
}

function spawnLevel12Monster(diff = currentDifficulty) {
  const cfg = DIFFICULTIES[diff];
  const task = getCurrentLevelTask(diff, 12);
  enemies.push({
    x: WORLD_WIDTH / 2 + 340,
    y: WORLD_HEIGHT / 2,
    type: 'MONSTER',
    isBoss: true,
    unbeatable: !!task.bossUnbeatable,
    hp: task.bossUnbeatable ? 999999 : 40,
    maxHp: task.bossUnbeatable ? 999999 : 40,
    radius: 42,
    speed: cfg.enemySpeed * 1.15,
    angle: Math.PI,
    walkCycle: 0,
    strafeDir: 1,
    strafeTimer: 75,
    steerDir: 1,
    steerTimer: 0,
    slowTimer: 0,
    muzzleFlash: 0,
    fireCooldown: Math.max(40, Math.floor(cfg.fireRate * 0.68))
  });
}

function startGame(diff = currentDifficulty) {
  currentDifficulty = diff;
  gameState = 'PLAYING';
  gamePaused = false;
  settingsOpen = false;
  score = 0;
  levelKills = 0;
  levelDeflects = 0;
  gunFireCooldown = 0;
  mahiFireCooldown = 0;
  gameStartTime = Date.now();
  applySelectedCharacterStats();

  const lvl = getCurrentLevel(currentDifficulty);
  const task = getCurrentLevelTask(currentDifficulty, lvl);

  player.x = WORLD_WIDTH / 2;
  player.y = WORLD_HEIGHT / 2;
  player.hp = player.maxHp;
  player.hitFlash = 0;
  player.walkCycle = 0;

  mahiAlly.active = lvl === 8 || lvl === 9;
  mahiAlly.x = player.x - 65;
  mahiAlly.y = player.y + 35;
  mahiAlly.angle = 0;
  mahiAlly.walkCycle = 0;

  skills.surgeActiveTimer = 0;
  skills.surgeCooldown = 0;
  skills.pulseCooldown = 0;
  skills.pulseVisualRadius = 0;
  skills.pulseVisualAlpha = 0;

  enemies = [];
  bullets = [];
  diamondDrops = [];
  respawnQueue = [];
  particles = [];

  if (task.isBossLevel) {
    spawnLevel12Monster(currentDifficulty);
    const escortCount = task.escortEnemies || 7;
    for (let i = 0; i < escortCount; i++) {
      spawnEnemy();
    }
  } else {
    const targetEnemies = getLevelEnemyCount(currentDifficulty);
    for (let i = 0; i < targetEnemies; i++) {
      spawnEnemy();
    }
  }

  camera.x = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width / 2));
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, player.y - canvas.height / 2));
  mouse.x = canvas.width / 2;
  mouse.y = canvas.height / 2;
  requestGamePointerLock();
}

function createSparks(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 4;
    particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 20 + Math.random() * 12,
      color
    });
  }
}

function handlePlayerDowned() {
  const lvl = getCurrentLevel(currentDifficulty);
  const task = getCurrentLevelTask(currentDifficulty, lvl);
  player.hp = 0;
  gamePaused = false;
  mouse.isDown = false;
  releaseGamePointerLock();

  if (task.isBossLevel && task.bossUnbeatable && (currentDifficulty === 'EASY' || currentDifficulty === 'MEDIUM')) {
    storyboardMode = 'IMPOSSIBLE_BOSS';
    gameState = 'STORYBOARD';
    return;
  }

  gameState = 'GAMEOVER';
}

function update() {
  if (statusBannerTimer > 0) {
    statusBannerTimer--;
    if (statusBannerTimer === 0) statusBanner = '';
  }

  if (gameState === 'VICTORY_STORY') {
    victoryScrollY += 0.75;
    return;
  }

  if (gameState !== 'PLAYING' || gamePaused) return;

  if (gunFireCooldown > 0) gunFireCooldown--;
  if (mahiFireCooldown > 0) mahiFireCooldown--;

  const cfg = DIFFICULTIES[currentDifficulty];
  const lvl = getCurrentLevel(currentDifficulty);
  const task = getCurrentLevelTask(currentDifficulty, lvl);
  const gun = getSelectedGun(currentDifficulty);
  const deflectPellets = gun ? gun.pellets : 1;
  const deflectSpread = gun ? gun.spread : 0;
  const deflectSpeedMult = gun ? gun.speedMult : 1.15;
  const deflectMaxBounces = gun ? gun.maxBounces : 3;
  const deflectSlow = gun ? gun.slowEnemies : false;
  const deflectColor = gun ? gun.color : getSelectedCharacter().accent;
  const deflectBonus = gun ? gun.scoreBonus : 0;

  const now = Date.now();
  const elapsedSec = (now - gameStartTime) / 1000;

  if (skills.surgeActiveTimer > 0) skills.surgeActiveTimer--;
  if (skills.surgeCooldown > 0) skills.surgeCooldown--;
  if (skills.pulseCooldown > 0) skills.pulseCooldown--;
  if (skills.pulseVisualAlpha > 0) {
    skills.pulseVisualRadius += 12;
    skills.pulseVisualAlpha = Math.max(0, skills.pulseVisualAlpha - 0.045);
  }

  const effectiveArc = skills.surgeActiveTimer > 0 ? Math.min(Math.PI * 1.15, player.shieldArc * 1.45) : player.shieldArc;
  const effectiveDeflectBoost = skills.surgeActiveTimer > 0 ? player.deflectBoost * 1.25 : player.deflectBoost;

  const worldMouseX = mouse.x + camera.x;
  const worldMouseY = mouse.y + camera.y;
  const mouseDist = Math.hypot(worldMouseX - player.x, worldMouseY - player.y);
  if (mouseDist > 12) {
    player.shieldAngle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
  }

  if (mouse.isDown) {
    fireEquippedGun();
  }

  let forward = 0;
  let strafe = 0;
  if (keys['w'] || keys['arrowup']) forward += 1;
  if (keys['s'] || keys['arrowdown']) forward -= 1;
  if (keys['d'] || keys['arrowright']) strafe += 1;
  if (keys['a'] || keys['arrowleft']) strafe -= 1;

  if (forward > 0 && mouseDist < 18) {
    forward = 0;
  }

  player.isMoving = forward !== 0 || strafe !== 0;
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

  if (mahiAlly.active) {
    let aimTarget = null;
    let bestD = 650;
    enemies.forEach((en) => {
      const d = Math.hypot(en.x - mahiAlly.x, en.y - mahiAlly.y);
      if (d < bestD) {
        bestD = d;
        aimTarget = en;
      }
    });

    const followX = player.x - Math.cos(player.shieldAngle) * 68;
    const followY = player.y - Math.sin(player.shieldAngle) * 68;
    const fdx = followX - mahiAlly.x;
    const fdy = followY - mahiAlly.y;
    const fDist = Math.hypot(fdx, fdy);
    if (fDist > 18) {
      const mx = mahiAlly.x + (fdx / fDist) * mahiAlly.speed;
      const my = mahiAlly.y + (fdy / fDist) * mahiAlly.speed;
      if (!hitsSolid(mx, mahiAlly.y, mahiAlly.radius)) mahiAlly.x = mx;
      if (!hitsSolid(mahiAlly.x, my, mahiAlly.radius)) mahiAlly.y = my;
      mahiAlly.isMoving = true;
      mahiAlly.walkCycle += 0.22;
    } else {
      mahiAlly.isMoving = false;
    }

    if (aimTarget) {
      mahiAlly.angle = Math.atan2(aimTarget.y - mahiAlly.y, aimTarget.x - mahiAlly.x);
      if (mahiFireCooldown <= 0) {
        if (bullets.length >= MAX_BULLETS) bullets.shift();
        const mStartX = mahiAlly.x + Math.cos(mahiAlly.angle) * 24;
        const mStartY = mahiAlly.y + Math.sin(mahiAlly.angle) * 24;
        bullets.push({
          x: mStartX,
          y: mStartY,
          vx: Math.cos(mahiAlly.angle) * 12,
          vy: Math.sin(mahiAlly.angle) * 12,
          radius: 5.5,
          deflected: true,
          fromPlayerGun: false,
          fromMahi: true,
          fromBoss: false,
          toxic: false,
          bounces: 0,
          maxBounces: 3,
          slowOnHit: false,
          color: '#d8b4fe'
        });
        createSparks(mStartX, mStartY, '#d8b4fe', 4);
        mahiFireCooldown = 26;
      }
    } else {
      mahiAlly.angle = player.shieldAngle;
    }
  }

  for (let dIdx = diamondDrops.length - 1; dIdx >= 0; dIdx--) {
    const dm = diamondDrops[dIdx];
    dm.bob += 0.08;
    if (Math.hypot(dm.x - player.x, dm.y - player.y) < player.radius + dm.radius + 8) {
      walletDiamonds += dm.amount;
      saveProgress();
      createSparks(dm.x, dm.y, '#38bdf8', 10);
      showStatus('+1 DIAMOND!');
      diamondDrops.splice(dIdx, 1);
    }
  }

  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width / 2));
  const targetCamY = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, player.y - canvas.height / 2));
  camera.x += (targetCamX - camera.x) * 0.12;
  camera.y += (targetCamY - camera.y) * 0.12;

  const maxActiveEnemies = getLevelEnemyCount(currentDifficulty);
  for (let i = respawnQueue.length - 1; i >= 0; i--) {
    if (now >= respawnQueue[i]) {
      if (enemies.length < maxActiveEnemies) spawnEnemy();
      respawnQueue.splice(i, 1);
    }
  }

  enemies.forEach((en, idx) => {
    if (en.slowTimer > 0) en.slowTimer--;
    const activeSpeed = en.slowTimer > 0 ? en.speed * 0.52 : en.speed;

    const directAngle = Math.atan2(player.y - en.y, player.x - en.x);
    const dist = Math.hypot(player.x - en.x, player.y - en.y);
    const blockingWall = getBlockingObstacle(en.x, en.y, player.x, player.y, 12);
    const blockingTree = getBlockingTree(en.x, en.y, player.x, player.y, 4);
    const canSee = blockingWall === null && blockingTree === null;

    if (en.isBoss) {
      en.strafeTimer--;
      if (en.strafeTimer <= 0) {
        en.strafeDir *= -1;
        en.strafeTimer = 55 + Math.floor(Math.random() * 45);
      }

      const approachFactor = dist > 320 ? 0.65 : dist < 170 ? -0.35 : 0.2;
      const moveAngle = directAngle + en.strafeDir * (Math.PI * 0.48);
      const vx = Math.cos(directAngle) * activeSpeed * approachFactor + Math.cos(moveAngle) * activeSpeed * 0.85;
      const vy = Math.sin(directAngle) * activeSpeed * approachFactor + Math.sin(moveAngle) * activeSpeed * 0.85;

      const nx = Math.max(en.radius + 10, Math.min(WORLD_WIDTH - en.radius - 10, en.x + vx));
      const ny = Math.max(en.radius + 10, Math.min(WORLD_HEIGHT - en.radius - 10, en.y + vy));
      if (!hitsSolid(nx, en.y, en.radius)) en.x = nx;
      else en.strafeDir *= -1;
      if (!hitsSolid(en.x, ny, en.radius)) en.y = ny;
      else en.strafeDir *= -1;

      en.angle = directAngle;
      en.walkCycle += 0.22;
    } else {
      const stopDist = en.type === 'ZOMBIE' ? 140 : 280;
      if (dist > stopDist || !canSee) {
        let targetX = player.x;
        let targetY = player.y;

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
            return (
              dToEn > 26 &&
              !getBlockingObstacle(en.x, en.y, c.x, c.y, 4) &&
              !getBlockingObstacle(c.x, c.y, player.x, player.y, 4)
            );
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

        const aheadX = en.x + Math.cos(moveAngle) * (en.radius + 14);
        const aheadY = en.y + Math.sin(moveAngle) * (en.radius + 14);
        const nearTree = hitsTree(aheadX, aheadY, en.radius);
        if (nearTree) {
          const toTree = Math.atan2(nearTree.y - en.y, nearTree.x - en.x);
          if (en.steerTimer <= 0) {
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

        let vx = Math.cos(moveAngle) * activeSpeed;
        let vy = Math.sin(moveAngle) * activeSpeed;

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
    }

    if (en.muzzleFlash > 0) en.muzzleFlash--;
    en.fireCooldown--;
    if (en.fireCooldown <= 0 && dist < 900 && canSee) {
      if (bullets.length >= MAX_BULLETS) bullets.shift();
      const isZombie = en.type === 'ZOMBIE';
      const bSpd = en.isBoss ? cfg.bulletSpeed * 1.15 : isZombie ? cfg.bulletSpeed * 0.85 : cfg.bulletSpeed;
      bullets.push({
        x: en.x + Math.cos(directAngle) * (en.isBoss ? 48 : 26),
        y: en.y + Math.sin(directAngle) * (en.isBoss ? 48 : 26),
        vx: Math.cos(directAngle) * bSpd,
        vy: Math.sin(directAngle) * bSpd,
        radius: en.isBoss ? 10 : isZombie ? 7 : 5,
        deflected: false,
        fromPlayerGun: false,
        fromMahi: false,
        fromBoss: !!en.isBoss,
        toxic: isZombie,
        bounces: 0,
        maxBounces: 2,
        slowOnHit: false,
        color: en.isBoss ? '#ff2255' : null
      });
      en.muzzleFlash = 6;
      en.fireCooldown = en.isBoss ? Math.max(36, Math.floor(cfg.fireRate * 0.65)) : isZombie ? Math.floor(cfg.fireRate * 1.15) : cfg.fireRate;
    }
  });

  const toRemove = new Set();

  for (let i = bullets.length - 1; i >= 0; i--) {
    if (toRemove.has(i)) continue;
    const b = bullets[i];
    const prevX = b.x;
    const prevY = b.y;
    b.x += b.vx;
    b.y += b.vy;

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

    const hitT = hitsTree(b.x, b.y, b.radius);
    if (hitT) {
      createSparks(b.x, b.y, '#2ea35c', 5);
      toRemove.add(i);
      continue;
    }

    if (bounced) {
      b.bounces++;
      createSparks(b.x, b.y, b.deflected ? b.color || '#00f3ff' : b.fromBoss ? '#ff2255' : b.toxic ? '#66ff33' : '#ffaa00', 4);
      const limit = b.deflected ? b.maxBounces : 2;
      if (b.bounces > limit) {
        toRemove.add(i);
        continue;
      }
    }

    const distToPlayer = Math.hypot(b.x - player.x, b.y - player.y);
    if (!b.deflected && distToPlayer <= player.shieldRadius + b.radius + 5 && distToPlayer >= player.radius - 6) {
      const bulletAngle = Math.atan2(b.y - player.y, b.x - player.x);
      let angleDiff = Math.abs(bulletAngle - player.shieldAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

      if (angleDiff <= effectiveArc / 2 + 0.08) {
        levelDeflects++;
        checkLevelTaskCompletion();
        if (gameState !== 'PLAYING') break;

        const baseSpd = Math.hypot(b.vx, b.vy) * effectiveDeflectBoost * deflectSpeedMult;
        const spawnX = player.x + Math.cos(player.shieldAngle) * (player.shieldRadius + b.radius + 2);
        const spawnY = player.y + Math.sin(player.shieldAngle) * (player.shieldRadius + b.radius + 2);

        toRemove.add(i);

        for (let pIdx = 0; pIdx < deflectPellets; pIdx++) {
          if (bullets.length >= MAX_BULLETS) bullets.shift();
          const offsetAngle = deflectPellets === 1 ? 0 : (pIdx - (deflectPellets - 1) / 2) * deflectSpread;
          const aimAng = player.shieldAngle + offsetAngle;
          bullets.push({
            x: spawnX,
            y: spawnY,
            vx: Math.cos(aimAng) * baseSpd,
            vy: Math.sin(aimAng) * baseSpd,
            radius: gun && gun.id === 'omega_sovereign' ? 7 : 6,
            deflected: true,
            fromPlayerGun: false,
            fromMahi: false,
            fromBoss: false,
            toxic: false,
            bounces: 0,
            maxBounces: deflectMaxBounces,
            slowOnHit: deflectSlow,
            color: deflectColor
          });
        }
        createSparks(spawnX, spawnY, deflectColor, 10);
        continue;
      }
    }

    if (!b.deflected && distToPlayer < player.radius + b.radius) {
      if (b.fromBoss) {
        player.hitFlash = 14;
        createSparks(player.x, player.y, '#ff2255', 18);
        toRemove.add(i);
        handlePlayerDowned();
        break;
      }

      player.hp--;
      player.hitFlash = 10;
      createSparks(player.x, player.y, '#ff2255', 10);
      toRemove.add(i);
      if (player.hp <= 0) {
        handlePlayerDowned();
        break;
      }
      continue;
    }

    if (b.deflected && (b.fromPlayerGun || b.fromMahi)) {
      let clashed = false;
      for (let k = bullets.length - 1; k >= 0; k--) {
        if (k === i || toRemove.has(k)) continue;
        const otherB = bullets[k];
        if (!otherB.deflected && Math.hypot(b.x - otherB.x, b.y - otherB.y) < b.radius + otherB.radius + 3) {
          createSparks(b.x, b.y, b.color || '#00f3ff', 6);
          toRemove.add(i);
          toRemove.add(k);
          clashed = true;
          break;
        }
      }
      if (clashed) continue;
    }

    if (b.deflected) {
      let hitEnemy = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        const en = enemies[j];
        if (Math.hypot(b.x - en.x, b.y - en.y) < en.radius + b.radius) {
          if (b.slowOnHit) {
            en.slowTimer = 140;
          }

          if (en.unbeatable) {
            createSparks(b.x, b.y, '#ffaa00', 6);
            showStatus(L().unbeatableMsg);
            hitEnemy = true;
            break;
          }

          if (en.isBoss) {
            en.hp -= 1;
            createSparks(b.x, b.y, b.color || '#00f3ff', 10);
            if (en.hp > 0) {
              hitEnemy = true;
              break;
            }
          }

          createSparks(en.x, en.y, b.color || '#00f3ff', 14);
          spawnDiamondDrop(en.x, en.y);
          enemies.splice(j, 1);
          levelKills++;
          const pts = (en.isBoss ? 1000 : 100) + b.bounces * 50 + deflectBonus;
          score += pts;
          const earnedCoins = Math.max(10, Math.round((15 + b.bounces * 10 + deflectBonus * 0.25) * cfg.coinMult));
          walletCoins += earnedCoins;
          saveProgress();
          hitEnemy = true;

          if (en.isBoss && currentDifficulty === 'HARD') {
            walletDiamonds += 5;
            saveProgress();
            victoryScrollY = 0;
            mouse.isDown = false;
            releaseGamePointerLock();
            storyboardMode = 'HARD_VICTORY';
            gameState = 'VICTORY_STORY';
            break;
          }

          checkLevelTaskCompletion();
          if (gameState !== 'PLAYING') break;

          if (elapsedSec <= 300) {
            respawnQueue.push(now + 2500);
          }
          break;
        }
      }
      if (hitEnemy) {
        toRemove.add(i);
      }
      if (gameState !== 'PLAYING') break;
    }
  }

  if (toRemove.size > 0) {
    bullets = bullets.filter((_, idx) => !toRemove.has(idx));
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawHeroVigor(p) {
  const ch = getSelectedCharacter();
  const surgeOn = skills.surgeActiveTimer > 0;
  const effectiveArc = surgeOn ? Math.min(Math.PI * 1.15, p.shieldArc * 1.45) : p.shieldArc;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.shieldAngle);

  const legSwing = p.isMoving ? Math.sin(p.walkCycle) * 7 : 0;
  ctx.fillStyle = '#1b2234';
  ctx.fillRect(-6 + legSwing, 13, 12, 7);
  ctx.fillRect(-6 - legSwing, 6, 12, 7);

  ctx.fillStyle = p.hitFlash > 0 ? '#ff2255' : ch.suit;
  ctx.beginPath();
  ctx.roundRect(-12, -17, 22, 34, 8);
  ctx.fill();
  ctx.strokeStyle = surgeOn ? '#fffb00' : ch.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f1c27d';
  ctx.fillRect(6, 15, 11, 6);
  ctx.fillRect(6, 9, 11, 6);

  ctx.fillStyle = ch.accent;
  ctx.fillRect(15, 7, 6, 14);

  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#181820';
  ctx.beginPath();
  ctx.arc(-2, 0, 10, Math.PI * 0.45, Math.PI * 1.55);
  ctx.fill();

  ctx.fillStyle = ch.accent;
  ctx.fillRect(5, 6, 4, 12);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = surgeOn ? 'rgba(255, 251, 0, 0.35)' : `${ch.accent}47`;
  ctx.lineWidth = surgeOn ? 18 : 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.shieldRadius, p.shieldAngle - effectiveArc / 2, p.shieldAngle + effectiveArc / 2);
  ctx.stroke();

  ctx.strokeStyle = surgeOn ? '#fffb00' : ch.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.shieldRadius, p.shieldAngle - effectiveArc / 2, p.shieldAngle + effectiveArc / 2);
  ctx.stroke();
  ctx.restore();
}

function drawMahiHelper(m) {
  if (!m.active) return;

  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.angle);

  const legSwing = m.isMoving ? Math.sin(m.walkCycle) * 6 : 0;
  ctx.fillStyle = '#24153d';
  ctx.fillRect(-5 + legSwing, 11, 10, 6);
  ctx.fillRect(-5 - legSwing, 5, 10, 6);

  ctx.fillStyle = '#4c1d95';
  ctx.beginPath();
  ctx.roundRect(-11, -15, 20, 30, 7);
  ctx.fill();
  ctx.strokeStyle = '#d8b4fe';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f1c27d';
  ctx.fillRect(6, 12, 10, 5);
  ctx.fillRect(6, 7, 10, 5);

  ctx.fillStyle = '#e9d5ff';
  ctx.fillRect(10, -2, 18, 5);

  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.arc(-2, 0, 9.5, Math.PI * 0.35, Math.PI * 1.65);
  ctx.fill();

  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e9d5ff';
  ctx.font = `bold 11px ${UI_FONT}`;
  ctx.fillText('MAHI', m.x, m.y - 24);
  ctx.textAlign = 'left';
}

function drawZombie(en) {
  ctx.save();
  ctx.translate(en.x, en.y);
  ctx.rotate(en.angle);

  const legSwing = Math.sin(en.walkCycle) * 6;
  const armSway = Math.cos(en.walkCycle) * 2.5;
  ctx.fillStyle = '#263022';
  ctx.fillRect(-6 + legSwing, 11, 10, 6);
  ctx.fillRect(-6 - legSwing, 5, 10, 6);

  ctx.fillStyle = en.slowTimer > 0 ? '#2b5973' : '#3b4a36';
  ctx.beginPath();
  ctx.roundRect(-11, -15, 20, 30, 7);
  ctx.fill();
  ctx.strokeStyle = en.slowTimer > 0 ? '#67e8f9' : '#66ff33';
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
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(-6 + legSwing, 11, 10, 6);
  ctx.fillRect(-6 - legSwing, 5, 10, 6);

  ctx.fillStyle = en.slowTimer > 0 ? '#2b5973' : '#3a2228';
  ctx.beginPath();
  ctx.roundRect(-11, -16, 20, 32, 6);
  ctx.fill();
  ctx.strokeStyle = en.slowTimer > 0 ? '#67e8f9' : '#ff3355';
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

function drawBigMonster(en) {
  ctx.save();
  ctx.translate(en.x, en.y);
  ctx.rotate(en.angle);

  const stomp = Math.sin(en.walkCycle) * 10;
  ctx.fillStyle = '#2a0915';
  roundBox(-14 + stomp, 22, 24, 14, 5);
  ctx.fill();
  roundBox(-14 - stomp, 10, 24, 14, 5);
  ctx.fill();

  ctx.fillStyle = en.unbeatable ? '#4c1d95' : '#7f1d1d';
  roundBox(-26, -34, 52, 68, 16);
  ctx.fill();
  ctx.strokeStyle = en.unbeatable ? '#c084fc' : '#ff2255';
  ctx.lineWidth = 3.5;
  roundBox(-26, -34, 52, 68, 16);
  ctx.stroke();

  ctx.fillStyle = '#991b1b';
  roundBox(12, -32, 26, 14, 5);
  ctx.fill();
  roundBox(12, 18, 26, 14, 5);
  ctx.fill();

  ctx.fillStyle = '#111827';
  roundBox(20, -6, 34, 12, 4);
  ctx.fill();

  if (en.muzzleFlash > 0) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(58, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = en.unbeatable ? '#6b21a8' : '#b91c1c';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffb00';
  ctx.fillRect(10, -10, 6, 6);
  ctx.fillRect(10, 4, 6, 6);

  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = en.unbeatable ? '#e9d5ff' : '#fda4af';
  ctx.font = `bold 14px ${UI_FONT}`;
  const hpTag = en.unbeatable ? 'TITAN MONSTER • UNBEATABLE (1-HIT KILL)' : `TITAN MONSTER • HP ${en.hp}/40 (1-HIT KILL)`;
  ctx.fillText(hpTag, en.x, en.y - 52);
  ctx.textAlign = 'left';
}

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
  roundBox(bx + px, by, bw - px * 2, bh, 8);
  ctx.fill();
  roundBox(bx, by + px, bw, bh - px * 2, 8);
  ctx.fill();

  const ix = bx + px;
  const iy = by + px;
  const iw = bw - px * 2;
  const ih = bh - px * 2;

  ctx.fillStyle = '#9aa0a6';
  roundBox(ix, iy, iw, ih, 6);
  ctx.fill();

  const ratio = Math.max(0, hp / maxHp);
  const fillW = Math.round(iw * ratio);
  if (fillW > 0) {
    ctx.fillStyle = '#8ce000';
    roundBox(ix, iy, fillW, ih, 6);
    ctx.fill();
    ctx.fillStyle = '#b4ff39';
    ctx.fillRect(ix, iy, fillW, px);
    ctx.fillStyle = '#6bb000';
    ctx.fillRect(ix, iy + ih - px, fillW, px);
  }

  const ch = getSelectedCharacter();
  const gun = getSelectedGun(currentDifficulty);
  const gunLabel = gun ? gun.name : L().noGun;
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 13px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${ch.name} HP ${hp}/${maxHp} | ${gunLabel}`, bx + 4, by + bh + 18);

  const skY = by + bh + 38;
  const qReady = skills.surgeCooldown <= 0;
  const eReady = skills.pulseCooldown <= 0;

  ctx.fillStyle = skills.surgeActiveTimer > 0 ? '#fffb00' : qReady ? '#00f3ff' : '#94a3b8';
  ctx.font = `bold 12px ${UI_FONT}`;
  const qText =
    skills.surgeActiveTimer > 0
      ? `[Q] SURGE ON (${Math.ceil(skills.surgeActiveTimer / 60)}s)`
      : qReady
      ? '[Q] AEGIS SURGE: READY'
      : `[Q] SURGE: ${Math.ceil(skills.surgeCooldown / 60)}s`;
  ctx.fillText(qText, x, skY);

  ctx.fillStyle = eReady ? '#38bdf8' : '#94a3b8';
  const eText = eReady ? '[E] SHOCKWAVE: READY' : `[E] SHOCKWAVE: ${Math.ceil(skills.pulseCooldown / 60)}s`;
  ctx.fillText(eText, x + 185, skY);
}

function drawLevelTaskHud() {
  const lvl = getCurrentLevel(currentDifficulty);
  const maxUnl = unlockedLevelByDiff[currentDifficulty] || 1;
  const task = getCurrentLevelTask(currentDifficulty, lvl);

  const boxW = Math.min(410, canvas.width - 620);
  if (boxW < 180) return;
  const bx = (canvas.width - boxW) / 2;
  const by = 16;
  const bh = 68;

  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  roundBox(bx, by, boxW, bh, 12);
  ctx.fill();
  ctx.strokeStyle = DIFFICULTIES[currentDifficulty].color;
  ctx.lineWidth = 2;
  roundBox(bx, by, boxW, bh, 12);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = DIFFICULTIES[currentDifficulty].color;
  fitText(`${currentDifficulty} • LEVEL ${lvl}/12 (UNLOCKED: ${maxUnl}/12)`, bx + boxW / 2, by + 22, boxW - 20, 13, true);

  if (task.isBossLevel) {
    const boss = enemies.find((e) => e.isBoss);
    const escortAlive = enemies.filter((e) => !e.isBoss).length;
    const bossStatus = task.bossUnbeatable
      ? `UNBEATABLE MONSTER + ${escortAlive} ENEMIES (1-HIT KILL)`
      : `MONSTER HP ${boss ? Math.max(0, boss.hp) : 0}/40 + ${escortAlive} ENEMIES`;
    ctx.fillStyle = '#ffffff';
    fitText(bossStatus, bx + boxW / 2, by + 46, boxW - 20, 12, true);
  } else {
    ctx.fillStyle = '#ffffff';
    fitText(`TASK: KILLS ${Math.min(levelKills, task.killsNeeded)}/${task.killsNeeded} • DEFLECTS ${Math.min(levelDeflects, task.deflectsNeeded)}/${task.deflectsNeeded}`, bx + boxW / 2, by + 46, boxW - 20, 12, true);
  }
  ctx.textAlign = 'left';
}

function drawMiniMap() {
  const mw = 200;
  const mh = 150;
  const mx = canvas.width - mw - 20;
  const my = canvas.height - mh - 20;
  const sx = mw / WORLD_WIDTH;
  const sy = mh / WORLD_HEIGHT;

  ctx.fillStyle = 'rgba(8, 12, 24, 0.85)';
  roundBox(mx, my, mw, mh, 12);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2;
  roundBox(mx, my, mw, mh, 12);
  ctx.stroke();

  obstacles.forEach((o) => {
    ctx.fillStyle = o.light;
    roundBox(mx + o.x * sx, my + o.y * sy, Math.max(2, o.w * sx), Math.max(2, o.h * sy), 3);
    ctx.fill();
  });

  diamondDrops.forEach((dm) => {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mx + dm.x * sx - 2, my + dm.y * sy - 2, 4, 4);
  });

  enemies.forEach((en) => {
    ctx.fillStyle = en.isBoss ? '#ff2255' : en.type === 'ZOMBIE' ? '#66ff33' : '#ff3366';
    ctx.beginPath();
    ctx.arc(mx + en.x * sx, my + en.y * sy, en.isBoss ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
  });

  if (mahiAlly.active) {
    ctx.fillStyle = '#d8b4fe';
    ctx.beginPath();
    ctx.arc(mx + mahiAlly.x * sx, my + mahiAlly.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const ch = getSelectedCharacter();
  ctx.fillStyle = ch.accent;
  ctx.beginPath();
  ctx.arc(mx + player.x * sx, my + player.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  roundBox(mx + camera.x * sx, my + camera.y * sy, canvas.width * sx, canvas.height * sy, 4);
  ctx.stroke();
}

function drawLevelStoryboardScreen() {
  uiButtons = [];

  ctx.fillStyle = 'rgba(5, 8, 18, 0.92)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const loc = L();
  const clearedLvl = Math.max(1, pendingNextLevel - 1);
  const boxW = Math.min(820, canvas.width - 64);
  const boxH = Math.min(430, canvas.height - 64);
  const bx = (canvas.width - boxW) / 2;
  const by = (canvas.height - boxH) / 2;

  ctx.fillStyle = 'rgba(13, 20, 40, 0.96)';
  roundBox(bx, by, boxW, boxH, 18);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2.5;
  roundBox(bx, by, boxW, boxH, 18);
  ctx.stroke();

  if (storyboardMode === 'IMPOSSIBLE_BOSS') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff4d6d';
    fitText(loc.impossibleTitle(currentDifficulty), canvas.width / 2, by + 46, boxW - 40, 26, true);

    ctx.fillStyle = '#ffffff';
    fitText(loc.impossibleLine1, canvas.width / 2, by + 112, boxW - 50, 18, true);

    ctx.fillStyle = '#ffd43b';
    fitText(loc.impossibleLine2, canvas.width / 2, by + 154, boxW - 50, 15, false);

    ctx.fillStyle = '#cbd5e1';
    fitText(loc.impossibleLine3, canvas.width / 2, by + 186, boxW - 50, 14, false);

    const mBtnW = 240;
    const mBtnH = 48;
    const mBtnX = canvas.width / 2 - mBtnW / 2;
    const mBtnY = by + boxH - 76;

    ctx.fillStyle = 'rgba(255, 170, 0, 0.2)';
    roundBox(mBtnX, mBtnY, mBtnW, mBtnH, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 2.5;
    roundBox(mBtnX, mBtnY, mBtnW, mBtnH, 12);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    fitText(loc.goHardBtn, canvas.width / 2, mBtnY + 30, mBtnW - 20, 15, true);
    registerButton('btn-go-hard-menu', mBtnX, mBtnY, mBtnW, mBtnH, () => {
      menuStep = 'DIFFICULTY';
      gameState = 'MENU';
    });
    ctx.textAlign = 'left';
    return;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f3ff';
  fitText(loc.storyDoneTitle(clearedLvl, currentDifficulty), canvas.width / 2, by + 44, boxW - 40, 24, true);

  const showMahi = pendingNextLevel === 8 || pendingNextLevel === 9;
  const imgSize = 112;
  const imgY = by + 68;
  const ch = getSelectedCharacter();

  if (showMahi) {
    drawCharImg(ch.id, canvas.width / 2 - imgSize - 24, imgY, imgSize, imgSize, () => {
      ctx.fillStyle = ch.suit;
      roundBox(canvas.width / 2 - imgSize - 24, imgY, imgSize, imgSize, 12);
      ctx.fill();
    });
    drawCharImg('mahi', canvas.width / 2 + 24, imgY, imgSize, imgSize, () => {
      ctx.fillStyle = '#4c1d95';
      roundBox(canvas.width / 2 + 24, imgY, imgSize, imgSize, 12);
      ctx.fill();
    });

    ctx.fillStyle = '#e9d5ff';
    fitText(loc.mahiBanner, canvas.width / 2, imgY + imgSize + 24, boxW - 40, 15, true);
  } else {
    drawCharImg(ch.id, canvas.width / 2 - imgSize / 2, imgY, imgSize, imgSize, () => {
      ctx.fillStyle = ch.suit;
      roundBox(canvas.width / 2 - imgSize / 2, imgY, imgSize, imgSize, 12);
      ctx.fill();
    });
  }

  const storyText = loc.levelStories[pendingNextLevel] || loc.levelStories[1];
  const storyY = showMahi ? imgY + imgSize + 52 : imgY + imgSize + 36;
  ctx.fillStyle = '#e2e8f0';
  fitText(storyText, canvas.width / 2, storyY, boxW - 44, 14, false);

  const pBtnW = 260;
  const pBtnH = 48;
  const pBtnX = canvas.width / 2 - pBtnW / 2;
  const pBtnY = by + boxH - 72;

  ctx.fillStyle = 'rgba(0, 255, 136, 0.22)';
  roundBox(pBtnX, pBtnY, pBtnW, pBtnH, 12);
  ctx.fill();
  ctx.strokeStyle = '#00ff88';
  ctx.lineWidth = 2.5;
  roundBox(pBtnX, pBtnY, pBtnW, pBtnH, 12);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  fitText(loc.playNextBtn(pendingNextLevel), canvas.width / 2, pBtnY + 30, pBtnW - 20, 15, true);
  registerButton('btn-play-next-level', pBtnX, pBtnY, pBtnW, pBtnH, playNextLevelFromStoryboard);

  ctx.textAlign = 'left';
}

function drawMinecraftVictoryStoryboard() {
  uiButtons = [];

  ctx.fillStyle = '#050714';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const loc = L();

  for (let s = 0; s < 45; s++) {
    const sx = ((s * 173 + 50) % canvas.width);
    const sy = ((s * 97 - victoryScrollY * 0.25) % canvas.height + canvas.height) % canvas.height;
    ctx.fillStyle = s % 2 === 0 ? '#93c5fd' : '#ffffff';
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#00ff88';
  fitText(loc.victoryTitle, canvas.width / 2, 54, canvas.width - 60, 28, true);

  const lines = loc.victoryLines;
  const baseStartY = canvas.height * 0.62 - victoryScrollY;
  lines.forEach((line, i) => {
    const ly = baseStartY + i * 42;
    if (ly > 80 && ly < canvas.height - 90) {
      ctx.fillStyle = i === lines.length - 1 ? '#ffd43b' : i % 2 === 0 ? '#7dd3fc' : '#e9d5ff';
      fitText(line, canvas.width / 2, ly, canvas.width - 80, 16, i === lines.length - 1);
    }
  });

  const mW = 210;
  const mH = 44;
  const mX = canvas.width / 2 - mW / 2;
  const mY = canvas.height - 64;
  ctx.fillStyle = 'rgba(0, 243, 255, 0.2)';
  roundBox(mX, mY, mW, mH, 12);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2;
  roundBox(mX, mY, mW, mH, 12);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  fitText(loc.victoryMenuBtn, canvas.width / 2, mY + 28, mW - 16, 14, true);
  registerButton('btn-victory-menu', mX, mY, mW, mH, () => {
    menuStep = 'TITLE';
    gameState = 'MENU';
  });

  ctx.textAlign = 'left';
}

function drawMenuSettingsButton() {
  const sx = 24;
  const sy = 20;
  const sw = 144;
  const sh = 36;

  ctx.fillStyle = settingsOpen ? 'rgba(0, 243, 255, 0.24)' : 'rgba(15, 23, 42, 0.90)';
  roundBox(sx, sy, sw, sh, 10);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2;
  roundBox(sx, sy, sw, sh, 10);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f3ff';
  fitText(L().settingsBtn, sx + sw / 2, sy + 23, sw - 16, 13, true);
  ctx.textAlign = 'left';

  registerButton('btn-settings-open', sx, sy, sw, sh, () => {
    settingsOpen = !settingsOpen;
  });
}

function drawSettingsModal() {
  if (!settingsOpen || gameState !== 'MENU') return;

  ctx.fillStyle = 'rgba(4, 7, 15, 0.78)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const loc = L();
  const mw = Math.min(740, canvas.width - 48);
  const mh = Math.min(560, canvas.height - 36);
  const mx = (canvas.width - mw) / 2;
  const my = (canvas.height - mh) / 2;

  ctx.fillStyle = 'rgba(12, 18, 36, 0.96)';
  roundBox(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2.5;
  roundBox(mx, my, mw, mh, 18);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#00f3ff';
  fitText(loc.settingsTitle, mx + 24, my + 38, mw - 120, 23, true);

  const clW = 86;
  const clH = 32;
  const clX = mx + mw - clW - 20;
  const clY = my + 16;
  ctx.fillStyle = 'rgba(255, 51, 85, 0.18)';
  roundBox(clX, clY, clW, clH, 9);
  ctx.fill();
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 1.8;
  roundBox(clX, clY, clW, clH, 9);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8fa3';
  fitText(loc.closeBtn, clX + clW / 2, clY + 21, clW - 10, 12, true);
  registerButton('btn-settings-close', clX, clY, clW, clH, () => {
    settingsOpen = false;
  });

  // 1. Control Mode
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  fitText(loc.controlModeLabel, mx + 24, my + 74, mw - 48, 14, true);

  const modeW = (mw - 60) / 2;
  const modeH = 38;
  const m1X = mx + 24;
  const m2X = m1X + modeW + 12;
  const modeY = my + 84;

  const lockActive = controlMode === 'POINTER_LOCK';
  ctx.fillStyle = lockActive ? 'rgba(0, 255, 136, 0.18)' : 'rgba(255, 255, 255, 0.05)';
  roundBox(m1X, modeY, modeW, modeH, 11);
  ctx.fill();
  ctx.strokeStyle = lockActive ? '#00ff88' : '#475569';
  ctx.lineWidth = 2;
  roundBox(m1X, modeY, modeW, modeH, 11);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = lockActive ? '#00ff88' : '#cbd5e1';
  fitText(loc.lockMode, m1X + modeW / 2, modeY + 24, modeW - 14, 12, true);
  registerButton('mode-lock', m1X, modeY, modeW, modeH, () => {
    controlMode = 'POINTER_LOCK';
    showStatus('Control: Mouse Locked In Game');
  });

  const freeActive = controlMode === 'FREE_CURSOR';
  ctx.fillStyle = freeActive ? 'rgba(0, 243, 255, 0.18)' : 'rgba(255, 255, 255, 0.05)';
  roundBox(m2X, modeY, modeW, modeH, 11);
  ctx.fill();
  ctx.strokeStyle = freeActive ? '#00f3ff' : '#475569';
  ctx.lineWidth = 2;
  roundBox(m2X, modeY, modeW, modeH, 11);
  ctx.stroke();
  ctx.fillStyle = freeActive ? '#00f3ff' : '#cbd5e1';
  fitText(loc.freeMode, m2X + modeW / 2, modeY + 24, modeW - 14, 12, true);
  registerButton('mode-free', m2X, modeY, modeW, modeH, () => {
    controlMode = 'FREE_CURSOR';
    releaseGamePointerLock();
    showStatus('Control: Free Cursor Aim');
  });

  // 2. Language (HINDI-ENGLISH / ENGLISH)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  fitText(loc.languageLabel, mx + 24, my + 144, mw - 48, 14, true);

  const langY = my + 154;
  const heActive = gameLanguage === 'HINDI_ENGLISH';
  ctx.fillStyle = heActive ? 'rgba(255, 170, 0, 0.20)' : 'rgba(255, 255, 255, 0.05)';
  roundBox(m1X, langY, modeW, modeH, 11);
  ctx.fill();
  ctx.strokeStyle = heActive ? '#ffaa00' : '#475569';
  ctx.lineWidth = 2;
  roundBox(m1X, langY, modeW, modeH, 11);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = heActive ? '#ffaa00' : '#cbd5e1';
  fitText(loc.langHindiEng, m1X + modeW / 2, langY + 24, modeW - 14, 12, true);
  registerButton('lang-hi-en', m1X, langY, modeW, modeH, () => {
    gameLanguage = 'HINDI_ENGLISH';
    saveProgress();
    showStatus('Language: HINDI-ENGLISH');
  });

  const enActive = gameLanguage === 'ENGLISH';
  ctx.fillStyle = enActive ? 'rgba(0, 243, 255, 0.20)' : 'rgba(255, 255, 255, 0.05)';
  roundBox(m2X, langY, modeW, modeH, 11);
  ctx.fill();
  ctx.strokeStyle = enActive ? '#00f3ff' : '#475569';
  ctx.lineWidth = 2;
  roundBox(m2X, langY, modeW, modeH, 11);
  ctx.stroke();
  ctx.fillStyle = enActive ? '#00f3ff' : '#cbd5e1';
  fitText(loc.langEng, m2X + modeW / 2, langY + 24, modeW - 14, 12, true);
  registerButton('lang-en', m2X, langY, modeW, modeH, () => {
    gameLanguage = 'ENGLISH';
    saveProgress();
    showStatus('Language: ENGLISH');
  });

  // 3. Display / Fullscreen
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  fitText(loc.displayLabel, mx + 24, my + 214, mw - 48, 14, true);

  const fsBtnW = 230;
  const fsBtnH = 38;
  const fsBtnX = mx + 24;
  const fsBtnY = my + 224;
  const isFs = !!document.fullscreenElement;
  ctx.fillStyle = 'rgba(0, 243, 255, 0.14)';
  roundBox(fsBtnX, fsBtnY, fsBtnW, fsBtnH, 11);
  ctx.fill();
  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 2;
  roundBox(fsBtnX, fsBtnY, fsBtnW, fsBtnH, 11);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  fitText(isFs ? loc.exitFs : loc.enterFs, fsBtnX + fsBtnW / 2, fsBtnY + 24, fsBtnW - 14, 12, true);
  registerButton('settings-fs', fsBtnX, fsBtnY, fsBtnW, fsBtnH, () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  // 4. About the Game
  const aboutX = mx + 24;
  const aboutY = my + 276;
  const aboutW = mw - 48;
  const aboutH = Math.max(150, mh - (aboutY - my) - 18);

  ctx.fillStyle = 'rgba(7, 11, 22, 0.88)';
  roundBox(aboutX, aboutY, aboutW, aboutH, 14);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.8;
  roundBox(aboutX, aboutY, aboutW, aboutH, 14);
  ctx.stroke();

  const ch = getSelectedCharacter();
  const gun = getSelectedGun(currentDifficulty);
  const gunText = gun ? gun.name : 'None';
  const lvl = getCurrentLevel(currentDifficulty);
  const innerW = aboutW - 32;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffaa00';
  fitText(loc.aboutTitle, aboutX + 16, aboutY + 26, innerW, 14, true);

  ctx.fillStyle = '#e2e8f0';
  fitText(`Mode: ${currentDifficulty} (LVL ${lvl}/12) | Hero: ${ch.name} | Gun: ${gunText} | Lang: ${loc.languageLabel === 'LANGUAGE' ? gameLanguage : ''}`, aboutX + 16, aboutY + 52, innerW, 12, false);
  fitText(`Controls: ${controlMode === 'POINTER_LOCK' ? loc.lockMode : loc.freeMode} + WASD + LMB`, aboutX + 16, aboutY + 76, innerW, 12, false);
  fitText('Maker: Mahesh Sikdar (@MasterWorkoutPlanYT / @TechOrbitPlay)', aboutX + 16, aboutY + 100, innerW, 12, true);
  fitText('Ricochet Shield — Indie 2D Top-Down Shield & Gun Action Game.', aboutX + 16, aboutY + 124, innerW, 12, false);
}

function drawPauseIconButton() {
  const px = 22;
  const py = 96;
  const pw = 44;
  const ph = 42;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  roundBox(px, py, pw, ph, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  roundBox(px, py, pw, ph, 10);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  roundBox(px + 12, py + 10, 6, 22, 2);
  ctx.fill();
  roundBox(px + 26, py + 10, 6, 22, 2);
  ctx.fill();

  registerButton('btn-pause-toggle', px, py, pw, ph, () => {
    setPausedState(!gamePaused);
  });
}

function drawPauseModal() {
  if (!gamePaused || gameState !== 'PLAYING') return;

  ctx.fillStyle = 'rgba(4, 7, 15, 0.72)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const mw = Math.min(390, canvas.width - 48);
  const mh = 345;
  const mx = (canvas.width - mw) / 2;
  const my = (canvas.height - mh) / 2;

  ctx.fillStyle = 'rgba(24, 32, 46, 0.96)';
  roundBox(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  roundBox(mx, my, mw, mh, 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  fitText('PAUSED', canvas.width / 2, my + 48, mw - 80, 28, true);

  const xSize = 32;
  const xBtnX = mx + mw - xSize - 16;
  const xBtnY = my + 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  roundBox(xBtnX, xBtnY, xSize, xSize, 8);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  roundBox(xBtnX, xBtnY, xSize, xSize, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  fitText('✕', xBtnX + xSize / 2, xBtnY + 22, xSize - 6, 15, true);
  registerButton('pause-close-x', xBtnX, xBtnY, xSize, xSize, () => {
    setPausedState(false);
  });

  const btnW = mw - 64;
  const btnH = 54;
  const btnX = mx + 32;
  const startBtnY = my + 84;
  const gap = 16;

  ctx.fillStyle = 'rgba(45, 55, 72, 0.92)';
  roundBox(btnX, startBtnY, btnW, btnH, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  roundBox(btnX, startBtnY, btnW, btnH, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  fitText('✓   RESUME', canvas.width / 2, startBtnY + 34, btnW - 24, 18, true);
  registerButton('pause-resume', btnX, startBtnY, btnW, btnH, () => {
    setPausedState(false);
  });

  const rY = startBtnY + btnH + gap;
  ctx.fillStyle = 'rgba(45, 55, 72, 0.92)';
  roundBox(btnX, rY, btnW, btnH, 12);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  roundBox(btnX, rY, btnW, btnH, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  fitText('↻   RESTART', canvas.width / 2, rY + 34, btnW - 24, 18, true);
  registerButton('pause-restart', btnX, rY, btnW, btnH, () => {
    startGame(currentDifficulty);
  });

  const eY = rY + (btnH + gap) * 2;
  ctx.fillStyle = 'rgba(45, 55, 72, 0.92)';
  roundBox(btnX, eY, btnW, btnH, 12);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  roundBox(btnX, eY, btnW, btnH, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  fitText('✕   EXIT', canvas.width / 2, eY + 34, btnW - 24, 18, true);
  registerButton('pause-exit', btnX, eY, btnW, btnH, () => {
    gamePaused = false;
    releaseGamePointerLock();
    menuStep = 'TITLE';
    gameState = 'MENU';
  });

  ctx.textAlign = 'left';
}

function drawTopRightWallet(yCoins = 42, yDiamonds = 68) {
  const rightMargin = 40;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd43b';
  ctx.font = `bold 20px ${UI_FONT}`;
  ctx.fillText(`COINS: ${walletCoins}`, canvas.width - rightMargin, yCoins);

  const dText = `DIAMONDS: ${walletDiamonds}`;
  ctx.fillStyle = '#60a5fa';
  ctx.font = `bold 18px ${UI_FONT}`;
  ctx.fillText(dText, canvas.width - rightMargin, yDiamonds);
  const textW = ctx.measureText(dText).width;
  drawDiamondShape(canvas.width - rightMargin - textW - 14, yDiamonds - 6, 8);
  ctx.textAlign = 'left';
}

function drawStartupFlow() {
  uiButtons = [];

  const t = Date.now() * 0.00025;
  const bgX = ((Math.sin(t) + 1) * 0.5) * Math.max(0, WORLD_WIDTH - canvas.width);
  const bgY = ((Math.cos(t * 0.8) + 1) * 0.5) * Math.max(0, WORLD_HEIGHT - canvas.height);
  ctx.save();
  ctx.translate(-bgX, -bgY);
  ctx.drawImage(floorCanvas, 0, 0);
  obstacles.forEach((o) => drawContainer(o));
  ctx.restore();

  ctx.fillStyle = 'rgba(6, 10, 22, 0.68)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const loc = L();
  drawMenuSettingsButton();
  drawTopRightWallet(40, 66);

  if (menuStep === 'TITLE') {
    const cols = 4;
    const gap = 18;
    const totalW = Math.min(1160, canvas.width - 80);
    const cardW = Math.floor((totalW - gap * (cols - 1)) / cols);
    const cardH = Math.min(245, Math.max(195, canvas.height * 0.34));
    const startX = (canvas.width - totalW) / 2;
    const startY = 96;

    CHARACTERS.forEach((ch, idx) => {
      const x = startX + idx * (cardW + gap);
      const y = startY;

      ctx.fillStyle = 'rgba(11, 17, 34, 0.88)';
      roundBox(x, y, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = ch.accent;
      ctx.lineWidth = 2.5;
      roundBox(x, y, cardW, cardH, 16);
      ctx.stroke();

      const imgH = cardH - 56;
      const imgW = Math.min(cardW - 24, imgH);
      drawCharImg(ch.id, x + (cardW - imgW) / 2, y + 10, imgW, imgH, () => {
        ctx.fillStyle = ch.suit;
        roundBox(x + (cardW - imgW) / 2, y + 10, imgW, imgH, 12);
        ctx.fill();
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = ch.accent;
      fitText(`${ch.name} • ${ch.tag}`, x + cardW / 2, y + cardH - 16, cardW - 20, 15, true);
    });

    const titleY = startY + cardH + 54;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    fitText('RICOCHET SHIELD', canvas.width / 2, titleY, canvas.width - 80, 44, true);

    ctx.fillStyle = '#cbd5e1';
    fitText('4 HEROES • 3X12 LEVELS • DIFFICULTY GUNS • WASD + MOUSE + LMB', canvas.width / 2, titleY + 28, canvas.width - 80, 14, false);

    const playW = 210;
    const playH = 50;
    const playX = canvas.width / 2 - playW / 2 - 80;
    const playY = titleY + 48;

    ctx.fillStyle = 'rgba(0, 243, 255, 0.22)';
    roundBox(playX, playY, playW, playH, 14);
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2.5;
    roundBox(playX, playY, playW, playH, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 22px ${UI_FONT}`;
    ctx.fillText(loc.playBtn, playX + playW / 2, playY + 32);
    registerButton('btn-play', playX, playY, playW, playH, () => {
      menuStep = 'CHAR_SELECT';
    });

    const rstW = 135;
    const rstH = 50;
    const rstX = playX + playW + 18;
    ctx.fillStyle = 'rgba(255, 34, 85, 0.16)';
    roundBox(rstX, playY, rstW, rstH, 14);
    ctx.fill();
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 2;
    roundBox(rstX, playY, rstW, rstH, 14);
    ctx.stroke();
    ctx.fillStyle = '#ff8fa3';
    fitText(loc.resetSave, rstX + rstW / 2, playY + 30, rstW - 14, 13, true);
    registerButton('btn-reset', rstX, playY, rstW, rstH, resetSaveData);
  } else if (menuStep === 'CHAR_SELECT') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.fillText(loc.step1, canvas.width / 2, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 32px ${UI_FONT}`;
    ctx.fillText(loc.selectHero, canvas.width / 2, 90);

    const cols = 4;
    const gap = 18;
    const totalW = Math.min(1160, canvas.width - 80);
    const cardW = Math.floor((totalW - gap * (cols - 1)) / cols);
    const cardH = Math.min(340, canvas.height - 230);
    const startX = (canvas.width - totalW) / 2;
    const startY = 114;

    CHARACTERS.forEach((ch, idx) => {
      const x = startX + idx * (cardW + gap);
      const y = startY;
      const unlocked = unlockedCharIds.includes(ch.id);
      const equipped = selectedCharId === ch.id;
      const isDiamond = ch.currency === 'DIAMOND';
      const canAfford = isDiamond ? walletDiamonds >= ch.cost : walletCoins >= ch.cost;

      ctx.fillStyle = equipped ? 'rgba(0, 243, 255, 0.14)' : 'rgba(11, 17, 34, 0.88)';
      roundBox(x, y, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = equipped ? '#00f3ff' : unlocked ? ch.accent : '#475569';
      ctx.lineWidth = equipped ? 3 : 2;
      roundBox(x, y, cardW, cardH, 16);
      ctx.stroke();

      const imgSize = Math.min(118, cardW - 36, cardH - 175);
      const imgX = x + (cardW - imgSize) / 2;
      const imgY = y + 14;
      drawCharImg(ch.id, imgX, imgY, imgSize, imgSize, () => {
        ctx.fillStyle = ch.suit;
        roundBox(imgX, imgY, imgSize, imgSize, 12);
        ctx.fill();
      });

      if (!unlocked) {
        ctx.fillStyle = 'rgba(5, 8, 16, 0.52)';
        roundBox(imgX, imgY, imgSize, imgSize, 12);
        ctx.fill();
        ctx.fillStyle = isDiamond ? '#60a5fa' : '#fbbf24';
        ctx.textAlign = 'center';
        fitText(loc.locked, x + cardW / 2, imgY + imgSize / 2 + 4, imgSize - 10, 12, true);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = ch.accent;
      fitText(ch.name, x + cardW / 2, imgY + imgSize + 24, cardW - 20, 18, true);

      ctx.fillStyle = '#cbd5e1';
      fitText(ch.perk, x + cardW / 2, imgY + imgSize + 44, cardW - 22, 12, false);

      const bx = x + 16;
      const by = y + cardH - 48;
      const bw = cardW - 32;
      const bh = 36;

      let btnLabel = isDiamond ? `BUY • ${ch.cost} DIAMONDS` : `BUY • ${ch.cost} COINS`;
      let btnCol = canAfford ? (isDiamond ? '#60a5fa' : '#00ff88') : '#f59e0b';
      if (equipped) {
        btnLabel = loc.equipped;
        btnCol = '#00f3ff';
      } else if (unlocked) {
        btnLabel = loc.select;
        btnCol = '#a3e635';
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      roundBox(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.strokeStyle = btnCol;
      ctx.lineWidth = 2;
      roundBox(bx, by, bw, bh, 10);
      ctx.stroke();

      ctx.fillStyle = btnCol;
      fitText(btnLabel, bx + bw / 2, by + 23, bw - 12, 13, true);
      registerButton(`pick-char-${ch.id}`, bx, by, bw, bh, () => handleCharacterSelectOrBuy(ch));
    });

    const navY = startY + cardH + 22;
    const backW = 130;
    const nextW = 240;
    const navH = 44;
    const backX = canvas.width / 2 - (backW + nextW + 16) / 2;
    const nextX = backX + backW + 16;

    ctx.strokeStyle = '#94a3b8';
    roundBox(backX, navY, backW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold 14px ${UI_FONT}`;
    ctx.fillText(loc.backBtn, backX + backW / 2, navY + 27);
    registerButton('c-back', backX, navY, backW, navH, () => {
      menuStep = 'TITLE';
    });

    ctx.fillStyle = 'rgba(0, 243, 255, 0.18)';
    roundBox(nextX, navY, nextW, navH, 12);
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    roundBox(nextX, navY, nextW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    fitText(loc.nextDiff, nextX + nextW / 2, navY + 27, nextW - 16, 14, true);
    registerButton('c-next', nextX, navY, nextW, navH, () => {
      menuStep = 'DIFFICULTY';
    });
  } else if (menuStep === 'DIFFICULTY') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.fillText(loc.step2, canvas.width / 2, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 30px ${UI_FONT}`;
    ctx.fillText(loc.selectDiffLvl, canvas.width / 2, 84);

    const keysList = ['EASY', 'MEDIUM', 'HARD'];
    const gap = 20;
    const totalW = Math.min(1040, canvas.width - 80);
    const cardW = Math.floor((totalW - gap * 2) / 3);
    const cardH = 162;
    const startX = (canvas.width - totalW) / 2;
    const startY = 102;

    keysList.forEach((dk, i) => {
      const cfg = DIFFICULTIES[dk];
      const x = startX + i * (cardW + gap);
      const y = startY;
      const selected = currentDifficulty === dk;
      const maxUnl = unlockedLevelByDiff[dk] || 1;
      const selLvl = getCurrentLevel(dk);

      ctx.fillStyle = selected ? 'rgba(255, 255, 255, 0.13)' : 'rgba(11, 17, 34, 0.88)';
      roundBox(x, y, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = selected ? cfg.color : '#475569';
      ctx.lineWidth = selected ? 3 : 2;
      roundBox(x, y, cardW, cardH, 16);
      ctx.stroke();

      ctx.fillStyle = cfg.color;
      fitText(cfg.label, x + cardW / 2, y + 36, cardW - 20, 20, true);

      ctx.fillStyle = '#ffffff';
      fitText(`UNLOCKED: LVL ${maxUnl}/12 • PLAY LVL ${selLvl}`, x + cardW / 2, y + 66, cardW - 18, 12, true);

      ctx.fillStyle = '#cbd5e1';
      fitText(cfg.desc, x + cardW / 2, y + 92, cardW - 18, 11, false);

      if (selected) {
        ctx.fillStyle = cfg.color;
        fitText('ACTIVE MODE', x + cardW / 2, y + 126, cardW - 18, 12, true);
      }

      registerButton(`pick-diff-${dk}`, x, y, cardW, cardH, () => {
        currentDifficulty = dk;
      });
    });

    const lvlGridY = startY + cardH + 20;
    const activeMaxUnl = unlockedLevelByDiff[currentDifficulty] || 1;
    const activeSelLvl = getCurrentLevel(currentDifficulty);
    const activeTask = getCurrentLevelTask(currentDifficulty, activeSelLvl);

    const taskLabel = activeTask.isBossLevel
      ? activeTask.bossUnbeatable
        ? 'LVL 12: UNBEATABLE MONSTER + ENEMIES (1-HIT KILL)'
        : 'LVL 12: MONSTER (40 HP) + ENEMIES (1-HIT KILL)'
      : `TASK: KILL ${activeTask.killsNeeded} + DEFLECT ${activeTask.deflectsNeeded}`;

    ctx.fillStyle = '#ffffff';
    fitText(`${currentDifficulty} 12 LEVELS — ${taskLabel}`, canvas.width / 2, lvlGridY, totalW, 14, true);

    const lCols = 6;
    const lGap = 10;
    const lBtnW = Math.floor((totalW - lGap * (lCols - 1)) / lCols);
    const lBtnH = 38;
    const lStartY = lvlGridY + 14;

    for (let l = 1; l <= 12; l++) {
      const col = (l - 1) % lCols;
      const row = Math.floor((l - 1) / lCols);
      const lx = startX + col * (lBtnW + lGap);
      const ly = lStartY + row * (lBtnH + lGap);
      const isUnl = l <= activeMaxUnl;
      const isPick = l === activeSelLvl;

      ctx.fillStyle = !isUnl
        ? 'rgba(15, 23, 42, 0.55)'
        : isPick
        ? 'rgba(0, 243, 255, 0.22)'
        : 'rgba(15, 23, 42, 0.88)';
      roundBox(lx, ly, lBtnW, lBtnH, 9);
      ctx.fill();

      ctx.strokeStyle = !isUnl ? '#334155' : isPick ? '#00f3ff' : DIFFICULTIES[currentDifficulty].color;
      ctx.lineWidth = isPick ? 2.5 : 1.5;
      roundBox(lx, ly, lBtnW, lBtnH, 9);
      ctx.stroke();

      ctx.fillStyle = !isUnl ? '#64748b' : isPick ? '#ffffff' : '#e2e8f0';
      fitText(isUnl ? `LVL ${l}` : `🔒 LVL ${l}`, lx + lBtnW / 2, ly + 24, lBtnW - 8, 12, true);

      if (isUnl) {
        registerButton(`pick-lvl-${currentDifficulty}-${l}`, lx, ly, lBtnW, lBtnH, () => {
          selectedLevelByDiff[currentDifficulty] = l;
          saveProgress();
        });
      }
    }

    const navY = lStartY + lBtnH * 2 + lGap + 14;
    const backW = 130;
    const nextW = 260;
    const navH = 42;
    const backX = canvas.width / 2 - (backW + nextW + 16) / 2;
    const nextX = backX + backW + 16;

    ctx.strokeStyle = '#94a3b8';
    roundBox(backX, navY, backW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold 14px ${UI_FONT}`;
    ctx.fillText(loc.backBtn, backX + backW / 2, navY + 26);
    registerButton('d-back', backX, navY, backW, navH, () => {
      menuStep = 'CHAR_SELECT';
    });

    ctx.fillStyle = 'rgba(0, 243, 255, 0.18)';
    roundBox(nextX, navY, nextW, navH, 12);
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    roundBox(nextX, navY, nextW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    fitText(`NEXT: ${currentDifficulty} GUNS ▶`, nextX + nextW / 2, navY + 26, nextW - 16, 14, true);
    registerButton('d-next', nextX, navY, nextW, navH, () => {
      menuStep = 'GUN_SHOP';
    });
  } else if (menuStep === 'GUN_SHOP') {
    const gState = getDiffGunState(currentDifficulty);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.fillText(loc.step3, canvas.width / 2, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 28px ${UI_FONT}`;
    fitText(`${currentDifficulty} GUN MENU (LVL ${getCurrentLevel(currentDifficulty)}/12)`, canvas.width / 2, 84, canvas.width - 80, 28, true);

    const cols = 4;
    const gap = 14;
    const totalW = Math.min(1160, canvas.width - 80);
    const cardW = Math.floor((totalW - gap * (cols - 1)) / cols);
    const cardH = Math.min(168, Math.floor((canvas.height - 210) / 2));
    const startX = (canvas.width - totalW) / 2;
    const startY = 104;

    GUNS.forEach((gun, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);

      const unlocked = gState.unlocked.includes(gun.id);
      const equipped = gState.selected === gun.id;
      const isDiamond = gun.currency === 'DIAMOND';
      const canAfford = isDiamond ? walletDiamonds >= gun.cost : walletCoins >= gun.cost;

      ctx.fillStyle = equipped ? 'rgba(0, 243, 255, 0.14)' : 'rgba(11, 17, 34, 0.88)';
      roundBox(x, y, cardW, cardH, 14);
      ctx.fill();
      ctx.strokeStyle = equipped ? '#00f3ff' : unlocked ? gun.color : '#475569';
      ctx.lineWidth = equipped ? 2.8 : 1.8;
      roundBox(x, y, cardW, cardH, 14);
      ctx.stroke();

      drawGunIcon(gun, x + cardW / 2, y + 22);

      ctx.textAlign = 'center';
      ctx.fillStyle = gun.color;
      fitText(gun.name, x + cardW / 2, y + 46, cardW - 18, 15, true);

      ctx.fillStyle = '#cbd5e1';
      fitText(gun.desc, x + cardW / 2, y + 66, cardW - 18, 11, false);

      const bx = x + 12;
      const by = y + cardH - 40;
      const bw = cardW - 24;
      const bh = 30;

      let label = isDiamond ? `BUY • ${gun.cost} DIAMONDS` : `BUY • ${gun.cost} COINS`;
      let bCol = canAfford ? (isDiamond ? '#60a5fa' : '#00ff88') : '#f59e0b';
      if (equipped) {
        label = loc.equipped;
        bCol = '#00f3ff';
      } else if (unlocked) {
        label = loc.equipGun;
        bCol = '#a3e635';
      }

      ctx.strokeStyle = bCol;
      roundBox(bx, by, bw, bh, 9);
      ctx.stroke();
      ctx.fillStyle = bCol;
      fitText(label, bx + bw / 2, by + 19, bw - 10, 12, true);
      registerButton(`pick-gun-${currentDifficulty}-${gun.id}`, bx, by, bw, bh, () => handleGunSelectOrBuy(gun));
    });

    const navY = startY + cardH * 2 + gap + 18;
    const backW = 130;
    const startW = 240;
    const navH = 44;
    const backX = canvas.width / 2 - (backW + startW + 16) / 2;
    const startBtnX = backX + backW + 16;

    ctx.strokeStyle = '#94a3b8';
    roundBox(backX, navY, backW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold 14px ${UI_FONT}`;
    ctx.fillText(loc.backBtn, backX + backW / 2, navY + 27);
    registerButton('g-back', backX, navY, backW, navH, () => {
      menuStep = 'DIFFICULTY';
    });

    ctx.fillStyle = 'rgba(0, 255, 136, 0.2)';
    roundBox(startBtnX, navY, startW, navH, 12);
    ctx.fill();
    ctx.strokeStyle = '#00ff88';
    roundBox(startBtnX, navY, startW, navH, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    fitText(loc.startGame, startBtnX + startW / 2, navY + 27, startW - 16, 15, true);
    registerButton('g-start', startBtnX, navY, startW, navH, () => {
      startGame(currentDifficulty);
    });
  }

  if (statusBanner) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    fitText(statusBanner, canvas.width / 2, canvas.height - 20, canvas.width - 80, 14, true);
  }

  drawSettingsModal();
  ctx.textAlign = 'left';
}

function draw() {
  ctx.fillStyle = '#070710';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (gameState === 'MENU') {
    drawStartupFlow();
    return;
  }

  if (gameState === 'STORYBOARD') {
    drawLevelStoryboardScreen();
    return;
  }

  if (gameState === 'VICTORY_STORY') {
    drawMinecraftVictoryStoryboard();
    return;
  }

  uiButtons = [];

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  ctx.drawImage(floorCanvas, 0, 0);

  ctx.strokeStyle = '#00f3ff';
  ctx.lineWidth = 8;
  roundBox(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 16);
  ctx.stroke();

  obstacles.forEach((o) => drawContainer(o));

  diamondDrops.forEach((dm) => {
    const floatY = dm.y + Math.sin(dm.bob) * 3;
    drawDiamondShape(dm.x, floatY, dm.radius);
  });

  if (skills.pulseVisualAlpha > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${skills.pulseVisualAlpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(player.x, player.y, skills.pulseVisualRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  particles.forEach((p) => {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life / 32);
    roundBox(p.x - 2, p.y - 2, 4, 4, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  enemies.forEach((en) => {
    if (en.isBoss) drawBigMonster(en);
    else if (en.type === 'ZOMBIE') drawZombie(en);
    else drawTerrorist(en);
  });

  bullets.forEach((b) => {
    ctx.fillStyle = b.deflected ? b.color || '#00f3ff' : b.toxic ? '#66ff33' : '#ffaa00';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  drawMahiHelper(mahiAlly);
  drawHeroVigor(player);

  ctx.restore();

  drawPixelHealthBar(22, 18, player.hp, player.maxHp);
  drawPauseIconButton();
  drawLevelTaskHud();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 22px ${UI_FONT}`;
  ctx.fillText(`SCORE: ${score}`, canvas.width - 24, 40);

  ctx.fillStyle = '#ffd43b';
  ctx.font = `bold 17px ${UI_FONT}`;
  ctx.fillText(`COINS: ${walletCoins}`, canvas.width - 24, 66);

  const dText = `DIAMONDS: ${walletDiamonds}`;
  ctx.fillStyle = '#60a5fa';
  ctx.font = `bold 16px ${UI_FONT}`;
  ctx.fillText(dText, canvas.width - 24, 90);
  const dTextW = ctx.measureText(dText).width;
  drawDiamondShape(canvas.width - 24 - dTextW - 13, 84, 7);

  ctx.fillStyle = DIFFICULTIES[currentDifficulty].color;
  ctx.font = `bold 14px ${UI_FONT}`;
  ctx.fillText(`${currentDifficulty} LVL ${getCurrentLevel(currentDifficulty)}/12 | [LMB] Fire | [P] Pause`, canvas.width - 24, 114);
  ctx.textAlign = 'left';

  if (statusBanner) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f3ff';
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.fillText(statusBanner, canvas.width / 2, 98);
    ctx.textAlign = 'left';
  }

  drawMiniMap();

  if (gameState === 'GAMEOVER') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff0055';
    ctx.font = `bold 52px ${UI_FONT}`;
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 24px ${UI_FONT}`;
    ctx.fillText(`Final Score: ${score}  |  Coins: ${walletCoins}  |  Diamonds: ${walletDiamonds}`, canvas.width / 2, canvas.height / 2 + 18);
    ctx.fillStyle = '#00f3ff';
    ctx.font = `bold 18px ${UI_FONT}`;
    ctx.fillText("Press 'R' to Restart | Press 'M' for Startup Menu", canvas.width / 2, canvas.height / 2 + 64);
    ctx.textAlign = 'left';
  }

  drawPauseModal();
}

function gameLoop() {
  try {
    update();
    draw();
  } catch (err) {
    console.error('frame error:', err);
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();