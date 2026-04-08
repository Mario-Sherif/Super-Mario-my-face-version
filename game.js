const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game state
let gameState = {
  score: 0,
  lives: 3,
  coins: 0,
  gameOver: false,
  camera: { x: 0, y: 0 },
};

// Level dimensions (much wider than canvas for scrolling)
const LEVEL_WIDTH = 4000;
const LEVEL_HEIGHT = 400;

// Load images
let playerImg = new Image();
playerImg.src = "player.png";
playerImg.onerror = () => {
  // If image fails, we'll draw a rectangle instead
  console.log("Player image not found, using placeholder");
};

let duckImg = new Image();
duckImg.src = "duck.png";
duckImg.onerror = () => {
  console.log("Duck image not found, using placeholder");
};

let dragonImg = new Image();
dragonImg.crossOrigin = "anonymous"; // Help with transparency
dragonImg.src = "dragon.png";
dragonImg.onerror = () => {
  console.log("Dragon image not found, using placeholder");
};

// Sound handling (graceful fallback if files don't exist)
function playSound(src) {
  try {
    let sound = new Audio(src);
    sound.volume = 0.3;
    sound.play().catch(() => {});
  } catch (e) {}
}

// Player
let player = {
  x: 100,
  y: 200,
  width: 40,
  height: 50,
  dx: 0,
  dy: 0,
  speed: 5,
  jumpForce: -15,
  gravity: 0.8,
  onGround: false,
  facingRight: true,
  invulnerable: false,
  invulnerableTime: 0,
  powerState: "small", // "small", "big", "fire"
  baseHeight: 50,
  baseWidth: 40,
};

// Platforms
let platforms = [
  { x: 0, y: 350, width: 4000, height: 50 }, // Ground
  { x: 500, y: 280, width: 200, height: 20 },
  { x: 900, y: 220, width: 150, height: 20 },
  { x: 1200, y: 280, width: 200, height: 20 },
  { x: 1600, y: 180, width: 300, height: 20 },
  { x: 2100, y: 250, width: 200, height: 20 },
  { x: 2500, y: 200, width: 150, height: 20 },
  { x: 2800, y: 300, width: 200, height: 20 },
  { x: 3200, y: 150, width: 400, height: 20 },
  { x: 3700, y: 280, width: 200, height: 20 },
];

// Blocks (question blocks and bricks)
let blocks = [
  {
    x: 600,
    y: 240,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "mushroom",
  },
  {
    x: 640,
    y: 240,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "coin",
  },
  { x: 1000, y: 180, width: 40, height: 40, type: "brick", hit: false },
  { x: 1040, y: 180, width: 40, height: 40, type: "brick", hit: false },
  {
    x: 1300,
    y: 240,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "fire",
  },
  {
    x: 1700,
    y: 140,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "mushroom",
  },
  {
    x: 1740,
    y: 140,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "coin",
  },
  { x: 2200, y: 210, width: 40, height: 40, type: "brick", hit: false },
  {
    x: 2600,
    y: 160,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "fire",
  },
  {
    x: 3300,
    y: 110,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "mushroom",
  },
  {
    x: 3340,
    y: 110,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "coin",
  },
  {
    x: 3380,
    y: 110,
    width: 40,
    height: 40,
    type: "question",
    hit: false,
    powerUp: "fire",
  },
];

// Power-ups
let powerUps = [];

// Fireballs
let fireballs = [];

// Dragon Boss
let dragonBoss = {
  x: 3800,
  y: 200,
  width: 120,
  height: 100,
  health: 15,
  maxHealth: 15,
  active: false,
  direction: -1,
  speed: 1.5,
  attackTimer: 0,
  attackCooldown: 120, // frames between attacks
  fireBreaths: [],
  movePattern: 0, // 0 = moving, 1 = attacking
  moveTimer: 0,
  invulnerable: false,
  invulnerableTime: 0,
  defeated: false,
};

// Boss fire breath projectiles
let bossFireballs = [];

// Pipes
let pipes = [
  { x: 800, y: 300, width: 80, height: 50 },
  { x: 1500, y: 300, width: 80, height: 50 },
  { x: 2400, y: 300, width: 80, height: 50 },
  { x: 3000, y: 300, width: 80, height: 50 },
];

