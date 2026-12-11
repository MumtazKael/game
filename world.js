
/* =====================================================
   ELDORIA - WORLD GENERATION SYSTEM
   VERSION 1.0
   OPEN WORLD: 4000 x 4000
===================================================== */


/* =====================================================
   01. WORLD CONFIGURATION
===================================================== */

const WORLD_CONFIG = {

    grassSize: 32,

    riverWidth: 105,

    treeCount: 230,

    worldSeed: 12345,

    villageName: "GREENHAVEN"

};


/* =====================================================
   02. WORLD OBJECT STORAGE
===================================================== */

const WORLD_OBJECTS = {

    trees: [],
    houses: [],
    npcs: [],
    decorations: [],
    rocks: []

};


/* =====================================================
   03. RANDOM GENERATOR
===================================================== */

let randomSeed = WORLD_CONFIG.worldSeed;

function worldRandom() {

    randomSeed = (
        randomSeed * 9301 + 49297
    ) % 233280;

    return randomSeed / 233280;

}

function randomRange(min, max) {

    return min + worldRandom() * (max - min);

}


/* =====================================================
   04. RIVER CONFIGURATION
===================================================== */

function getRiverY(x) {

    return 1800 +
        Math.sin(x / 420) * 95 +
        Math.sin(x / 170) * 25;

}


/* =====================================================
   05. VILLAGE LOCATION
===================================================== */

const VILLAGE = {

    x: 2000,
    y: 1430,

    width: 650,
    height: 420,

    bridgeX: 2000

};


/* =====================================================
   06. GENERATE TREES
===================================================== */

function generateTrees() {

    WORLD_OBJECTS.trees = [];

    randomSeed = WORLD_CONFIG.worldSeed;

    for (
        let i = 0;
        i < WORLD_CONFIG.treeCount;
        i++
    ) {

        const x = randomRange(100, WORLD.width - 100);
        const y = randomRange(100, WORLD.height - 100);

        // Keep village area clear

        const insideVillage =
            x > VILLAGE.x - 400 &&
            x < VILLAGE.x + 400 &&
            y > VILLAGE.y - 250 &&
            y < VILLAGE.y + 300;

        if (insideVillage) continue;

        // Keep river clear

        if (Math.abs(y - getRiverY(x)) < 100) {
            continue;
        }

        WORLD_OBJECTS.trees.push({

            x: x,
            y: y,

            size: randomRange(25, 38),

            type: Math.floor(randomRange(0, 3)),

            shade: Math.floor(randomRange(0, 4))

        });

    }

}


/* =====================================================
   07. GENERATE GRASS DECORATIONS
===================================================== */

function generateDecorations() {

    WORLD_OBJECTS.decorations = [];

    for (let i = 0; i < 850; i++) {

        const x = randomRange(20, WORLD.width - 20);
        const y = randomRange(20, WORLD.height - 20);

        WORLD_OBJECTS.decorations.push({

            x: x,
            y: y,

            type: Math.floor(randomRange(0, 4)),

            size: randomRange(2, 5)

        });

    }

}


/* =====================================================
   08. GENERATE ROCKS
===================================================== */

function generateRocks() {

    WORLD_OBJECTS.rocks = [];

    for (let i = 0; i < 65; i++) {

        const x = randomRange(100, WORLD.width - 100);
        const y = randomRange(100, WORLD.height - 100);

        if (Math.abs(y - getRiverY(x)) < 100) {
            continue;
        }

        WORLD_OBJECTS.rocks.push({

            x: x,
            y: y,

            size: randomRange(10, 19)

        });

    }

}


/* =====================================================
   09. CREATE VILLAGE HOUSES
===================================================== */

function generateHouses() {

    WORLD_OBJECTS.houses = [

        {
            x: 1770,
            y: 1290,
            width: 105,
            height: 85,
            roof: "#874b39",
            wall: "#d7bd8b"
        },

        {
            x: 1960,
            y: 1220,
            width: 115,
            height: 90,
            roof: "#76503a",
            wall: "#d8c59b"
        },

        {
            x: 2170,
            y: 1310,
            width: 110,
            height: 90,
            roof: "#8c4938",
            wall: "#d5b987"
        },

        {
            x: 1840,
            y: 1510,
            width: 120,
            height: 90,
            roof: "#66503a",
            wall: "#cbb58a"
        },

        {
            x: 2110,
            y: 1540,
            width: 110,
            height: 90,
            roof: "#985b40",
            wall: "#ddc99e"
        }

    ];

}


