const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const paddleWidth = 12;
const paddleHeight = 90;
const paddleMargin = 20;
const ballSize = 14;

let playerY = canvas.height / 2 - paddleHeight / 2;
let aiY = canvas.height / 2 - paddleHeight / 2;
let playerScore = 0;
let aiScore = 0;

// Ball properties
let ballX = canvas.width / 2 - ballSize / 2;
let ballY = canvas.height / 2 - ballSize / 2;
let ballSpeed = 7;
let ballVelX = ballSpeed * (Math.random() > 0.5 ? 1 : -1);
let ballVelY = ballSpeed * (Math.random() * 2 - 1);

// Mouse control
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - paddleHeight / 2;
    // Clamp paddle within canvas
    if (playerY < 0) playerY = 0;
    if (playerY > canvas.height - paddleHeight) playerY = canvas.height - paddleHeight;
});

// Draw everything
function draw() {
    // Background
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Player paddle (left)
    ctx.fillStyle = '#fff';
    ctx.fillRect(paddleMargin, playerY, paddleWidth, paddleHeight);

    // AI paddle (right)
    ctx.fillStyle = '#fff';
    ctx.fillRect(canvas.width - paddleMargin - paddleWidth, aiY, paddleWidth, paddleHeight);

    // Ball
    ctx.fillStyle = '#fff23d';
    ctx.fillRect(ballX, ballY, ballSize, ballSize);

    // Scores
    ctx.font = '32px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText(playerScore, canvas.width / 2 - 40, 50);
    ctx.fillText(aiScore, canvas.width / 2 + 20, 50);
}

// Ball and game logic
function update() {
    // Move ball
    ballX += ballVelX;
    ballY += ballVelY;

    // Ball collision with top/bottom walls
    if (ballY <= 0) {
        ballY = 0;
        ballVelY = -ballVelY;
    } else if (ballY + ballSize >= canvas.height) {
        ballY = canvas.height - ballSize;
        ballVelY = -ballVelY;
    }

    // Ball collision with player paddle
    if (
        ballX <= paddleMargin + paddleWidth &&
        ballY + ballSize >= playerY &&
        ballY <= playerY + paddleHeight
    ) {
        ballX = paddleMargin + paddleWidth;
        ballVelX = -ballVelX * 1.05; // Slightly speed up
        // Add some "spin"
        let impact = (ballY + ballSize/2) - (playerY + paddleHeight/2);
        ballVelY = impact * 0.25;
    }

    // Ball collision with AI paddle
    if (
        ballX + ballSize >= canvas.width - paddleMargin - paddleWidth &&
        ballY + ballSize >= aiY &&
        ballY <= aiY + paddleHeight
    ) {
        ballX = canvas.width - paddleMargin - paddleWidth - ballSize;
        ballVelX = -ballVelX * 1.05;
        let impact = (ballY + ballSize/2) - (aiY + paddleHeight/2);
        ballVelY = impact * 0.25;
    }

    // Score (left or right)
    if (ballX < 0) {
        aiScore++;
        resetBall(-1);
    }
    if (ballX + ballSize > canvas.width) {
        playerScore++;
        resetBall(1);
    }

    // AI movement (simple)
    const aiCenter = aiY + paddleHeight / 2;
    if (aiCenter < ballY + ballSize / 2 - 15) {
        aiY += Math.min(7, ballY + ballSize / 2 - aiCenter);
    } else if (aiCenter > ballY + ballSize / 2 + 15) {
        aiY -= Math.min(7, aiCenter - (ballY + ballSize / 2));
    }
    // Clamp AI paddle
    if (aiY < 0) aiY = 0;
    if (aiY > canvas.height - paddleHeight) aiY = canvas.height - paddleHeight;
}

function resetBall(direction = 1) {
    ballX = canvas.width / 2 - ballSize / 2;
    ballY = canvas.height / 2 - ballSize / 2;
    ballVelX = ballSpeed * direction;
    ballVelY = ballSpeed * (Math.random() * 2 - 1);
}

// Main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();