// Coins
let coins = [
  { x: 700, y: 200, width: 30, height: 30, collected: false },
  { x: 1100, y: 180, width: 30, height: 30, collected: false },
  { x: 1400, y: 140, width: 30, height: 30, collected: false },
  { x: 1800, y: 100, width: 30, height: 30, collected: false },
  { x: 2300, y: 170, width: 30, height: 30, collected: false },
  { x: 2700, y: 120, width: 30, height: 30, collected: false },
  { x: 3400, y: 70, width: 30, height: 30, collected: false },
];

// Enemies (Goombas)
let enemies = [
  {
    x: 400,
    y: 310,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: null,
  },
  {
    x: 600,
    y: 310,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: null,
  },
  {
    x: 950,
    y: 240,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 1,
  },
  {
    x: 1250,
    y: 240,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 3,
  },
  {
    x: 1650,
    y: 140,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 4,
  },
  {
    x: 2150,
    y: 210,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 5,
  },
  {
    x: 2650,
    y: 160,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 6,
  },
  {
    x: 3350,
    y: 110,
    width: 40,
    height: 40,
    direction: -1,
    speed: 2,
    dead: false,
    onPlatform: 8,
  },
];

// Input handling
let keys = {};

document.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if (e.code === "Space" || e.code === "ArrowUp") {
    if (player.onGround && !gameState.gameOver) {
      player.dy = player.jumpForce;
      player.onGround = false;
      playSound("jump.mp3");
    }
  }

  // Throw fireball (X key or Shift)
  if (
    (e.code === "KeyX" || e.code === "ShiftLeft" || e.code === "ShiftRight") &&
    !gameState.gameOver
  ) {
    if (player.powerState === "fire" && fireballs.length < 2) {
      throwFireball();
    }
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// Check collision between two rectangles
function checkRectCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// Get platform at position
function getPlatformAt(x, y, width, height) {
  for (let i = 0; i < platforms.length; i++) {
    let p = platforms[i];
    if (
      x + width > p.x &&
      x < p.x + p.width &&
      y + height >= p.y - 5 &&
      y + height <= p.y + 10
    ) {
      return { platform: p, index: i };
    }
  }
  return null;
}

// Update player
function updatePlayer() {
  if (gameState.gameOver) return;

  // Handle invulnerability
  if (player.invulnerable) {
    player.invulnerableTime--;
    if (player.invulnerableTime <= 0) {
      player.invulnerable = false;
    }
  }

  // Horizontal movement
  player.dx = 0;
  if (keys["ArrowRight"]) {
    player.dx = player.speed;
    player.facingRight = true;
  } else if (keys["ArrowLeft"]) {
    player.dx = -player.speed;
    player.facingRight = false;
  }

  player.x += player.dx;

  // Boundary check
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > LEVEL_WIDTH) {
    player.x = LEVEL_WIDTH - player.width;
  }

  // Gravity
  player.dy += player.gravity;
  player.y += player.dy;

  // Platform collision
  player.onGround = false;
  let platformCollision = getPlatformAt(
    player.x,
    player.y,
    player.width,
    player.height
  );

  if (platformCollision && player.dy >= 0) {
    player.y = platformCollision.platform.y - player.height;
    player.dy = 0;
    player.onGround = true;
  }

  // Fall off screen
  if (player.y > LEVEL_HEIGHT) {
    loseLife();
  }

  // Block collision from below
  for (let block of blocks) {
    if (block.hit) continue;

    if (
      player.x + player.width > block.x &&
      player.x < block.x + block.width &&
      player.y + player.height > block.y &&
      player.y + player.height < block.y + block.height + 10 &&
      player.dy > 0
    ) {
      hitBlock(block);
      player.dy = -5; // Bounce back
    }
  }

  // Pipe collision
  for (let pipe of pipes) {
    // Check collision with pipe body
    let pipeBodyCollision = checkRectCollision(player, pipe);

    // Check collision with pipe top cap (extends 10px on each side)
    let pipeCap = {
      x: pipe.x - 10,
      y: pipe.y,
      width: pipe.width + 20,
      height: 20,
    };
    let pipeCapCollision = checkRectCollision(player, pipeCap);

    if (pipeBodyCollision || pipeCapCollision) {
      // Check if player is landing on top of pipe (on the cap)
      let playerBottom = player.y + player.height;
      let pipeTop = pipe.y;

      // Check if player is horizontally over the pipe cap
      let onPipeCap =
        player.x + player.width > pipeCap.x &&
        player.x < pipeCap.x + pipeCap.width;

      // If player is falling and lands on top of pipe cap
      if (
        onPipeCap &&
        playerBottom >= pipeTop - 5 &&
        playerBottom <= pipeTop + 10 &&
        player.dy >= 0
      ) {
        player.y = pipeTop - player.height;
        player.dy = 0;
        player.onGround = true;
      } else if (pipeBodyCollision) {
        // Side collision with pipe body - push player out
        if (player.x < pipe.x + pipe.width / 2) {
          player.x = pipe.x - player.width;
        } else {
          player.x = pipe.x + pipe.width;
        }
      }
    }
  }
}