/* =====================================================
   10. CREATE VILLAGE NPCS
===================================================== */

function generateNPCs() {

    WORLD_OBJECTS.npcs = [

        {
            name: "Eldric",
            x: 1900,
            y: 1420,
            color: "#8b5a9e",
            skin: "#e5b58c",
            direction: "down"
        },

        {
            name: "Luna",
            x: 2050,
            y: 1450,
            color: "#d66d8b",
            skin: "#f0c49b",
            direction: "down"
        },

        {
            name: "Arthur",
            x: 2250,
            y: 1480,
            color: "#527c9b",
            skin: "#d9a77e",
            direction: "down"
        },

        {
            name: "Mira",
            x: 1800,
            y: 1580,
            color: "#a58a48",
            skin: "#efc49c",
            direction: "down"
        }

    ];

}


/* =====================================================
   11. DRAW GRASS GROUND
===================================================== */

function drawWorldGround() {

    const size = WORLD_CONFIG.grassSize;

    const startX = Math.floor(camera.x / size);
    const startY = Math.floor(camera.y / size);

    const endX =
        startX + Math.ceil(GAME.width / size) + 1;

    const endY =
        startY + Math.ceil(GAME.height / size) + 1;

    for (let y = startY; y < endY; y++) {

        for (let x = startX; x < endX; x++) {

            const value =
                Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

            if (value > 0.5) {
                ctx.fillStyle = "#477b45";
            } else {
                ctx.fillStyle = "#508449";
            }

            ctx.fillRect(
                x * size - camera.x,
                y * size - camera.y,
                size,
                size
            );

        }

    }

}


/* =====================================================
   12. DRAW GRASS DECORATIONS
===================================================== */

function drawDecorations() {

    WORLD_OBJECTS.decorations.forEach(item => {

        const x = item.x - camera.x;
        const y = item.y - camera.y;

        if (
            x < -20 ||
            y < -20 ||
            x > GAME.width + 20 ||
            y > GAME.height + 20
        ) return;

        if (item.type === 0) {
            ctx.fillStyle = "#9bbd68";
        } else if (item.type === 1) {
            ctx.fillStyle = "#b5a36a";
        } else if (item.type === 2) {
            ctx.fillStyle = "#d0c6a0";
        } else {
            ctx.fillStyle = "#719c54";
        }

        ctx.fillRect(
            x,
            y,
            item.size,
            item.size
        );

    });

}


/* =====================================================
   13. DRAW RIVER
===================================================== */

function drawRiver() {

    function riverPath(extraWidth, color) {

        ctx.beginPath();

        for (let x = 0; x <= WORLD.width; x += 30) {

            const y =
                getRiverY(x) + extraWidth;

            if (x === 0) {
                ctx.moveTo(
                    x - camera.x,
                    y - camera.y
                );
            } else {
                ctx.lineTo(
                    x - camera.x,
                    y - camera.y
                );
            }

        }

        ctx.strokeStyle = color;
        ctx.lineWidth = WORLD_CONFIG.riverWidth + extraWidth * 2;
        ctx.lineCap = "round";
        ctx.stroke();

    }

    // River banks

    riverPath(15, "#b4a274");

    // Main water

    riverPath(0, "#397f9b");

    // Water highlights

    const animation = (performance.now() / 500) % 80;

    ctx.save();

    ctx.beginPath();

    for (let x = 0; x <= WORLD.width; x += 30) {

        const y = getRiverY(x);

        if (x === 0) {
            ctx.moveTo(
                x - camera.x,
                y - camera.y
            );
        } else {
            ctx.lineTo(
                x - camera.x,
                y - camera.y
            );
        }

    }

    ctx.lineWidth = 75;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#397f9b";
    ctx.stroke();

    for (let i = 0; i < 25; i++) {

        const x = (i * 173 + animation * 4) % WORLD.width;
        const y = getRiverY(x) + Math.sin(i) * 25;

        ctx.fillStyle = "rgba(180, 225, 235, 0.4)";

        ctx.fillRect(
            x - camera.x,
            y - camera.y,
            15,
            3
        );

    }

    ctx.restore();

}


