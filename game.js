
/* =====================================================
   ELDORIA - MAIN GAME ENGINE
   VERSION 1.0
   MAIN CHARACTER: YAFIE
===================================================== */


/* =====================================================
   01. GAME INITIALIZATION
===================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME = {
    running: true,
    width: window.innerWidth,
    height: window.innerHeight,
    lastTime: 0,
    deltaTime: 0,
    fps: 0
};


/* =====================================================
   02. CANVAS SETTINGS
===================================================== */

function resizeCanvas() {

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    GAME.width = window.innerWidth;
    GAME.height = window.innerHeight;

    canvas.width = GAME.width * dpr;
    canvas.height = GAME.height * dpr;

    canvas.style.width = GAME.width + "px";
    canvas.style.height = GAME.height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


/* =====================================================
   03. GAME WORLD SETTINGS
===================================================== */

const WORLD = {
    width: 4000,
    height: 4000,
    tileSize: 32
};


/* =====================================================
   04. CAMERA SYSTEM
===================================================== */

const camera = {
    x: 0,
    y: 0,

    smoothing: 0.12,

    follow(target) {

        const targetX =
            target.x - GAME.width / 2;

        const targetY =
            target.y - GAME.height / 2;

        this.x +=
            (targetX - this.x) * this.smoothing;

        this.y +=
            (targetY - this.y) * this.smoothing;

        this.x = Math.max(
            0,
            Math.min(
                this.x,
                WORLD.width - GAME.width
            )
        );

        this.y = Math.max(
            0,
            Math.min(
                this.y,
                WORLD.height - GAME.height
            )
        );
    }
};


/* =====================================================
   05. PLAYER YAFIE
===================================================== */

const player = {

    name: "Yafie",

    x: WORLD.width / 2,
    y: WORLD.height / 2,

    width: 32,
    height: 42,

    speed: 190,

    direction: "down",

    moving: false,

    animationFrame: 0,
    animationTimer: 0,

    health: 100,
    maxHealth: 100,

    level: 1,
    experience: 0,

    appearance: {
        hair: "#e7c18b",
        hairDark: "#ad8658",
        skin: "#f1c49d",
        shirt: "#263f76",
        shirtDark: "#19294e",
        pants: "#343a49",
        shoes: "#45332a"
    }
};


/* =====================================================
   06. KEYBOARD INPUT SYSTEM
===================================================== */

const keys = {};

window.addEventListener("keydown", function(event) {

    keys[event.key.toLowerCase()] = true;

    if (
        ["arrowup", "arrowdown",
         "arrowleft", "arrowright",
         " "].includes(event.key.toLowerCase())
    ) {
        event.preventDefault();
    }

});

window.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;

});

window.addEventListener("blur", function() {

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

});


/* =====================================================
   07. MOBILE TOUCH CONTROLS
===================================================== */

const touchControls = {
    up: false,
    down: false,
    left: false,
    right: false
};

function setupMobileControls() {

    const buttons = {
        up: document.querySelector('[data-control="up"]'),
        down: document.querySelector('[data-control="down"]'),
        left: document.querySelector('[data-control="left"]'),
        right: document.querySelector('[data-control="right"]')
    };

    Object.entries(buttons).forEach(([direction, button]) => {

        if (!button) return;

        button.addEventListener("pointerdown", function(event) {

            event.preventDefault();
            touchControls[direction] = true;

            if (button.setPointerCapture) {
                button.setPointerCapture(event.pointerId);
            }

        });

        function release() {
            touchControls[direction] = false;
        }

        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("lostpointercapture", release);

    });

}

setupMobileControls();


/* =====================================================
   08. MOVEMENT SYSTEM
===================================================== */

function updatePlayer(deltaTime) {

    let moveX = 0;
    let moveY = 0;

    if (keys["w"] || keys["arrowup"] || touchControls.up) {
        moveY -= 1;
    }

    if (keys["s"] || keys["arrowdown"] || touchControls.down) {
        moveY += 1;
    }

    if (keys["a"] || keys["arrowleft"] || touchControls.left) {
        moveX -= 1;
    }

    if (keys["d"] || keys["arrowright"] || touchControls.right) {
        moveX += 1;
    }

    player.moving = moveX !== 0 || moveY !== 0;

    if (player.moving) {

        const length = Math.hypot(moveX, moveY);

        moveX /= length;
        moveY /= length;

        player.x += moveX * player.speed * deltaTime;
        player.y += moveY * player.speed * deltaTime;

        if (Math.abs(moveX) > Math.abs(moveY)) {
            player.direction = moveX > 0 ? "right" : "left";
        } else {
            player.direction = moveY > 0 ? "down" : "up";
        }

        player.animationTimer += deltaTime;

        if (player.animationTimer >= 0.13) {
            player.animationFrame =
                (player.animationFrame + 1) % 4;

            player.animationTimer = 0;
        }

    } else {

        player.animationFrame = 0;
        player.animationTimer = 0;

    }

    // World boundaries

    player.x = Math.max(
        16,
        Math.min(WORLD.width - 16, player.x)
    );

    player.y = Math.max(
        21,
        Math.min(WORLD.height - 21, player.y)
    );

}


/* =====================================================
   09. TEMPORARY GRASS BACKGROUND
   Will be replaced by world.js later
===================================================== */