// Hit block
function hitBlock(block) {
  if (block.hit) return;

  block.hit = true;
  playSound("hit.mp3");

  if (block.type === "question" && block.powerUp) {
    // Spawn power-up
    spawnPowerUp(block.x, block.y - 40, block.powerUp);
    gameState.score += 100;
  } else if (block.type === "brick") {
    gameState.score += 50;
  }
}

// Spawn power-up
function spawnPowerUp(x, y, type) {
  powerUps.push({
    x: x,
    y: y,
    width: 30,
    height: 30,
    type: type, // "mushroom", "fire", "coin"
    dx: type === "mushroom" ? 2 : 0, // Mushroom moves, others don't
    dy: type === "coin" ? -8 : 0, // Coin bounces up
    collected: false,
    bounceTime: type === "coin" ? 30 : 0,
    maxBounce: type === "coin" ? 30 : 0,
  });

  if (type === "coin") {
    gameState.coins++;
    gameState.score += 200;
    playSound("coin.mp3");
  }
}

// Throw fireball
function throwFireball() {
  fireballs.push({
    x: player.facingRight ? player.x + player.width : player.x - 20,
    y: player.y + player.height / 2 - 10,
    width: 20,
    height: 20,
    dx: player.facingRight ? 8 : -8,
    active: true,
  });
  playSound("fireball.mp3");
}

// Update power-ups
function updatePowerUps() {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    let powerUp = powerUps[i];
    if (powerUp.collected) {
      powerUps.splice(i, 1);
      continue;
    }

    // Move mushroom
    if (powerUp.type === "mushroom") {
      powerUp.x += powerUp.dx;

      // Check platform collision
      let platformCollision = getPlatformAt(
        powerUp.x,
        powerUp.y,
        powerUp.width,
        powerUp.height
      );
      if (platformCollision && powerUp.dy >= 0) {
        powerUp.y = platformCollision.platform.y - powerUp.height;
        powerUp.dy = 0;
      } else {
        powerUp.dy += 0.8; // Gravity
        powerUp.y += powerUp.dy;
      }

      // Reverse direction at edges
      if (powerUp.x < 0 || powerUp.x + powerUp.width > LEVEL_WIDTH) {
        powerUp.dx *= -1;
      }

      // Check if falling off platform
      let onPlatform = getPlatformAt(
        powerUp.x,
        powerUp.y,
        powerUp.width,
        powerUp.height
      );
      if (!onPlatform && powerUp.dy === 0) {
        powerUp.dy = 0.1; // Start falling
      }
    }

    // Coin bounce animation
    if (powerUp.type === "coin") {
      powerUp.bounceTime--;
      if (powerUp.bounceTime > 0) {
        powerUp.y += powerUp.dy;
        powerUp.dy += 0.5;
      } else if (powerUp.bounceTime === 0) {
        powerUp.collected = true;
      }
    }

    // Check collision with player
    if (checkRectCollision(player, powerUp)) {
      collectPowerUp(powerUp);
      powerUp.collected = true;
    }
  }
}

// Collect power-up
function collectPowerUp(powerUp) {
  playSound("powerup.mp3");

  if (powerUp.type === "mushroom") {
    if (player.powerState === "small") {
      player.powerState = "big";
      player.height = player.baseHeight * 1.5;
      player.width = player.baseWidth * 1.2;
      player.y -= player.height - player.baseHeight; // Adjust position
    }
    gameState.score += 1000;
  } else if (powerUp.type === "fire") {
    player.powerState = "fire";
    if (player.height === player.baseHeight) {
      // If small, grow first
      player.height = player.baseHeight * 1.5;
      player.width = player.baseWidth * 1.2;
      player.y -= player.height - player.baseHeight;
    }
    gameState.score += 1000;
  }
}

