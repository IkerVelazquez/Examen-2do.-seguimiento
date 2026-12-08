const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Performance optimization: disable image smoothing
ctx.imageSmoothingEnabled = false;

// Game variables
let player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 35,
    height: 35,
    health: 100,
    damage: 25,
    fireRate: 500, // milliseconds between shots
    lastShot: 0
};

let zombies = [];
let bullets = [];
let activeBullets = []; // Optimized tracking
let humans = [];
let score = 0;
let zombiesKilled = 0;
let level = 0;
let pendingLevel = 1;
let gameState = 'menu';
let gameRunning = false;
let levelPaused = false;
let weaponUpgrade = false; // Track if showing weapon upgrade screen
let upgradePrevDamage = null;
let upgradeNextDamage = null;
let levelStartTime = 0;
let pauseDuration = 3000; // 3 second pause between levels

let zombieSpawnRate = 1000; // milliseconds
let lastSpawn = 0;
let zombieSpeed = 1;
let zombieHealth = 25; // Lowered initial health (1-2 clicks)
let totalZombiesToSpawn = 10;
let zombiesSpawned = 0;
let enemyDamage = 10;
let levelMessage = "";
let lastUIUpdate = 0;
const uiUpdateInterval = 100;
const debris = [];
const debrisCount = 20;
let damagePopups = [];
let floatingTexts = [];
let activeDamagePopups = []; // Optimized tracking
const popupLifetime = 1000; // milliseconds
let cameraShake = 0;
let cameraShakeDecay = 0.9; // qué tan rápido se disipa
let shakeAngle = 0;
let bloodEffects = [];
let powerUps = [];
let activeEffects = [];
let screenFlash = {
    active: false,
    color: "white",
    alpha: 0
};
let slowMultiplier = 1;

let killCombo = 0;
let lastKillTime = 0;
const comboWindow = 400; // 0.4 segundos

// Object pooling for bullets
const bulletPool = [];
const bulletPoolSize = 200;
function createBulletPool() {
    for (let i = 0; i < bulletPoolSize; i++) {
        bulletPool.push({
            x: 0, y: 0, dx: 0, dy: 0, damage: 0, active: false
        });
    }
}
createBulletPool();

