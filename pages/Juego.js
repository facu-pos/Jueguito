const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resize);
resize();

const TILE = 64;

const MAP = [
    [1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1],
    [1,0,0,1,0,1,0,1],
    [1,0,0,0,0,0,0,1],
    [1,0,1,0,1,0,0,1],
    [1,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1]
];

const player = {
    x: 96,
    y: 96,
    angle: 0,
    speed: 3
};

const keys = {};

window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function wall(x, y) {

    const mx = Math.floor(x / TILE);
    const my = Math.floor(y / TILE);

    if (mx < 0 || my < 0) return true;
    if (mx >= MAP[0].length) return true;
    if (my >= MAP.length) return true;

    return MAP[my][mx] === 1;
}

function move() {

    let dx = 0;
    let dy = 0;

    if (keys["w"]) {
        dx += Math.cos(player.angle) * player.speed;
        dy += Math.sin(player.angle) * player.speed;
    }

    if (keys["s"]) {
        dx -= Math.cos(player.angle) * player.speed;
        dy -= Math.sin(player.angle) * player.speed;
    }

    if (keys["a"]) {
        player.angle -= 0.05;
    }

    if (keys["d"]) {
        player.angle += 0.05;
    }

    if (!wall(player.x + dx, player.y))
        player.x += dx;

    if (!wall(player.x, player.y + dy))
        player.y += dy;
}

function castRay(angle) {

    let x = player.x;
    let y = player.y;

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    while (true) {

        x += dx;
        y += dy;

        if (wall(x, y)) {
            return Math.hypot(player.x - x, player.y - y);
        }
    }
}

function render() {

    ctx.fillStyle = "#555";
    ctx.fillRect(0, 0, canvas.width, canvas.height / 2);

    ctx.fillStyle = "#222";
    ctx.fillRect(0, canvas.height / 2, canvas.width, canvas.height / 2);

    const FOV = Math.PI / 3;
    const rays = canvas.width;

    for (let i = 0; i < rays; i++) {

        const angle =
            player.angle - FOV / 2 +
            (i / rays) * FOV;

        let dist = castRay(angle);

        dist *= Math.cos(angle - player.angle);

        const wallHeight = (TILE * 600) / dist;

        const shade = Math.max(40, 255 - dist * 0.8);

        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;

        ctx.fillRect(
            i,
            canvas.height / 2 - wallHeight / 2,
            1,
            wallHeight
        );
    }

    drawMiniMap();
}

function drawMiniMap() {

    const scale = 0.25;

    for (let y = 0; y < MAP.length; y++) {

        for (let x = 0; x < MAP[0].length; x++) {

            ctx.fillStyle =
                MAP[y][x] === 1 ? "#888" : "#111";

            ctx.fillRect(
                x * TILE * scale,
                y * TILE * scale,
                TILE * scale,
                TILE * scale
            );
        }
    }

    ctx.fillStyle = "red";

    ctx.beginPath();

    ctx.arc(
        player.x * scale,
        player.y * scale,
        4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = "red";

    ctx.beginPath();

    ctx.moveTo(
        player.x * scale,
        player.y * scale
    );

    ctx.lineTo(
        (player.x + Math.cos(player.angle) * 30) * scale,
        (player.y + Math.sin(player.angle) * 30) * scale
    );

    ctx.stroke();
}

function gameLoop() {

    move();

    render();

    requestAnimationFrame(gameLoop);
}

gameLoop();