// Update fireballs
function updateFireballs() {
  for (let i = fireballs.length - 1; i >= 0; i--) {
    let fireball = fireballs[i];
    if (!fireball.active) {
      fireballs.splice(i, 1);
      continue;
    }

    fireball.x += fireball.dx;

    // Check boundaries
    if (fireball.x < 0 || fireball.x > LEVEL_WIDTH) {
      fireballs.splice(i, 1);
      continue;
    }

    // Check collision with enemies
    for (let enemy of enemies) {
      if (enemy.dead) continue;
      if (checkRectCollision(fireball, enemy)) {
        enemy.dead = true;
        fireball.active = false;
        gameState.score += 200;
        playSound("hit.mp3");
        break;
      }
    }

    // Check collision with blocks
    for (let block of blocks) {
      if (checkRectCollision(fireball, block)) {
        fireball.active = false;
        break;
      }
    }

    // Check collision with pipes
    for (let pipe of pipes) {
      if (checkRectCollision(fireball, pipe)) {
        fireball.active = false;
        break;
      }
    }
  }
}

// Update enemies
function updateEnemies() {
  for (let enemy of enemies) {
    if (enemy.dead) continue;

    // Move enemy
    enemy.x += enemy.speed * enemy.direction;

    // Check platform boundaries
    let platform = null;
    if (enemy.onPlatform !== null) {
      platform = platforms[enemy.onPlatform];
      if (
        enemy.x < platform.x ||
        enemy.x + enemy.width > platform.x + platform.width
      ) {
        enemy.direction *= -1;
        enemy.x = Math.max(
          platform.x,
          Math.min(enemy.x, platform.x + platform.width - enemy.width)
        );
      }
    } else {
      // Ground enemy - check boundaries
      if (enemy.x < 0 || enemy.x + enemy.width > LEVEL_WIDTH) {
        enemy.direction *= -1;
      }

      // Check if still on ground
      let groundPlatform = getPlatformAt(
        enemy.x,
        enemy.y,
        enemy.width,
        enemy.height
      );
      if (!groundPlatform) {
        enemy.direction *= -1;
      }
    }

    // Enemy gravity
    let enemyPlatform = getPlatformAt(
      enemy.x,
      enemy.y,
      enemy.width,
      enemy.height
    );
    if (!enemyPlatform && enemy.onPlatform === null) {
      // Fall
      enemy.y += 5;
      if (enemy.y > LEVEL_HEIGHT) {
        enemy.dead = true;
      }
    } else if (enemyPlatform && enemy.onPlatform === null) {
      enemy.y = enemyPlatform.platform.y - enemy.height;
    }
  }
}

// Update dragon boss
function updateDragonBoss() {
  if (dragonBoss.defeated) return;

  // Activate boss when player gets close
  if (!dragonBoss.active && player.x > dragonBoss.x - 400) {
    dragonBoss.active = true;
    playSound("boss.mp3");
  }

  if (!dragonBoss.active) return;

  // Handle invulnerability
  if (dragonBoss.invulnerable) {
    dragonBoss.invulnerableTime--;
    if (dragonBoss.invulnerableTime <= 0) {
      dragonBoss.invulnerable = false;
    }
  }

  // Movement pattern
  dragonBoss.moveTimer++;

  // Move back and forth
  if (dragonBoss.movePattern === 0) {
    dragonBoss.x += dragonBoss.speed * dragonBoss.direction;

    // Bounce at boundaries
    if (dragonBoss.x < 3600 || dragonBoss.x > 3900) {
      dragonBoss.direction *= -1;
    }

    // Change to attack pattern after moving for a bit
    if (dragonBoss.moveTimer > 60) {
      dragonBoss.movePattern = 1;
      dragonBoss.moveTimer = 0;
    }
  } else {
    // Attack pattern - hover and shoot
    dragonBoss.moveTimer++;
    if (dragonBoss.moveTimer > 40) {
      dragonBoss.movePattern = 0;
      dragonBoss.moveTimer = 0;
    }
  }

  // Attack with fire breath
  dragonBoss.attackTimer++;
  if (
    dragonBoss.attackTimer >= dragonBoss.attackCooldown &&
    dragonBoss.movePattern === 1
  ) {
    dragonBoss.attackTimer = 0;
    shootFireBreath();
  }

  // Update boss fireballs
  for (let i = bossFireballs.length - 1; i >= 0; i--) {
    let fireball = bossFireballs[i];
    fireball.x += fireball.dx;
    fireball.y += fireball.dy;

    // Remove if off screen
    if (
      fireball.x < 0 ||
      fireball.x > LEVEL_WIDTH ||
      fireball.y > LEVEL_HEIGHT
    ) {
      bossFireballs.splice(i, 1);
      continue;
    }

    // Check collision with player
    if (checkRectCollision(player, fireball) && !player.invulnerable) {
      loseLife();
      bossFireballs.splice(i, 1);
    }
  }
}