const menuScreen = document.getElementById('menuScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreText = document.getElementById('finalScoreText');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const resetButton = document.getElementById('resetButton');
const scoreValue = document.getElementById('scoreValue');
const killedValue = document.getElementById('killedValue');
const levelValue = document.getElementById('levelValue');
const healthValue = document.getElementById('healthValue');
const damageValue = document.getElementById('damageValue');
const remainingValue = document.getElementById('remainingValue');
const enemyDamageValue = document.getElementById('enemyDamageValue');

const bgMusic = new Audio("resources/music.mp3");
bgMusic.loop = true;
const shootSound = new Audio("resources/shoot.mp3");
const zombieHitSound = new Audio("resources/zombie_kill.mp3");
const zombieDeadSound = new Audio("resources/zombie_dead.wav");
const gameOverSound = new Audio("resources/game_over.mp3");
const startGameSound = new Audio("resources/start_game.mp3");
const upgradeSound = new Audio("resources/upgrade.mp3");
const gunUpgradeSound = new Audio("resources/gun_upgrade.mp3");
const shotgunSound = new Audio("resources/shotgun_sound.mp3");
const zombieLaughSound = new Audio("resources/zombie_laugh.mp3");
const freezeSound = new Audio("resources/freeze.mp3");
const descendingSound = new Audio("resources/descending.mp3");
const nukeSound = new Audio("resources/anikillation.mp3");
const doubleDamageSound = new Audio("resources/twox_damage.mp3");
const double_killSound = new Audio("resources/double_kill.mp3");
const triple_killSound = new Audio("resources/triple_kill.mp3");
const over_killSound = new Audio("resources/overkill.mp3");
const killtacularSound = new Audio("resources/killtacular.mp3");
const killtrocitySound = new Audio("resources/killtrocity.mp3");
const killtastropheSound = new Audio("resources/killtastrophe.mp3");
const killpocalypseSound = new Audio("resources/killpocalypse.mp3");
const killionaireSound = new Audio("resources/killionaire.mp3");
const legendSound = new Audio("resources/legend.mp3");

// Sound pool for efficient sound playback
const soundPool = {
    shoot: [],
    zombieHit: [],
    zombieDead: [],
    gunUpgrade: [],
    shotgun: [],
    zombieLaugh: [],
    freeze: [],
    descending: [],
    nuke: [],
    doubleDamage: [],
    doubleKill: [],
    tripleKill: [],
    overKill: [],
    killtacular: [],
    killtrocity: [],
    killtastrophe: [],
    killpocalypse: [],
    killionaire: [],
    legend: [],
    poolSize: 10
};


function initSoundPool() {
    for (let i = 0; i < soundPool.poolSize; i++) {
        const shootClone = shootSound.cloneNode();
        const hitClone = zombieHitSound.cloneNode();
        const deadClone = zombieDeadSound.cloneNode();
        const gunUpgradeClone = gunUpgradeSound.cloneNode();
        const shotgunClone = shotgunSound.cloneNode();
        const zombieLaughClone = zombieLaughSound.cloneNode();
        const freezeClone = freezeSound.cloneNode();
        const descendingClone = descendingSound.cloneNode();
        const nukeClone = nukeSound.cloneNode();
        const doubleDamageClone = doubleDamageSound.cloneNode();
        const doubleKillClone = double_killSound.cloneNode();
        const tripleKillClone = triple_killSound.cloneNode();
        const overKillClone = over_killSound.cloneNode();
        const killtacularClone = killtacularSound.cloneNode();
        const killtrocityClone = killtrocitySound.cloneNode();
        const killtastropheClone = killtastropheSound.cloneNode();
        const killpocalypseClone = killpocalypseSound.cloneNode();
        const killionaireClone = killionaireSound.cloneNode();
        const legendClone = legendSound.cloneNode();
        soundPool.shoot.push(shootClone);
        soundPool.zombieHit.push(hitClone);
        soundPool.zombieDead.push(deadClone);
        soundPool.gunUpgrade.push(gunUpgradeClone);
        soundPool.shotgun.push(shotgunClone);
        soundPool.zombieLaugh.push(zombieLaughClone);
        soundPool.freeze.push(freezeClone);
        soundPool.descending.push(descendingClone);
        soundPool.nuke.push(nukeClone);
        soundPool.doubleDamage.push(doubleDamageClone);
        soundPool.doubleKill.push(doubleKillClone);
        soundPool.tripleKill.push(tripleKillClone);
        soundPool.overKill.push(overKillClone);
        soundPool.killtacular.push(killtacularClone);
        soundPool.killtrocity.push(killtrocityClone);
        soundPool.killtastrophe.push(killtastropheClone);
        soundPool.killpocalypse.push(killpocalypseClone);
        soundPool.killionaire.push(killionaireClone);
        soundPool.legend.push(legendClone);
        
    }
}
initSoundPool();

function playSound(soundType) {
    if (soundType === 'shoot') {
        const sound = soundPool.shoot.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.shoot.push(sound);
        }
    } else if (soundType === 'zombieHit') {
        const sound = soundPool.zombieHit.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.zombieHit.push(sound);
        }
    } else if (soundType === 'zombieDead') {
        const sound = soundPool.zombieDead.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.zombieDead.push(sound);
        }
    } else if (soundType === 'gunUpgrade') {
        const sound = soundPool.gunUpgrade.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.gunUpgrade.push(sound);
        }
    } else if (soundType === 'shotgun') {
        const sound = soundPool.shotgun.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.shotgun.push(sound);
        }
    } else if (soundType === 'zombieLaugh') {
        const sound = soundPool.zombieLaugh.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.zombieLaugh.push(sound);
        }
    }

    else if (soundType === 'freeze') {
        const sound = soundPool.freeze.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.freeze.push(sound);
        }
    }
    else if (soundType === 'descending') {
        const sound = soundPool.descending.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.descending.push(sound);
        }
    }
    else if (soundType === 'nuke') {
        const sound = soundPool.nuke.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.nuke.push(sound);
        }
    }
    else if (soundType === 'doubleDamage') {
        const sound = soundPool.doubleDamage.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
                soundPool.doubleDamage.push(sound);
        }
    }
    else if (soundType === 'doubleKill') {
        const sound = soundPool.doubleKill.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.doubleKill.push(sound);
            }
    }
    else if (soundType === 'tripleKill') {
        const sound = soundPool.tripleKill.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.tripleKill.push(sound);
        }
    }
    else if (soundType === 'overKill') {
        const sound = soundPool.overKill.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.overKill.push(sound);
        }
    }
    else if (soundType === 'killtacular') {
        const sound = soundPool.killtacular.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.killtacular.push(sound);
        }
    }
    else if (soundType === 'killtrocity') {
        const sound = soundPool.killtrocity.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.killtrocity.push(sound);
        }
    }
    else if (soundType === 'killtastrophe') {
        const sound = soundPool.killtastrophe.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.killtastrophe.push(sound);
        }
    }
    else if (soundType === 'killpocalypse') {
        const sound = soundPool.killpocalypse.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.killpocalypse.push(sound);
        }
    }
    else if (soundType === 'killionaire') {
        const sound = soundPool.killionaire.shift();  
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.killionaire.push(sound);
        }
    }
    else if (soundType === 'legend') {
        const sound = soundPool.legend.shift();
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
            soundPool.legend.push(sound);
        }
    }
}

    