function drawGround() {

    ctx.fillStyle = "#477b45";

    ctx.fillRect(
        0,
        0,
        GAME.width,
        GAME.height
    );

    const tileSize = 32;

    const startX = Math.floor(camera.x / tileSize);
    const startY = Math.floor(camera.y / tileSize);

    const endX = startX + Math.ceil(GAME.width / tileSize) + 1;
    const endY = startY + Math.ceil(GAME.height / tileSize) + 1;

    for (let y = startY; y < endY; y++) {

        for (let x = startX; x < endX; x++) {

            const variation = (x * 17 + y * 31) % 5;

            if (variation === 0) {

                ctx.fillStyle = "#50834a";

            } else if (variation === 1) {

                ctx.fillStyle = "#437540";

            } else {

                continue;

            }

            ctx.fillRect(
                x * tileSize - camera.x,
                y * tileSize - camera.y,
                3,
                3
            );

        }

    }

}


/* =====================================================
   10. PLAYER SHADOW
===================================================== */

function drawPlayerShadow(x, y) {

    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";

    ctx.fillRect(
        x - 10,
        y + 12,
        20,
        5
    );

}


/* =====================================================
   11. YAFIE PIXEL ART CHARACTER
===================================================== */

function drawPlayer() {

    const screenX = player.x - camera.x;
    const screenY = player.y - camera.y;

    const x = Math.round(screenX);
    const y = Math.round(screenY);

    const a = player.appearance;

    const step =
        player.moving && player.animationFrame % 2 === 1;

    drawPlayerShadow(x, y);

    // Walking legs

    ctx.fillStyle = a.pants;

    if (step) {

        ctx.fillRect(x - 8, y + 8, 6, 12);
        ctx.fillRect(x + 3, y + 10, 6, 9);

    } else {

        ctx.fillRect(x - 8, y + 8, 6, 10);
        ctx.fillRect(x + 3, y + 8, 6, 10);

    }

    // Shoes

    ctx.fillStyle = a.shoes;

    ctx.fillRect(x - 9, y + 17, 8, 4);
    ctx.fillRect(x + 2, y + 17, 8, 4);

    // Body

    ctx.fillStyle = a.shirt;

    ctx.fillRect(x - 10, y - 9, 20, 20);

    // Shirt details

    ctx.fillStyle = "#526ca1";

    ctx.fillRect(x - 7, y - 7, 3, 13);

    ctx.fillStyle = a.shirtDark;

    ctx.fillRect(x - 10, y + 7, 20, 4);

    // Arms

    ctx.fillStyle = a.skin;

    ctx.fillRect(x - 13, y - 7, 4, 13);
    ctx.fillRect(x + 9, y - 7, 4, 13);

    // Head

    ctx.fillStyle = a.skin;

    ctx.fillRect(x - 9, y - 25, 18, 17);

    // Hair

    ctx.fillStyle = a.hair;

    ctx.fillRect(x - 10, y - 29, 20, 8);
    ctx.fillRect(x - 9, y - 33, 18, 5);

    // Dark hair details

    ctx.fillStyle = a.hairDark;

    ctx.fillRect(x - 9, y - 30, 4, 5);
    ctx.fillRect(x + 5, y - 31, 4, 4);

    // Face details

    ctx.fillStyle = "#362c28";

    if (player.direction === "down") {

        ctx.fillRect(x - 5, y - 18, 2, 2);
        ctx.fillRect(x + 3, y - 18, 2, 2);

        ctx.fillStyle = "#b66f62";
        ctx.fillRect(x - 2, y - 13, 4, 1);

    }

    if (player.direction === "left") {

        ctx.fillRect(x - 6, y - 18, 2, 2);

    }

    if (player.direction === "right") {

        ctx.fillRect(x + 4, y - 18, 2, 2);

    }

    // Back of head when facing up

    if (player.direction === "up") {

        ctx.fillStyle = a.hairDark;
        ctx.fillRect(x - 8, y - 21, 16, 9);

    }

}


/* =====================================================
   12. PLAYER NAME DISPLAY
===================================================== */

function drawPlayerName() {

    const x = player.x - camera.x;
    const y = player.y - camera.y;

    ctx.font = "12px monospace";
    ctx.textAlign = "center";

    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";

    ctx.fillText(
        player.name,
        x + 1,
        y - 39
    );

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        player.name,
        x,
        y - 40
    );

}


/* =====================================================
   13. GAME UPDATE
===================================================== */

function update(deltaTime) {

    if (!GAME.running) return;

    updatePlayer(deltaTime);

    camera.follow(player);

}


/* =====================================================
   14. GAME RENDER
===================================================== */

function render() {

    ctx.clearRect(
        0,
        0,
        GAME.width,
        GAME.height
    );

    drawGround();

    drawPlayer();

    drawPlayerName();

}


/* =====================================================
   15. MAIN GAME LOOP
===================================================== */

function gameLoop(timestamp) {

    if (!GAME.lastTime) {
        GAME.lastTime = timestamp;
    }

    const rawDelta =
        (timestamp - GAME.lastTime) / 1000;

    GAME.lastTime = timestamp;

    GAME.deltaTime = Math.min(rawDelta, 0.05);

    update(GAME.deltaTime);

    render();

    requestAnimationFrame(gameLoop);

}


/* =====================================================
   16. START GAME
===================================================== */

function startGame() {

    GAME.running = true;

    GAME.lastTime = 0;

    requestAnimationFrame(gameLoop);

}


/* =====================================================
   17. GAME INFORMATION
===================================================== */

console.log("=================================");
console.log("       ELDORIA GAME ENGINE       ");
console.log("=================================");
console.log("Character : " + player.name);
console.log("World     : " + WORLD.width + " x " + WORLD.height);
console.log("Level     : " + player.level);
console.log("Status    : Engine initialized");
console.log("=================================");


/* START ENGINE */

startGame();
      