// Shoot fire breath
function shootFireBreath() {
  // Calculate direction towards Mario
  let dx = player.x + player.width / 2 - (dragonBoss.x + dragonBoss.width / 2);
  let dy =
    player.y + player.height / 2 - (dragonBoss.y + dragonBoss.height / 2);
  let distance = Math.sqrt(dx * dx + dy * dy);

  // Normalize direction
  let dirX = dx / distance;
  let dirY = dy / distance;

  // Shoot multiple fireballs in a spread pattern aimed at Mario
  let spreadAngles = [-0.3, 0, 0.3]; // Three fireballs with slight spread

  for (let spreadAngle of spreadAngles) {
    // Rotate the direction vector by the spread angle
    let cos = Math.cos(spreadAngle);
    let sin = Math.sin(spreadAngle);
    let rotatedX = dirX * cos - dirY * sin;
    let rotatedY = dirX * sin + dirY * cos;

    bossFireballs.push({
      x: dragonBoss.x + dragonBoss.width / 2,
      y: dragonBoss.y + dragonBoss.height / 2,
      width: 25,
      height: 25,
      dx: rotatedX * 5, // Speed towards Mario
      dy: rotatedY * 5,
      active: true,
    });
  }

  playSound("fireball.mp3");
}

// Check collisions
function checkCollisions() {
  if (gameState.gameOver || player.invulnerable) return;

  // Enemy collisions
  for (let enemy of enemies) {
    if (enemy.dead) continue;

    if (checkRectCollision(player, enemy)) {
      // Check if player jumped on enemy
      if (
        player.dy > 0 &&
        player.y + player.height < enemy.y + enemy.height / 2
      ) {
        // Stomp enemy
        enemy.dead = true;
        player.dy = -10;
        gameState.score += 200;
        playSound("hit.mp3");
      } else {
        // Player hit by enemy
        loseLife();
      }
    }
  }

  // Dragon boss collision
  if (dragonBoss.active && !dragonBoss.defeated) {
    if (checkRectCollision(player, dragonBoss)) {
      // Check if player jumped on boss
      if (
        player.dy > 0 &&
        player.y + player.height < dragonBoss.y + dragonBoss.height / 2
      ) {
        // Hit boss from above
        if (!dragonBoss.invulnerable) {
          dragonBoss.health--;
          dragonBoss.invulnerable = true;
          dragonBoss.invulnerableTime = 30;
          player.dy = -12;
          gameState.score += 500;
          playSound("hit.mp3");

          if (dragonBoss.health <= 0) {
            dragonBoss.defeated = true;
            gameState.score += 10000;
            playSound("boss.mp3");
          }
        }
      } else {
        // Player hit by boss
        loseLife();
      }
    }
  }

  // Player fireballs hitting boss
  for (let i = fireballs.length - 1; i >= 0; i--) {
    let fireball = fireballs[i];
    if (!fireball.active) continue;

    if (
      dragonBoss.active &&
      !dragonBoss.defeated &&
      checkRectCollision(fireball, dragonBoss)
    ) {
      if (!dragonBoss.invulnerable) {
        dragonBoss.health--;
        dragonBoss.invulnerable = true;
        dragonBoss.invulnerableTime = 30;
        fireball.active = false;
        gameState.score += 500;
        playSound("hit.mp3");

        if (dragonBoss.health <= 0) {
          dragonBoss.defeated = true;
          gameState.score += 10000;
          playSound("boss.mp3");
        }
      }
    }
  }

  // Coin collisions
  for (let coin of coins) {
    if (coin.collected) continue;

    if (checkRectCollision(player, coin)) {
      coin.collected = true;
      gameState.coins++;
      gameState.score += 100;
      playSound("coin.mp3");
    }
  }
}

// Lose life
function loseLife() {
  if (player.invulnerable) return;

  // If big or fire, shrink to small
  if (player.powerState !== "small") {
    player.powerState = "small";
    let oldHeight = player.height;
    player.height = player.baseHeight;
    player.width = player.baseWidth;
    player.y += oldHeight - player.height; // Adjust position
    player.invulnerable = true;
    player.invulnerableTime = 120;
    playSound("hit.mp3");
    return;
  }

  gameState.lives--;
  player.invulnerable = true;
  player.invulnerableTime = 120; // 2 seconds at 60fps

  if (gameState.lives <= 0) {
    gameState.gameOver = true;
    playSound("gameover.mp3");
  } else {
    // Reset position and size
    player.x = 100;
    player.y = 200;
    player.dy = 0;
    player.powerState = "small";
    player.height = player.baseHeight;
    player.width = player.baseWidth;
    playSound("hit.mp3");
  }
}