const playerImg = new Image();
playerImg.src = "resources/player.png";

const zombieNormalImg = new Image();
zombieNormalImg.src = "resources/zombie_normal.png";

const zombieTankImg = new Image();
zombieTankImg.src = "resources/zombie_tank.png";

const zombieSuperTankImg = new Image();
zombieSuperTankImg.src = "resources/zombie_super_tank.png";

const zombieFastImg = new Image();
zombieFastImg.src = "resources/zombie_fast.png";

const humanImg = new Image();
humanImg.src = "resources/human.png";

const sightImg = new Image();
sightImg.src = "resources/sight.png";

const bgImg = new Image();
bgImg.src = "resources/background.png";

const bloodImg = new Image();
bloodImg.src = "resources/blood.png";

const bloodCols = 6;
const bloodRows = 6;
const totalFrames = bloodCols * bloodRows; // 36

for (let i = 0; i < debrisCount; i++) {
    debris.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height
    });
}

startButton.addEventListener('click', () => {
    startGame();
    startGameSound.play();
});

restartButton.addEventListener('click', () => {
    startGame();
    startGameSound.play();
});

resetButton.addEventListener('click', () => {
    startGame();
    startGameSound.play();
});

function triggerFlash(color) {
    screenFlash.active = true;
    screenFlash.color = color;
    screenFlash.alpha = 0.6; // intensidad
}

function activatePowerUp(type) {
    const duration = 5000; // 5 segundos

    activeEffects.push({
        type: type,
        endTime: Date.now() + duration
    });

    // 🔥 EFECTOS
    if (type === "slow") {
        slowMultiplier = 0.5;
        triggerFlash("blue");
        addFloatingText("TIEMPO LENTO ", "#00BFFF");
        playSound('freeze');
        playSound('descending');
    }

    if (type === "damage") {
        player.damage *= 2;
        triggerFlash("red");
        addFloatingText("DAÑO x2", "#FF4444");
        playSound('doubleDamage');
    }

    if (type === "fireRate") {
        player.fireRate *= 0.5;
        triggerFlash("green");
        addFloatingText("DISPARO RÁPIDO", "#FFFF00");
        playSound('gunUpgrade');
    }

    if (type === "heal") {
        player.health = Math.min(100, player.health + 20);
        triggerFlash("green");
        addFloatingText("CURACIÓN +20", "#00FF00");
    }

    if (type === "nuke") {
        zombies = [];
        triggerFlash("white");
        addFloatingText("LIMPIEZA TOTAL", "#FF00FF");
        playSound('nuke');
    }
}

function spawnBloodEffect(x, y) {
    bloodEffects.push({
        x: x,
        y: y,
        frame: 0,
        size: 60
    });
}

function startGame() {
    menuScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    resetGame();
    gameState = 'playing';
    pendingLevel = 1;
    levelPaused = true;
    levelStartTime = Date.now();
    bgMusic.currentTime = 0; // reinicia
    bgMusic.play();
}

function resetGame() {
    score = 0;
    zombiesKilled = 0;
    level = 0;
    player.health = 100;
    player.damage = 25;
    player.fireRate = 500;
    zombieSpawnRate = 1000;
    lastSpawn = 0;
    zombieSpeed = 1;
    zombieHealth = 25;
    totalZombiesToSpawn = 10;
    zombiesSpawned = 0;
    zombies = [];
    activeBullets = [];
    bulletPool.forEach(b => b.active = false); // Reset all bullets
    humans = [];
    damagePopups = [];
    weaponUpgrade = false;
    levelPaused = false;
    gameRunning = true;
    updateUI();
}

function addCameraShake(intensity) {
    cameraShake = Math.min(cameraShake + intensity, 10);
    shakeAngle = Math.random() * Math.PI * 2; // 👈 solo cambia cuando hay impacto
}

function initializeLevel(levelNumber) {
    const lifeIncrease = 1 + (levelNumber * 0.18);
    const speedIncrease = 1 + (levelNumber * 0.08);
    const damageIncrease = 1 + (Math.floor(levelNumber / 2) * 0.1);

    zombieHealth = Math.floor(25 * lifeIncrease);
    zombieSpeed = 1 * speedIncrease;
    enemyDamage = Math.floor(10 * damageIncrease);

    totalZombiesToSpawn = 10 + (levelNumber * 2);

    zombies = [];
    bullets = [];
    humans = [];
    zombiesSpawned = 0;
    lastSpawn = 0;

    // 🎯 MENSAJE DINÁMICO
    const messages = [
        "AUMENTO DE VIDA ENEMIGA",
        "AUMENTO DE VELOCIDAD ENEMIGA",
        "AUMENTO DE DAÑO ENEMIGO"
    ];

        if (levelNumber === 4) {
            levelMessage = "¡CUIDADO, NO DISPARES A CIVILES!";
        }
        else if (levelNumber % 3 === 1) {
            levelMessage = "AUMENTO DE VIDA ENEMIGA";
        } else if (levelNumber % 3 === 2) {
            levelMessage = "AUMENTO DE VELOCIDAD ENEMIGA";
        } else {
            levelMessage = "AUMENTO DE DAÑO ENEMIGO";
        }
}

