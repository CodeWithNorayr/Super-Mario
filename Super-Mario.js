document.addEventListener("DOMContentLoaded", () => {

  // =========================
  // ELEMENTS
  // =========================

  const game = document.getElementById("game");
  const mario = document.getElementById("mario");

  const scoreDisplay = document.querySelector(".score");
  const levelDisplay = document.querySelector(".level");
  const livesDisplay = document.querySelector(".lives");

  // =========================
  // GAME VARIABLES
  // =========================

  let score = 0;
  let level = 1;
  let lives = 3;

  let marioLeft = 100;
  let marioBottom = 80;

  let velocityY = 0;
  let isJumping = false;

  const gravity = 0.8;
  const jumpPower = 15;

  const moveSpeed = 6;
  const worldSpeed = 4;

  const gameWidth = 900;
  const floorHeight = 80;

  let worldOffset = 0;

  const keys = {};

  const platforms = [];
  const enemies = [];
  const coins = [];
  const pipes = [];

  // =========================
  // UPDATE UI
  // =========================

  function updateUI() {

    scoreDisplay.textContent = score;
    levelDisplay.textContent = level;
    livesDisplay.textContent = lives;
  }

  // =========================
  // COLLISION
  // =========================

  function isColliding(a, b) {

    return (
      a.left < b.left + b.width &&
      a.left + a.width > b.left &&
      a.bottom < b.bottom + b.height &&
      a.bottom + a.height > b.bottom
    );
  }

  // =========================
  // CLASSES
  // =========================

  class Platform {

    constructor(x, y, width = 120) {

      this.left = x;
      this.bottom = y;

      this.width = width;
      this.height = 25;

      this.visual = document.createElement("div");

      this.visual.classList.add("platform");

      this.visual.style.width = this.width + "px";
      this.visual.style.left = this.left + "px";
      this.visual.style.bottom = this.bottom + "px";

      game.appendChild(this.visual);
    }

    draw() {

      this.visual.style.left = this.left + "px";
    }
  }

  class Coin {

    constructor(x, y) {

      this.left = x;
      this.bottom = y;

      this.width = 30;
      this.height = 30;

      this.collected = false;

      this.visual = document.createElement("div");

      this.visual.classList.add("coin");

      this.visual.style.left = this.left + "px";
      this.visual.style.bottom = this.bottom + "px";

      game.appendChild(this.visual);
    }

    draw() {

      this.visual.style.left = this.left + "px";
    }
  }

  class Enemy {

    constructor(x, y) {

      this.left = x;
      this.bottom = y;

      this.width = 40;
      this.height = 40;

      this.startX = x;

      this.direction = 1;

      this.visual = document.createElement("div");

      this.visual.classList.add("enemy");

      this.visual.style.left = this.left + "px";
      this.visual.style.bottom = this.bottom + "px";

      game.appendChild(this.visual);
    }

    move() {

      this.left += this.direction * 1.5;

      if (this.left > this.startX + 50) {
        this.direction = -1;
      }

      if (this.left < this.startX - 50) {
        this.direction = 1;
      }

      this.draw();
    }

    draw() {

      this.visual.style.left = this.left + "px";
    }
  }

  class Pipe {

    constructor(x) {

      this.left = x;
      this.bottom = floorHeight;

      this.width = 70;
      this.height = 90;

      this.visual = document.createElement("div");

      this.visual.classList.add("pipe");

      this.visual.style.left = this.left + "px";
      this.visual.style.bottom = this.bottom + "px";

      game.appendChild(this.visual);
    }

    draw() {

      this.visual.style.left = this.left + "px";
    }
  }

  // =========================
  // LEVEL GENERATION
  // =========================

  let nextX = 300;

  function generatePlatform() {

    const randomGap = 140 + Math.random() * 120;

    const randomHeight =
      120 + Math.random() * 150;

    nextX += randomGap;

    const platform = new Platform(
      nextX,
      randomHeight
    );

    platforms.push(platform);

    // COIN

    if (Math.random() > 0.3) {

      const coin = new Coin(
        platform.left + 40,
        platform.bottom + 50
      );

      coins.push(coin);
    }

    // ENEMY

    if (Math.random() > 0.55) {

      const enemy = new Enemy(
        platform.left + 30,
        platform.bottom + 25
      );

      enemies.push(enemy);
    }

    // PIPE

    if (Math.random() > 0.7) {

      const pipe = new Pipe(
        platform.left + 40
      );

      pipes.push(pipe);
    }
  }

  // Initial world

  for (let i = 0; i < 12; i++) {

    generatePlatform();
  }

  // =========================
  // CONTROLS
  // =========================

  document.addEventListener("keydown", e => {

    keys[e.key] = true;

    if (
      (e.key === "ArrowUp" ||
       e.key === " ") &&
      !isJumping
    ) {

      velocityY = jumpPower;

      isJumping = true;
    }
  });

  document.addEventListener("keyup", e => {

    keys[e.key] = false;
  });

  // =========================
  // DAMAGE
  // =========================

  let invincible = false;

  function takeDamage() {

    if (invincible) return;

    invincible = true;

    lives--;

    updateUI();

    mario.style.opacity = "0.5";

    marioLeft = 100;
    marioBottom = floorHeight;

    setTimeout(() => {

      mario.style.opacity = "1";

      invincible = false;

    }, 1200);

    if (lives <= 0) {

      alert("GAME OVER");

      location.reload();
    }
  }

  // =========================
  // GAME LOOP
  // =========================

  function update() {

    // =========================
    // LEFT / RIGHT
    // =========================

    if (keys["ArrowLeft"]) {

      marioLeft -= moveSpeed;

      if (marioLeft < 0) {
        marioLeft = 0;
      }
    }

    if (keys["ArrowRight"]) {

      if (marioLeft < 350) {

        marioLeft += moveSpeed;

      } else {

        // MOVE WORLD

        [...platforms, ...coins, ...enemies, ...pipes]
          .forEach(item => {

            item.left -= worldSpeed;

            item.draw();
          });

        worldOffset += worldSpeed;
      }
    }

    // =========================
    // GRAVITY
    // =========================

    velocityY -= gravity;

    marioBottom += velocityY;

    // FLOOR

    if (marioBottom <= floorHeight) {

      marioBottom = floorHeight;

      velocityY = 0;

      isJumping = false;
    }

    // =========================
    // PLATFORM COLLISION
    // =========================

    const marioRect = {

      left: marioLeft,
      bottom: marioBottom,

      width: 45,
      height: 60
    };

    let onPlatform = false;

    platforms.forEach(platform => {

      if (

        marioRect.left + marioRect.width >
        platform.left &&

        marioRect.left <
        platform.left + platform.width &&

        marioBottom >= platform.bottom &&
        marioBottom <= platform.bottom + 20 &&

        velocityY <= 0

      ) {

        marioBottom =
          platform.bottom + platform.height;

        velocityY = 0;

        isJumping = false;

        onPlatform = true;
      }
    });

    // =========================
    // FALL OFF PLATFORM
    // =========================

    if (!onPlatform && marioBottom > floorHeight) {

      isJumping = true;
    }

    // =========================
    // COINS
    // =========================

    for (let i = coins.length - 1; i >= 0; i--) {

      const coin = coins[i];

      if (
        !coin.collected &&
        isColliding(marioRect, coin)
      ) {

        coin.collected = true;

        coin.visual.remove();

        coins.splice(i, 1);

        score += 10;

        updateUI();
      }

      if (coin.left < -100) {

        coin.visual.remove();

        coins.splice(i, 1);
      }
    }

    // =========================
    // ENEMIES
    // =========================

    enemies.forEach(enemy => {

      enemy.move();

      if (isColliding(marioRect, enemy)) {

        takeDamage();
      }
    });

    // =========================
    // PIPES
    // =========================

    pipes.forEach(pipe => {

      if (isColliding(marioRect, pipe)) {

        if (marioLeft < pipe.left) {

          marioLeft = pipe.left - 45;
        }
      }
    });

    // =========================
    // REMOVE OLD PLATFORMS
    // =========================

    for (
      let i = platforms.length - 1;
      i >= 0;
      i--
    ) {

      const platform = platforms[i];

      if (platform.left < -200) {

        platform.visual.remove();

        platforms.splice(i, 1);

        generatePlatform();
      }
    }

    // =========================
    // LEVEL SYSTEM
    // =========================

    if (score >= 100) level = 2;
    if (score >= 250) level = 3;
    if (score >= 500) level = 4;

    // =========================
    // APPLY POSITION
    // =========================

    mario.style.left = marioLeft + "px";
    mario.style.bottom = marioBottom + "px";

    updateUI();

    requestAnimationFrame(update);
  }

  // =========================
  // START GAME
  // =========================

  updateUI();

  update();
});