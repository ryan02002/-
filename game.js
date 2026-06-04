// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddle = {
    width: 10,
    height: 80,
    x: 15,
    y: canvas.height / 2 - 40,
    speed: 6,
    dy: 0
};

const computerPaddle = {
    width: 10,
    height: 80,
    x: canvas.width - 25,
    y: canvas.height / 2 - 40,
    speed: 5
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 7,
    dx: 5,
    dy: 5,
    speed: 5
};

const scores = {
    player: 0,
    computer: 0
};

// Keyboard input handling
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse input handling
let mouseY = canvas.height / 2;

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Draw functions
function drawPaddle(x, y, width, height) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, width, height);
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.shadowBlur = 0;
}

function drawBall(x, y, radius) {
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawScore() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(scores.player, canvas.width / 4, 40);
    ctx.fillText(scores.computer, (canvas.width * 3) / 4, 40);
}

// Update functions
function updatePlayerPaddle() {
    // Arrow keys control
    if (keys['ArrowUp'] && paddle.y > 0) {
        paddle.y -= paddle.speed;
    }
    if (keys['ArrowDown'] && paddle.y < canvas.height - paddle.height) {
        paddle.y += paddle.speed;
    }

    // Mouse control
    const paddleCenter = paddle.height / 2;
    const distance = mouseY - (paddle.y + paddleCenter);
    
    if (Math.abs(distance) > paddleCenter / 2) {
        if (mouseY < paddle.y + paddleCenter) {
            if (paddle.y > 0) {
                paddle.y -= Math.min(paddle.speed, distance + paddleCenter);
            }
        } else {
            if (paddle.y < canvas.height - paddle.height) {
                paddle.y += Math.min(paddle.speed, distance - paddleCenter);
            }
        }
    }
}

function updateComputerPaddle() {
    const computerCenter = computerPaddle.y + computerPaddle.height / 2;
    const ballCenter = ball.y;
    const distance = ballCenter - computerCenter;

    // Add some difficulty variance
    const difficulty = 0.8;

    if (Math.abs(distance) > 35) {
        if (distance < 0 && computerPaddle.y > 0) {
            computerPaddle.y -= computerPaddle.speed * difficulty;
        }
        if (distance > 0 && computerPaddle.y < canvas.height - computerPaddle.height) {
            computerPaddle.y += computerPaddle.speed * difficulty;
        }
    }

    // Keep paddle in bounds
    computerPaddle.y = Math.max(0, Math.min(computerPaddle.y, canvas.height - computerPaddle.height));
}

function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom wall collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = Math.max(ball.radius, Math.min(canvas.height - ball.radius, ball.y));
    }

    // Left paddle collision
    if (
        ball.x - ball.radius < paddle.x + paddle.width &&
        ball.y > paddle.y &&
        ball.y < paddle.y + paddle.height &&
        ball.dx < 0
    ) {
        ball.dx = -ball.dx;
        ball.x = paddle.x + paddle.width + ball.radius;
        
        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (paddle.y + paddle.height / 2);
        ball.dy += deltaY * 0.1;
        
        // Increase speed slightly
        const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        if (speed < 8) {
            ball.dx *= 1.05;
            ball.dy *= 1.05;
        }
    }

    // Right paddle collision
    if (
        ball.x + ball.radius > computerPaddle.x &&
        ball.y > computerPaddle.y &&
        ball.y < computerPaddle.y + computerPaddle.height &&
        ball.dx > 0
    ) {
        ball.dx = -ball.dx;
        ball.x = computerPaddle.x - ball.radius;
        
        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (computerPaddle.y + computerPaddle.height / 2);
        ball.dy += deltaY * 0.1;
        
        // Increase speed slightly
        const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        if (speed < 8) {
            ball.dx *= 1.05;
            ball.dy *= 1.05;
        }
    }

    // Score detection
    if (ball.x - ball.radius < 0) {
        scores.computer++;
        resetBall();
    }
    if (ball.x + ball.radius > canvas.width) {
        scores.player++;
        resetBall();
    }

    // Update scoreboard
    document.getElementById('playerScore').textContent = scores.player;
    document.getElementById('computerScore').textContent = scores.computer;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.dy = (Math.random() - 0.5) * 5;
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw game elements
    drawCenterLine();
    drawPaddle(paddle.x, paddle.y, paddle.width, paddle.height);
    drawPaddle(computerPaddle.x, computerPaddle.y, computerPaddle.width, computerPaddle.height);
    drawBall(ball.x, ball.y, ball.radius);
    drawScore();

    // Update game state
    updatePlayerPaddle();
    updateComputerPaddle();
    updateBall();

    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