function addFloatingText(text, color = "#00FF00", offsetY = 0, intensity = 1) {
    floatingTexts.push({
        text: text,
        x: canvas.width / 2,
        y: canvas.height / 2 - 100 + offsetY,
        color: color,
        intensity: intensity,
        startTime: Date.now()
    });
}

function drawWaveText(text, x, y, amplitude = 5, speed = 0.004) {
    const time = Date.now();

    ctx.textAlign = "center";

    let offsetX = 0;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        const charWidth = ctx.measureText(char).width;

        const offsetY = Math.sin(time * speed + i * 0.4) * amplitude;

        ctx.fillText(
            char,
            x - (ctx.measureText(text).width / 2) + offsetX,
            y + offsetY
        );

        offsetX += charWidth;
    }
}

function setPendingLevel(levelNumber) {
    pendingLevel = levelNumber;
    levelPaused = true;
    levelStartTime = Date.now();
}

function activatePendingLevel() {
    if (weaponUpgrade) {
        if (upgradeNextDamage !== null) {
            player.damage = upgradeNextDamage;
        } else {
            player.damage = Math.floor(player.damage * 1.13);
        }
        player.fireRate = Math.max(100, player.fireRate - 50);
        weaponUpgrade = false;
        upgradePrevDamage = null;
        upgradeNextDamage = null;
    }
    if (pendingLevel !== null) {
        level = pendingLevel;
        pendingLevel = null;
        player.damage = Math.floor(player.damage * 1.0);

        if (level % 2 === 0) {
            player.fireRate = Math.max(100, player.fireRate - 30);
        }

        initializeLevel(level);
    }
}

function endGame() {
    gameState = 'gameover';
    gameRunning = false;
    bgMusic.pause();
    gameOverSound.play();
    finalScoreText.textContent = `Puntuación: ${score} - Nivel: ${level}`;
    gameOverScreen.classList.remove('hidden');
}

function addDamagePopup(damage) {
    // Use simpler approach - push directly
    damagePopups.push({
        x: player.x,
        y: player.y,
        damage: damage,
        startTime: Date.now()
    });
}

function updateDamagePopups() {
    const now = Date.now();
    let activeCount = 0;
    
    for (let i = damagePopups.length - 1; i >= 0; i--) {
        const popup = damagePopups[i];
        const age = now - popup.startTime;
        
        if (age >= popupLifetime) {
            damagePopups.splice(i, 1);
        } else {
            popup.y -= 1; // Move up
            activeCount++;
        }
    }
    
    activeDamagePopups = damagePopups.slice(); // Keep reference
}

function drawDamagePopups() {
    const now = Date.now();
    ctx.fillStyle = '#FF0000';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    
    for (let i = 0; i < damagePopups.length; i++) {
        const popup = damagePopups[i];
        const age = now - popup.startTime;
        const alpha = 1 - (age / popupLifetime);
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillText(`-${popup.damage}`, popup.x, popup.y);
        ctx.restore();
    }
}

function updateUI() {
    scoreValue.textContent = score;
    killedValue.textContent = zombiesKilled;
    levelValue.textContent = Math.max(1, level);
    healthValue.textContent = Math.max(0, player.health);
    damageValue.textContent = player.damage;
    const remaining = zombies.length + Math.max(0, totalZombiesToSpawn - zombiesSpawned);
    remainingValue.textContent = remaining;
    enemyDamageValue.textContent = enemyDamage;
}

// Level configuration - zombies get 5% faster and 5% stronger each level
const levelConfig = {
    1: { count: 10, speedMultiplier: 1.0, healthMultiplier: 1.0 },
    2: { count: 15, speedMultiplier: 1.05, healthMultiplier: 1.05 },
    3: { count: 20, speedMultiplier: 1.1025, healthMultiplier: 1.1025 },
    4: { count: 10, speedMultiplier: 1.1576, healthMultiplier: 1.1576 },
    5: { count: 15, speedMultiplier: 1.2155, healthMultiplier: 1.2155 },
    6: { count: 20, speedMultiplier: 1.2763, healthMultiplier: 1.2763 },
    7: { count: 10, speedMultiplier: 1.3401, healthMultiplier: 1.3401 },
    8: { count: 15, speedMultiplier: 1.4071, healthMultiplier: 1.4071 },
    9: { count: 20, speedMultiplier: 1.4775, healthMultiplier: 1.4775 }
};