// Update camera
function updateCamera() {
  // Camera follows player
  gameState.camera.x = player.x - canvas.width / 2;

  // Keep camera within level bounds
  if (gameState.camera.x < 0) gameState.camera.x = 0;
  if (gameState.camera.x > LEVEL_WIDTH - canvas.width) {
    gameState.camera.x = LEVEL_WIDTH - canvas.width;
  }
}

// Draw functions
function drawBlock(block) {
  if (block.hit && block.type === "brick") return;

  ctx.fillStyle = block.type === "question" ? "#FFD700" : "#8B4513";
  ctx.fillRect(
    block.x - gameState.camera.x,
    block.y,
    block.width,
    block.height
  );

  if (block.type === "question" && !block.hit) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "20px Arial";
    ctx.fillText("?", block.x - gameState.camera.x + 12, block.y + 28);
  }

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    block.x - gameState.camera.x,
    block.y,
    block.width,
    block.height
  );
}

function drawPipe(pipe) {
  ctx.fillStyle = "#00AA00";
  ctx.fillRect(pipe.x - gameState.camera.x, pipe.y, pipe.width, pipe.height);

  // Top cap
  ctx.fillRect(pipe.x - gameState.camera.x - 10, pipe.y, pipe.width + 20, 20);

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.strokeRect(pipe.x - gameState.camera.x, pipe.y, pipe.width, pipe.height);
  ctx.strokeRect(pipe.x - gameState.camera.x - 10, pipe.y, pipe.width + 20, 20);
}

