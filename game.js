// --- Canvas Setup ---
const canvas = document.getElementById('breakoutCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const restartButton = document.getElementById('restartButton');

// --- Game Constants ---
const BALL_RADIUS = 7;
const PADDLE_HEIGHT = 10;
const PADDLE_WIDTH = 75;
const BRICK_ROWS = 5;
const BRICK_COLUMNS = 8;
const BRICK_WIDTH = 50;
const BRICK_HEIGHT = 15;
const BRICK_PADDING = 5;
const BRICK_OFFSET_TOP = 30;
const BRICK_OFFSET_LEFT = 15;

// --- Game State ---
let score = 0;
let gameActive = false;
let animationFrameId = null;

// --- Ball Object ---
let ball = {
    x: canvas.width / 2,
    y: canvas.height - 30 - BALL_RADIUS,
    dx: 3, // velocity x
    dy: -3, // velocity y
    radius: BALL_RADIUS
};

// --- Paddle Object ---
let paddle = {
    x: (canvas.width - PADDLE_WIDTH) / 2,
    y: canvas.height - 40,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    speed: 7
};

// --- Bricks Array ---
let bricks = [];
function createBricks() {
    bricks = [];
    for (let c = 0; c < BRICK_COLUMNS; c++) {
        bricks[c] = [];
        for (let r = 0; r < BRICK_ROWS; r++) {
            // Use different colors for visual appeal
            const colorIndex = r % 6;
            const colors = ['#ff5722', '#ffc107', '#4caf50', '#2196f3', '#9c27b0', '#f44336'];
            bricks[c][r] = {
                x: c * (BRICK_WIDTH + BRICK_PADDING) + BRICK_OFFSET_LEFT,
                y: r * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_OFFSET_TOP,
                width: BRICK_WIDTH,
                height: BRICK_HEIGHT,
                color: colors[colorIndex],
                status: 1 // 1 means active
            };
        }
    }
}

// --- Input Handling (Mouse) ---
canvas.addEventListener('mousemove', (event) => {
    if (!gameActive) return;

    // Get cursor position relative to the canvas
    let relativeX = event.clientX - canvas.offsetLeft;

    // Limit paddle movement within canvas bounds
    if (relativeX > 0 && relativeX < canvas.width) {
        // Center the paddle under the cursor
        paddle.x = relativeX - paddle.width / 2;

        // Boundary checks
        if (paddle.x < 0) {
            paddle.x = 0;
        }
        if (paddle.x + paddle.width > canvas.width) {
            paddle.x = canvas.width - paddle.width;
        }
    }
});

// --- Drawing Functions ---
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    // Colorful ball
    ctx.fillStyle = '#3f51b5';
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
    // Bright paddle color
    ctx.fillStyle = '#4caf50';
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < BRICK_COLUMNS; c++) {
        for (let r = 0; r < BRICK_ROWS; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                ctx.beginPath();
                ctx.rect(brick.x, brick.y, brick.width, brick.height);
                ctx.fillStyle = brick.color;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function updateScore() {
    scoreDisplay.textContent = score;
}

// --- Collision Detection ---

function collisionDetection() {
    for (let c = 0; c < BRICK_COLUMNS; c++) {
        for (let r = 0; r < BRICK_ROWS; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                // Check if ball is inside the brick
                if (ball.x > brick.x && ball.x < brick.x + brick.width &&
                    ball.y > brick.y && ball.y < brick.y + brick.height) {

                    // Ball hit brick: destroy brick, increase score, and reverse ball direction
                    brick.status = 0;
                    score += 10;
                    updateScore();

                    // Simple bounce logic (we only need to change y direction for simplicity)
                    // A more complex game would check which side was hit (top/bottom/side)
                    ball.dy = -ball.dy;
                    return; // Only handle one collision per frame
                }
            }
        }
    }
}

function checkWallCollision() {
    // Collision with left and right walls
    if (ball.x + ball.dx > canvas.width - ball.radius || ball.x + ball.dx < ball.radius) {
        ball.dx = -ball.dx;
    }

    // Collision with top wall
    if (ball.y + ball.dy < ball.radius) {
        ball.dy = -ball.dy;
    }
}

function checkPaddleCollision() {
    // Ball hits the paddle
    if (
        ball.y + ball.radius >= paddle.y && // Ball is at paddle's vertical level
        ball.y + ball.radius <= paddle.y + paddle.height &&
        ball.x >= paddle.x && // Ball is horizontally aligned with paddle start
        ball.x <= paddle.x + paddle.width && // Ball is horizontally aligned with paddle end
        ball.dy > 0 // Ensure ball is moving downwards
    ) {
        // Reverse direction and apply a slight speed boost for fun
        ball.dy = -ball.dy;
        ball.dx *= 1.05; // small speed boost
    }
}

function checkGameOver() {
    // Ball falls below the paddle
    if (ball.y + ball.dy >= canvas.height - ball.radius) {
        // This check only triggers if no paddle collision occurred on the previous frame
        if (ball.y + ball.dy > paddle.y + paddle.height && ball.dy > 0) {
            gameOver();
            return true;
        }
    }
    return false;
}

// --- Game Loop & State Management ---

function update() {
    if (!gameActive) return;

    // 1. Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. Update ball position
    ball.x += ball.dx;
    ball.y += ball.dy;

    // 3. Check boundaries and collisions
    checkWallCollision();
    checkPaddleCollision();
    collisionDetection();

    // 4. Check game state
    if (checkGameOver()) {
        return; // Stop loop if game over
    }

    // 5. Draw elements
    drawBricks();
    drawPaddle();
    drawBall();

    // 6. Check for win condition
    let remainingBricks = bricks.flat().filter(b => b.status === 1).length;
    if (remainingBricks === 0) {
        alert("YOU WIN! Press Restart to play again.");
        gameOver();
        return;
    }


    // 7. Request next frame
    animationFrameId = requestAnimationFrame(update);
}

function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationFrameId);
    alert(`GAME OVER! Your final score is: ${score}. Press Restart to play again.`);
}

function initGame() {
    // Reset state
    createBricks();
    score = 0;
    updateScore();

    // Reset ball and paddle positions/velocities
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 30 - BALL_RADIUS;
    ball.dx = 3;
    ball.dy = -3;

    paddle.x = (canvas.width - PADDLE_WIDTH) / 2;

    gameActive = true;
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    update(); // Start the loop
}

// --- Event Listeners ---
restartButton.addEventListener('click', initGame);

// Initial setup for first load
createBricks();
drawBricks();
drawPaddle();
drawBall();
scoreDisplay.textContent = score;


// To start the game immediately upon page load for demonstration:
// initGame();
// Note: We keep it paused until the user clicks restart, which is typical for arcade games.

console.log("Breakout game setup complete. Click 'Restart Game' to begin.");