// Upgrade thresholds
const upgrades = [
    { score: 100, damage: 50, fireRate: 400 },
    { score: 300, damage: 75, fireRate: 300 },
    { score: 600, damage: 100, fireRate: 200 },
    { score: 1000, damage: 150, fireRate: 150 }
];

// Mouse handling
let mouse = { x: 0, y: 0 };
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('click', (e) => {
    if (gameState !== 'playing' || levelPaused || !gameRunning) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    shoot(mouse.x, mouse.y);
});

// Shoot function
function shoot(targetX, targetY) {
    
    const now = Date.now();
    if (now - player.lastShot < player.fireRate) return;

    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    playSound('shoot');
    // Use object pool
    let bullet = bulletPool.find(b => !b.active);
    if (!bullet) {
        bullet = { x: 0, y: 0, dx: 0, dy: 0, damage: 0, active: false };
        bulletPool.push(bullet);
    }
    
    bullet.x = player.x;
    bullet.y = player.y;
    bullet.dx = (dx / distance) * 10;
    bullet.dy = (dy / distance) * 10;
    bullet.damage = player.damage;
    bullet.active = true;
    
    activeBullets.push(bullet);
    player.lastShot = now;
}

function getRandomPowerUp() {

    if (Math.random() > 0.5) return null;

    const rand = Math.random();

    if (rand < 0.05) return "heal";       // 5%
    if (rand < 0.15) return "nuke";       // 10%
    if (rand < 0.35) return "damage";     // 20%
    if (rand < 0.65) return "fireRate";   // 30%
    return "slow";                        // 35%
}

// Zombie class
class Zombie {
    constructor() {
        this.type = this.getRandomType();

        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.width = 40;
        this.height = 40;

        // 🔥 CONFIGURACIÓN SEGÚN TIPO
        if (this.type === "tank") {
            this.baseHealth = zombieHealth * 7.0;
            this.speed = zombieSpeed * 0.6;
            this.image = zombieTankImg;
        } else if (this.type === "superTank") {
            this.baseHealth = zombieHealth * 17.0;
            this.speed = zombieSpeed * 0.23;
            this.image = zombieSuperTankImg; 
            this.width = 60;   // El doble de grande
            this.height = 60;
        } 
        else if (this.type === "fast") {
            this.baseHealth = zombieHealth * 0.5;
            this.speed = zombieSpeed * 1.8;
            this.image = zombieFastImg;
        } 
        else {
            this.baseHealth = zombieHealth;
            this.speed = zombieSpeed;
            this.image = zombieNormalImg;
        }
        this.health = this.baseHealth;
    }

    // 🎯 Probabilidades según nivel
    getRandomType() {
    const rand = Math.random();

    if (level < 3) {
        // Niveles 1-2: solo normales
        return "normal";
    } 
    else if (level < 5) {
        // Niveles 3-4: normales (70%), fast (30%)
        return rand < 0.7 ? "normal" : "fast";
    } 
    else if (level < 7) {
        // Niveles 5-6: normales (60%), fast (25%), tank (15%)
        if (rand < 0.6) return "normal";
        if (rand < 0.85) return "fast";
        return "tank";
    } 
    else {
        // Niveles 7+: normales (40%), fast (35%), tank (15%), superTank (10%)
        if (rand < 0.44) return "normal";
        if (rand < 0.79) return "fast";
        if (rand < 0.94) return "tank";
        return "superTank";
    }
    }

    update() {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.x += (dx / distance) * this.speed * slowMultiplier;
            this.y += (dy / distance) * this.speed * slowMultiplier;
        }

        this.x = Math.max(0, Math.min(canvas.width - this.width, this.x));
        this.y = Math.max(-20, Math.min(canvas.height - this.height, this.y));
    }

    draw() {
    // Dibujar imagen base
    ctx.drawImage(this.image || zombieImg, this.x, this.y, this.width, this.height);
    
    // 🔥 Aplicar "modulate" (tint)
    if (this.tint) {
        ctx.save();

        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = this.tint;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.restore();
    }

    // ❤️ Barra de vida
    const healthPercent = this.health / this.baseHealth;
    ctx.fillStyle = healthPercent > 0.66 ? 'lime' : healthPercent > 0.33 ? 'yellow' : 'red';
    ctx.fillRect(this.x, this.y - 5, healthPercent * this.width, 3);
}
}

class Human {
    constructor() {
    this.width = 35;
    this.height = 35;
    this.speed = zombieSpeed * 0.9;

    const sideOffset = 150 + Math.random() * 100; // distancia lateral

    if (Math.random() < 0.5) {
        // izquierda
        this.x = player.x - sideOffset;
    } else {
        // derecha
        this.x = player.x + sideOffset;
    }

    // Clamp para que no se salgan del canvas
    this.x = Math.max(20, Math.min(canvas.width - 20, this.x));

    this.y = canvas.height + 20;
    }