/* =====================================================
   14. DRAW WOODEN BRIDGE
===================================================== */

function drawBridge() {

    const x = VILLAGE.bridgeX - camera.x;
    const y = getRiverY(VILLAGE.bridgeX) - camera.y;

    // Bridge shadow

    ctx.fillStyle = "#29352c";

    ctx.fillRect(
        x - 75,
        y - 14,
        150,
        38
    );

    // Bridge base

    ctx.fillStyle = "#765037";

    ctx.fillRect(
        x - 75,
        y - 19,
        150,
        32
    );

    // Wooden planks

    for (let i = 0; i < 10; i++) {

        ctx.fillStyle =
            i % 2 === 0 ? "#bd8a54" : "#a97747";

        ctx.fillRect(
            x - 72 + i * 15,
            y - 17,
            12,
            27
        );

    }

    // Bridge rails

    ctx.fillStyle = "#62452f";

    ctx.fillRect(x - 75, y - 23, 150, 5);
    ctx.fillRect(x - 75, y + 12, 150, 5);

}


/* =====================================================
   15. DRAW TREES
===================================================== */

function drawTrees() {

    WORLD_OBJECTS.trees.forEach(tree => {

        const x = Math.floor(tree.x - camera.x);
        const y = Math.floor(tree.y - camera.y);

        if (
            x < -80 ||
            y < -80 ||
            x > GAME.width + 80 ||
            y > GAME.height + 80
        ) return;

        const size = tree.size;

        // Tree shadow

        ctx.fillStyle = "rgba(0,0,0,0.2)";

        ctx.fillRect(
            x - size / 2,
            y + size / 2,
            size + 10,
            8
        );

        // Trunk

        ctx.fillStyle = "#68462f";

        ctx.fillRect(
            x - 6,
            y - 2,
            13,
            size
        );

        // Tree leaves

        const colors = [
            "#285b35",
            "#326b3c",
            "#397743",
            "#24512f"
        ];

        ctx.fillStyle = colors[tree.shade];

        ctx.fillRect(
            x - size / 2,
            y - size,
            size,
            size
        );

        // Leaf highlights

        ctx.fillStyle = "#57924c";

        ctx.fillRect(
            x - size / 2 + 5,
            y - size + 5,
            size / 3,
            size / 3
        );

        ctx.fillStyle = "#1f492d";

        ctx.fillRect(
            x + size / 4,
            y - size / 3,
            size / 4,
            size / 3
        );

    });

}


/* =====================================================
   16. DRAW ROCKS
===================================================== */

function drawRocks() {

    WORLD_OBJECTS.rocks.forEach(rock => {

        const x = rock.x - camera.x;
        const y = rock.y - camera.y;

        if (
            x < -30 ||
            y < -30 ||
            x > GAME.width + 30 ||
            y > GAME.height + 30
        ) return;

        ctx.fillStyle = "#59645e";

        ctx.fillRect(
            x - rock.size / 2,
            y - rock.size / 2,
            rock.size,
            rock.size
        );

        ctx.fillStyle = "#89918a";

        ctx.fillRect(
            x - rock.size / 3,
            y - rock.size / 3,
            rock.size / 3,
            rock.size / 4
        );

    });

}


/* =====================================================
   17. DRAW HOUSES
===================================================== */