function drawCoin(coin) {
  if (coin.collected) return;

  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(
    coin.x - gameState.camera.x + coin.width / 2,
    coin.y + coin.height / 2,
    coin.width / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.strokeStyle = "#FFA500";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Shine
  ctx.fillStyle = "#FFFF99";
  ctx.beginPath();
  ctx.arc(
    coin.x - gameState.camera.x + coin.width / 2 - 5,
    coin.y + coin.height / 2 - 5,
    5,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function drawEnemy(enemy) {
  if (enemy.dead) return;

  // Draw Goomba (brown circle with eyes)
  ctx.fillStyle = "#8B4513";
  ctx.beginPath();
  ctx.ellipse(
    enemy.x - gameState.camera.x + enemy.width / 2,
    enemy.y + enemy.height / 2,
    enemy.width / 2,
    enemy.height / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(enemy.x - gameState.camera.x + 12, enemy.y + 15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(enemy.x - gameState.camera.x + 28, enemy.y + 15, 4, 0, Math.PI * 2);
  ctx.fill();

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPowerUp(powerUp) {
  if (powerUp.collected) return;

  let x = powerUp.x - gameState.camera.x;
  let y = powerUp.y;

  if (powerUp.type === "mushroom") {
    // Draw red mushroom with white spots
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(x, y + 10, powerUp.width, powerUp.height - 10);

    // Cap
    ctx.beginPath();
    ctx.arc(x + powerUp.width / 2, y + 10, powerUp.width / 2, 0, Math.PI, true);
    ctx.fill();

    // White spots
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x + 8, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 22, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();

    // Stem
    ctx.fillStyle = "#F5DEB3";
    ctx.fillRect(x + 10, y + 15, 10, 15);
  } else if (powerUp.type === "fire") {
    // Draw fire flower
    ctx.fillStyle = "#FF6B00";
    ctx.beginPath();
    ctx.arc(
      x + powerUp.width / 2,
      y + powerUp.height / 2,
      powerUp.width / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Petals
    ctx.fillStyle = "#FFD700";
    for (let i = 0; i < 4; i++) {
      let angle = (i * Math.PI * 2) / 4;
      ctx.beginPath();
      ctx.ellipse(
        x + powerUp.width / 2 + Math.cos(angle) * 8,
        y + powerUp.height / 2 + Math.sin(angle) * 8,
        6,
        10,
        angle,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Center
    ctx.fillStyle = "#FF0000";
    ctx.beginPath();
    ctx.arc(x + powerUp.width / 2, y + powerUp.height / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (powerUp.type === "coin") {
    // Draw spinning coin
    drawCoin(powerUp);
  }

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, powerUp.width, powerUp.height);
}

function drawFireball(fireball) {
  if (!fireball.active) return;

  let x = fireball.x - gameState.camera.x;
  let y = fireball.y;

  // Draw fireball (orange circle with flames)
  ctx.fillStyle = "#FF4500";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Inner flame
  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 3,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Flame effect
  ctx.fillStyle = "#FF0000";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 4,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBossFireball(fireball) {
  if (!fireball.active) return;

  let x = fireball.x - gameState.camera.x;
  let y = fireball.y;

  // Draw larger, more menacing fireball
  ctx.fillStyle = "#8B0000";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "#FF4500";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 2.5,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(
    x + fireball.width / 2,
    y + fireball.height / 2,
    fireball.width / 3,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawDragonBoss() {
  if (!dragonBoss.active || dragonBoss.defeated) return;

  // Flash effect when invulnerable
  if (
    dragonBoss.invulnerable &&
    Math.floor(dragonBoss.invulnerableTime / 3) % 2 === 0
  ) {
    return;
  }

  let x = dragonBoss.x - gameState.camera.x;
  let y = dragonBoss.y;

  // Draw dragon image if loaded, otherwise use placeholder
  if (dragonImg.complete && dragonImg.naturalWidth > 0) {
    // Determine if dragon should face left (towards Mario)
    let facingLeft = player.x < dragonBoss.x;

    ctx.save();
    if (facingLeft) {
      // Flip horizontally to face left
      ctx.scale(-1, 1);
      ctx.drawImage(
        dragonImg,
        -(x + dragonBoss.width),
        y,
        dragonBoss.width,
        dragonBoss.height
      );
    } else {
      // Face right (normal)
      ctx.drawImage(dragonImg, x, y, dragonBoss.width, dragonBoss.height);
    }
    ctx.restore();

    // Draw fire breath effect when attacking (from dragon's mouth)
    if (dragonBoss.movePattern === 1 && dragonBoss.attackTimer < 20) {
      let mouthX = facingLeft ? x - 20 : x + dragonBoss.width;
      let mouthY = y + dragonBoss.height / 2;

      // Draw flame effect
      ctx.fillStyle = "#FF4500";
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF0000";
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Fallback placeholder if image not loaded
    ctx.fillStyle = "#8B0000";
    ctx.fillRect(x, y + 30, dragonBoss.width, dragonBoss.height - 30);

    ctx.fillStyle = "#DC143C";
    ctx.beginPath();
    ctx.ellipse(x + 20, y + 20, 25, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw fire breath effect when attacking
    if (dragonBoss.movePattern === 1 && dragonBoss.attackTimer < 20) {
      ctx.fillStyle = "#FF4500";
      ctx.beginPath();
      ctx.arc(x - 10, y + 30, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.arc(x - 10, y + 30, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#000";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, dragonBoss.width, dragonBoss.height);
  }

  // Draw health bar
  let barWidth = 200;
  let barHeight = 20;
  let barX = canvas.width / 2 - barWidth / 2;
  let barY = 20;

  // Background
  ctx.fillStyle = "#333";
  ctx.fillRect(barX, barY, barWidth, barHeight);

  // Health
  let healthPercent = dragonBoss.health / dragonBoss.maxHealth;
  ctx.fillStyle =
    healthPercent > 0.5
      ? "#00FF00"
      : healthPercent > 0.25
      ? "#FFFF00"
      : "#FF0000";
  ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

  // Border
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barWidth, barHeight);

  // Health text
  ctx.fillStyle = "#FFF";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText(
    `BOSS: ${dragonBoss.health}/${dragonBoss.maxHealth}`,
    canvas.width / 2,
    barY + 15
  );
  ctx.textAlign = "left";
}

function drawPlayer() {
  // Draw player with invulnerability flash
  if (
    player.invulnerable &&
    Math.floor(player.invulnerableTime / 5) % 2 === 0
  ) {
    return; // Flash effect
  }

  let color = "#FF0000"; // Red for small/big
  if (player.powerState === "fire") {
    color = "#FF6B00"; // Orange for fire
  }

  if (playerImg.complete && playerImg.naturalWidth > 0) {
    ctx.save();
    if (!player.facingRight) {
      ctx.scale(-1, 1);
      ctx.drawImage(
        playerImg,
        -(player.x - gameState.camera.x + player.width),
        player.y,
        player.width,
        player.height
      );
    } else {
      ctx.drawImage(
        playerImg,
        player.x - gameState.camera.x,
        player.y,
        player.width,
        player.height
      );
    }
    ctx.restore();
  } else {
    // Placeholder rectangle with size based on power state
    ctx.fillStyle = color;
    ctx.fillRect(
      player.x - gameState.camera.x,
      player.y,
      player.width,
      player.height
    );

    // Face
    ctx.fillStyle = "#000";
    ctx.fillRect(
      player.x - gameState.camera.x + player.width / 4,
      player.y + player.height / 4,
      player.width / 2,
      player.height / 2
    );

    // If fire state, add fire effect
    if (player.powerState === "fire") {
      ctx.fillStyle = "#FFD700";
      ctx.fillRect(
        player.x - gameState.camera.x + player.width / 3,
        player.y - 5,
        player.width / 3,
        5
      );
    }
  }
}

// Main draw function
function draw() {
  // Sky background
  ctx.fillStyle = "#87CEEB";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Clouds
  ctx.fillStyle = "#FFFFFF";
  for (let i = 0; i < 5; i++) {
    let cloudX =
      ((i * 800 + gameState.camera.x * 0.3) % (LEVEL_WIDTH + 200)) - 100;
    ctx.beginPath();
    ctx.arc(cloudX, 50, 30, 0, Math.PI * 2);
    ctx.arc(cloudX + 30, 50, 35, 0, Math.PI * 2);
    ctx.arc(cloudX + 60, 50, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw platforms
  ctx.fillStyle = "#4a7a2d";
  for (let platform of platforms) {
    ctx.fillRect(
      platform.x - gameState.camera.x,
      platform.y,
      platform.width,
      platform.height
    );

    // Grass on top
    ctx.fillStyle = "#6B8E23";
    ctx.fillRect(
      platform.x - gameState.camera.x,
      platform.y,
      platform.width,
      5
    );
    ctx.fillStyle = "#4a7a2d";
  }

  // Draw pipes
  for (let pipe of pipes) {
    drawPipe(pipe);
  }

  // Draw blocks
  for (let block of blocks) {
    drawBlock(block);
  }

  // Draw coins
  for (let coin of coins) {
    drawCoin(coin);
  }

  // Draw power-ups
  for (let powerUp of powerUps) {
    drawPowerUp(powerUp);
  }

  // Draw fireballs
  for (let fireball of fireballs) {
    drawFireball(fireball);
  }

  // Draw boss fireballs
  for (let fireball of bossFireballs) {
    drawBossFireball(fireball);
  }

  // Draw enemies
  for (let enemy of enemies) {
    drawEnemy(enemy);
  }

  // Draw dragon boss
  drawDragonBoss();

  // Draw player
  drawPlayer();

  // Draw UI
  ctx.fillStyle = "#000";
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${gameState.score}`, 10, 30);
  ctx.fillText(`Coins: ${gameState.coins}`, 10, 60);
  ctx.fillText(`Lives: ${gameState.lives}`, 10, 90);
  ctx.fillText(`Power: ${player.powerState.toUpperCase()}`, 10, 120);
  if (player.powerState === "fire") {
    ctx.fillText("Press X to throw fireball", 10, 150);
  }

  // Victory message
  if (dragonBoss.defeated) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#FFD700";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("VICTORY!", canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "24px Arial";
    ctx.fillText(
      `Final Score: ${gameState.score}`,
      canvas.width / 2,
      canvas.height / 2 + 20
    );
    ctx.fillText(
      "Press R to Restart",
      canvas.width / 2,
      canvas.height / 2 + 60
    );

    ctx.textAlign = "left";
  }

  // Game over screen
  if (gameState.gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

    ctx.font = "24px Arial";
    ctx.fillText(
      `Final Score: ${gameState.score}`,
      canvas.width / 2,
      canvas.height / 2 + 30
    );
    ctx.fillText(
      "Press R to Restart",
      canvas.width / 2,
      canvas.height / 2 + 70
    );

    ctx.textAlign = "left";
  }
}

// Game loop
function gameLoop() {
  if (!gameState.gameOver) {
    updatePlayer();
    updateEnemies();
    updatePowerUps();
    updateFireballs();
    updateDragonBoss();
    checkCollisions();
    updateCamera();
  }

  draw();
  requestAnimationFrame(gameLoop);
}

// Restart game
document.addEventListener("keydown", (e) => {
  if (e.code === "KeyR" && gameState.gameOver) {
    location.reload();
  }
});

// Start game
gameLoop();