    update() {
        // Move up (opposite of zombies)
        this.y -= this.speed;
    }

    draw() {
        ctx.drawImage(humanImg, this.x, this.y, this.width, this.height);
    }
}

// Update game logic - OPTIMIZED
function update() {
    if (gameState !== 'playing' || !gameRunning) return;

    cameraShake *= cameraShakeDecay;

    if (cameraShake < 0.1) {
        cameraShake = 0;
    }
    // Handle level pause
    if (levelPaused) {
        const elapsed = Date.now() - levelStartTime;
        if (elapsed > pauseDuration) {
            levelPaused = false;
            activatePendingLevel();
        }
        return;
    }

    const now = Date.now();
    // 🔥 CONTROL DE EFECTOS ACTIVOS
    for (let i = activeEffects.length - 1; i >= 0; i--) {
        const effect = activeEffects[i];

        if (now > effect.endTime) {

            if (effect.type === "slow") {
                slowMultiplier = 1;
            }

            if (effect.type === "damage") {
                player.damage /= 2;
            }

            if (effect.type === "fireRate") {
                player.fireRate *= 2;
            }

            activeEffects.splice(i, 1);
        }
    }

    // Spawn zombies based on level
    if (now - lastSpawn > zombieSpawnRate && zombiesSpawned < totalZombiesToSpawn) {
        const spawnCount = Math.floor(Math.random() * 2) + 1; // 1-2 zombies
        for (let i = 0; i < spawnCount && zombiesSpawned < totalZombiesToSpawn; i++) {
            zombies.push(new Zombie());
            zombiesSpawned++;
        }
        lastSpawn = now;
    }

    if (level >= 5 && humans.length < 3 && Math.random() < 0.005) {
        humans.push(new Human());
    }

    // Update humans
    for (let i = humans.length - 1; i >= 0; i--) {
        humans[i].update();
        // Remove off-screen humans
        if (humans[i].y + humans[i].height < 0) {
            // 💚 RECOMPENSA
            player.health += 5;
            score += 50;
            addFloatingText("HUMANO SALVADO +5 DE VIDA", "#00FF00");
            humans.splice(i, 1);
        }

    }

    updateDamagePopups();
    updateFloatingTexts();

    // Update bullets - OPTIMIZED
    for (let i = activeBullets.length - 1; i >= 0; i--) {
        const bullet = activeBullets[i];
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;
        
        if (bullet.x <= 0 || bullet.x >= canvas.width || bullet.y <= 0 || bullet.y >= canvas.height) {
            bullet.active = false;
            activeBullets.splice(i, 1);
        }
    }

    // Update zombies
    for (let i = 0; i < zombies.length; i++) {
        zombies[i].update();
    }

    // COMBINED COLLISION DETECTION - Much more efficient
    for (let bIdx = activeBullets.length - 1; bIdx >= 0; bIdx--) {
        const bullet = activeBullets[bIdx];
        let bulletHit = false;

        // Check collision with humans
        for (let hIdx = humans.length - 1; hIdx >= 0; hIdx--) {
            const human = humans[hIdx];
            if (bullet.x > human.x && bullet.x < human.x + human.width &&
                bullet.y > human.y && bullet.y < human.y + human.height) {
                humans.splice(hIdx, 1);
                score -= 50;
                player.health -= 5;
                addDamagePopup(5);
                bullet.active = false;
                bulletHit = true;
                break;
            }
        }

        if (bulletHit) {
            activeBullets.splice(bIdx, 1);
            if (player.health <= 0) {
                endGame();
                return;
            }
            continue;
        }

        // Check collision with zombies
        for (let zIdx = zombies.length - 1; zIdx >= 0; zIdx--) {
            const zombie = zombies[zIdx];
            if (bullet.x > zombie.x && bullet.x < zombie.x + zombie.width &&
                bullet.y > zombie.y && bullet.y < zombie.y + zombie.height) {
                zombie.health -= bullet.damage;
                bullet.active = false;
                bulletHit = true;

                if (zombie.health <= 0) {
                    zombies.splice(zIdx, 1);
                    score += 10;
                    zombiesKilled += 1;
                    addCameraShake(3);
                    playSound('zombieHit');
                    spawnBloodEffect(zombie.x + zombie.width / 2, zombie.y + zombie.height / 2);
                    
                    // 25% chance to play zombie death sound
                    if (Math.random() < 0.25) {
                        playSound('zombieDead');
                    }

                    if (Math.random() < 0.25) { // 25% probabilidad
                        const type = getRandomPowerUp();
                        if (type) {
                            activatePowerUp(type);
                        }
                    }

                    const now = Date.now();

                    let dynamicWindow = comboWindow + (killCombo * 100);

                    if (now - lastKillTime <= dynamicWindow) {
                        killCombo++;
                    } else {
                        killCombo = 1;
                    }

                    lastKillTime = now;
                    handleCombo(killCombo);

                    
                    checkUpgrades();
                }
                activeBullets.splice(bIdx, 1);
                break;
            }
        }
    }

    if (!gameRunning) return;

    // Check level complete
    if (zombiesSpawned === totalZombiesToSpawn && zombies.length === 0) {
        levelComplete();
    }

    // Check zombie-player collision - OPTIMIZED
    const playerLeft = player.x - player.width / 2;
    const playerRight = player.x + player.width / 2;
    const playerTop = player.y - player.height / 2;
    const playerBottom = player.y + player.height / 2;

    for (let i = zombies.length - 1; i >= 0; i--) {
        const zombie = zombies[i];
        if (zombie.x < playerRight && zombie.x + zombie.width > playerLeft &&
            zombie.y < playerBottom && zombie.y + zombie.height > playerTop) {
            player.health -= enemyDamage;
            zombies.splice(i, 1);
            addDamagePopup(enemyDamage);
            if (player.health <= 0) {
                endGame();
                return;
            }
        }
    }

    // UI update throttling
    if (now - lastUIUpdate > uiUpdateInterval) {
        updateUI();
        lastUIUpdate = now;
    }
}