function drawHouses() {

    WORLD_OBJECTS.houses.forEach(house => {

        const x = house.x - camera.x;
        const y = house.y - camera.y;

        // House shadow

        ctx.fillStyle = "rgba(0,0,0,0.25)";

        ctx.fillRect(
            x + 5,
            y + 8,
            house.width,
            house.height
        );

        // House walls

        ctx.fillStyle = house.wall;

        ctx.fillRect(
            x,
            y + 20,
            house.width,
            house.height - 20
        );

        // Roof

        ctx.fillStyle = house.roof;

        ctx.fillRect(
            x - 8,
            y,
            house.width + 16,
            25
        );

        ctx.fillRect(
            x + 5,
            y - 9,
            house.width - 10,
            12
        );

        // Door

        ctx.fillStyle = "#573927";

        ctx.fillRect(
            x + house.width / 2 - 10,
            y + house.height - 35,
            20,
            35
        );

        // Windows

        ctx.fillStyle = "#7eb7c0";

        ctx.fillRect(
            x + 12,
            y + 38,
            19,
            17
        );

        ctx.fillRect(
            x + house.width - 31,
            y + 38,
            19,
            17
        );

        // Window frames

        ctx.fillStyle = "#76543a";

        ctx.fillRect(
            x + 20,
            y + 38,
            3,
            17
        );

        ctx.fillRect(
            x + house.width - 23,
            y + 38,
            3,
            17
        );

    });

}


/* =====================================================
   18. DRAW NPC CHARACTERS
===================================================== */

function drawNPCs() {

    WORLD_OBJECTS.npcs.forEach(npc => {

        const x = npc.x - camera.x;
        const y = npc.y - camera.y;

        if (
            x < -40 ||
            y < -50 ||
            x > GAME.width + 40 ||
            y > GAME.height + 50
        ) return;

        // Shadow

        ctx.fillStyle = "rgba(0,0,0,0.25)";

        ctx.fillRect(
            x - 9,
            y + 10,
            19,
            5
        );

        // Legs

        ctx.fillStyle = "#343c4a";

        ctx.fillRect(x - 7, y + 3, 5, 11);
        ctx.fillRect(x + 2, y + 3, 5, 11);

        // Body

        ctx.fillStyle = npc.color;

        ctx.fillRect(
            x - 10,
            y - 13,
            20,
            19
        );

        // Arms

        ctx.fillStyle = npc.skin;

        ctx.fillRect(x - 13, y - 9, 4, 11);
        ctx.fillRect(x + 9, y - 9, 4, 11);

        // Head

        ctx.fillStyle = npc.skin;

        ctx.fillRect(
            x - 8,
            y - 29,
            16,
            16
        );

        // Hair

        ctx.fillStyle = "#49372d";

        ctx.fillRect(
            x - 9,
            y - 32,
            18,
            6
        );

        // Name

        ctx.font = "10px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            npc.name,
            x,
            y - 38
        );

    });

}


/* =====================================================
   19. WORLD COLLISION SYSTEM
===================================================== */

function isBlocked(x, y) {

    const halfWidth = player.width / 2;
    const halfHeight = player.height / 2;

    // River collision, except at bridge

    const riverY = getRiverY(x);

    const onBridge =
        Math.abs(x - VILLAGE.bridgeX) < 90;

    if (
        Math.abs(y - riverY) < 62 &&
        !onBridge
    ) {
        return true;
    }

    // Tree trunk collision

    for (const tree of WORLD_OBJECTS.trees) {

        const dx = x - tree.x;
        const dy = y - tree.y + 4;

        if (
            Math.abs(dx) < halfWidth + 9 &&
            Math.abs(dy) < halfHeight + 8
        ) {
            return true;
        }

    }

    // House collision

    for (const house of WORLD_OBJECTS.houses) {

        if (
            x + halfWidth > house.x &&
            x - halfWidth < house.x + house.width &&
            y + halfHeight > house.y &&
            y - halfHeight < house.y + house.height
        ) {
            return true;
        }

    }

    return false;

}


/* =====================================================
   20. WORLD RENDER FUNCTION
===================================================== */

function drawWorld() {

    drawWorldGround();

    drawDecorations();

    drawRiver();

    drawBridge();

    drawRocks();

    drawHouses();

    drawTrees();

    drawNPCs();

}


/* =====================================================
   21. INITIALIZE WORLD
===================================================== */

function initializeWorld() {

    generateTrees();

    generateDecorations();

    generateRocks();

    generateHouses();

    generateNPCs();

    console.log("ELDORIA WORLD GENERATED");

    console.log(
        "Trees:",
        WORLD_OBJECTS.trees.length
    );

    console.log(
        "Houses:",
        WORLD_OBJECTS.houses.length
    );

    console.log(
        "NPCs:",
        WORLD_OBJECTS.npcs.length
    );

}

initializeWorld();