function handleCombo(combo) {
    if (combo === 2) {
        addFloatingText("DOUBLE KILL", "#00BFFF", -30);
        score += 25;
        playSound('doubleKill');
    } 
    else if (combo === 3) {
        addFloatingText("TRIPLE KILL", "#00FF7F", -30);
        score += 50;
        playSound('tripleKill');

    } 
    else if (combo === 4) {
        addFloatingText("OVERKILL", "#ADFF2F", -30);
        score += 100;
        playSound('overKill');
    } 
    else if (combo >= 10) {
        addFloatingText("LEGEND ", "#FF0000", -30);
        score += 5000;
        playSound('legend');
    }
    else if (combo >= 9) {
        addFloatingText("KILLIONAIRE ", "#FF2400", -30);
        score += 1500;
        playSound('killionaire');
    }
    else if (combo >= 8) {
        addFloatingText("KILLPOCALYPSE ", "#FF4500", -30);
        score += 1000;
        playSound('killpocalypse');
    }
    else if (combo >= 7) {
        addFloatingText("KILLTASTROPHE ", "#FF8C00", -30);
        score += 500;
        playSound('killtastrophe');
    }
    else if (combo >= 6) {
        addFloatingText("KILLTROCITY ", "#FFA500", -30);
        score += 400;
        playSound('killtrocity');
    }
    else if (combo >= 5) {
        addFloatingText("KILLTACULAR ", "#FFD700", -30);
        score += 200;
        playSound('killtacular');
    }
}

function updateFloatingTexts() {
    const now = Date.now();

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const txt = floatingTexts[i];
        const age = now - txt.startTime;

        if (age > 1500) {
            floatingTexts.splice(i, 1);
        } else {
            txt.y -= 0.5; // sube lentamente
        }
    }
}

// Level complete - show message and pause
function levelComplete() {
    weaponUpgrade = (level % 3 === 0);
    if (weaponUpgrade) {
        upgradePrevDamage = player.damage;
        upgradeNextDamage = Math.floor(player.damage * 1.13);
        playSound('gunUpgrade');
        playSound('shotgun');
    } else {
        playSound('zombieLaugh');
    }
    pendingLevel = level + 1;
    levelPaused = true;
    levelStartTime = Date.now();
}


// Check for upgrades
function checkUpgrades() {
    upgrades.forEach(upgrade => {
        if (score >= upgrade.score && player.damage < upgrade.damage) {
            player.damage = upgrade.damage;
            player.fireRate = upgrade.fireRate;
        }
    });
}

// Draw apocalyptic background
function drawBackground() {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

    // Draw static debris
    ctx.fillStyle = '#4a4a4a';
    debris.forEach(dot => {
        ctx.fillRect(dot.x, dot.y, 2, 2);
    });
}

// Draw function - OPTIMIZED
function draw() {
    drawBackground();
    ctx.save();

    let shakeAngle = Math.random() * Math.PI * 2;

    const shakeX = Math.cos(shakeAngle) * cameraShake;
    const shakeY = Math.sin(shakeAngle) * cameraShake;

    ctx.translate(shakeX, shakeY);

    for (let i = bloodEffects.length - 1; i >= 0; i--) {
        const b = bloodEffects[i];

        const frameWidth = bloodImg.width / bloodCols;
        const frameHeight = bloodImg.height / bloodRows;

        // 🔥 calcular fila y columna
        const col = Math.floor(b.frame) % bloodCols;
        const row = Math.floor(b.frame / bloodCols);

        ctx.drawImage(
            bloodImg,
            col * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            b.x - b.size / 2,
            b.y - b.size / 2,
            b.size,
            b.size
    );

    b.frame += 1.0; // velocidad animación

    if (b.frame >= totalFrames) {
        bloodEffects.splice(i, 1);
    }
}

    // Draw player
    const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(angle);
    ctx.drawImage(playerImg, -player.width / 2, -player.height / 2, player.width, player.height);
    ctx.restore();

    // Draw damage popups
    drawDamagePopups();

    // Draw humans
    for (let i = 0; i < humans.length; i++) {
        humans[i].draw();
    }

    // Draw zombies
    for (let i = 0; i < zombies.length; i++) {
        zombies[i].draw();
    }

    // Draw bullets - BATCH RENDERING
    ctx.fillStyle = 'yellow';
    for (let i = 0; i < activeBullets.length; i++) {
        const bullet = activeBullets[i];
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawFloatingTexts();

    // Draw level pause screen
    if (levelPaused) {
        const displayLevel = pendingLevel || level;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = 'center';
       
        if (weaponUpgrade && level > 0) {
            const prevDamage = upgradePrevDamage !== null ? upgradePrevDamage : Math.floor(player.damage / 1.13);
            const nextDamage = upgradeNextDamage !== null ? upgradeNextDamage : Math.floor(player.damage * 1.13);
            ctx.fillStyle = '#FF6B00';
            ctx.font = 'bold 60px Arial';
            drawWaveText('MEJORA DE ARMA', canvas.width/2, canvas.height/2 - 50);
            ctx.fillStyle = '#FFD700';
            ctx.font = '30px Arial';
            ctx.fillText(`DAÑO DE ARMA: ${prevDamage} → ${nextDamage}`, canvas.width/2, canvas.height/2 + 20);
            ctx.fillStyle = 'white';
            ctx.font = '20px Arial';
            ctx.fillText(levelMessage, canvas.width/2, canvas.height/2 + 80);
        } else if (level === 0) {
            ctx.fillStyle = 'yellow';
            ctx.font = 'bold 50px Arial';
            drawWaveText('¡PREPÁRATE!', canvas.width/2, canvas.height/2 - 40);
            ctx.font = '30px Arial';
            ctx.fillText(`NIVEL ${displayLevel}`, canvas.width/2, canvas.height/2 + 30);
            ctx.fillText(levelMessage, canvas.width/2, canvas.height/2 + 80);
        } else {
            ctx.fillStyle = '#00FF00';
            ctx.font = 'bold 40px Arial';
            drawWaveText('¡NIVEL COMPLETADO!', canvas.width/2, canvas.height/2 - 40);
            ctx.fillStyle = 'yellow';
            ctx.font = '30px Arial';
            ctx.fillText(`INICIANDO NIVEL ${displayLevel}`, canvas.width/2, canvas.height/2 + 30);
            ctx.fillText(levelMessage, canvas.width/2, canvas.height/2 + 80);
        }
        ctx.textAlign = 'left';
    }

    if (!gameRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'red';
        ctx.font = 'bold 50px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.fillText(`Puntuación Final: ${score}`, canvas.width/2, canvas.height/2 + 50);
        ctx.fillText(`Nivel Final: ${level - 1}`, canvas.width/2, canvas.height/2 + 90);
        ctx.textAlign = 'left';

        ctx.restore();
    }
}

function drawFloatingTexts() {
    const now = Date.now();

    ctx.textAlign = "center";
    ctx.font = "bold 28px Arial";

    floatingTexts.forEach(txt => {
        const age = now - txt.startTime;
        const alpha = 1 - (age / 1500);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = txt.color;
        ctx.shadowBlur = 20;
        ctx.fillStyle = txt.color;

        ctx.fillText(txt.text, txt.x, txt.y);

         // 🔥 CAPA EXTERIOR (glow grande)
        ctx.font = "bold 32px Arial";
        ctx.shadowColor = txt.color;
        ctx.shadowBlur = 30;
        ctx.fillStyle = txt.color;
        ctx.fillText(txt.text, txt.x, txt.y);

        // 🔥 CAPA INTERNA (más intensa)
        ctx.shadowBlur = 10;
        ctx.fillText(txt.text, txt.x, txt.y);

        // ✨ NÚCLEO BLANCO (efecto pro)
        ctx.shadowBlur = 0;
        ctx.fillStyle = "white";
        ctx.fillText(txt.text, txt.x, txt.y);
        // FLASH DE PANTALLA
        if (screenFlash.active) {
            ctx.save();
            ctx.globalAlpha = screenFlash.alpha;
            ctx.fillStyle = screenFlash.color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();

            // Fade out
            screenFlash.alpha *= 0.85;

            if (screenFlash.alpha < 0.05) {
                screenFlash.active = false;
            }
        }
        ctx.restore();
    });

    ctx.textAlign = "left";
    ctx.restore();
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
levelPaused = true;
levelStartTime = Date.now();
gameLoop();