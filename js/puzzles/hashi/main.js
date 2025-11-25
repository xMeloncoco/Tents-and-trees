// Main controller for Hashi (Bridges) puzzle

let currentGame = null;
let currentRenderer = null;
let currentPuzzleIndex = 0;
let hoverIsland1 = -1;
let hoverIsland2 = -1;

// Initialize the game
function init() {
    loadPuzzle(0);
    setupEventListeners();
    createPuzzleSelector();
}

// Load a specific puzzle
function loadPuzzle(index) {
    currentPuzzleIndex = index;
    const puzzleData = HASHI_PUZZLES[index];

    currentGame = new HashiGame(puzzleData);
    currentGame.loadState(); // Load saved state if exists

    const canvas = document.getElementById('gameCanvas');
    currentRenderer = new HashiRenderer(canvas, currentGame);
    currentRenderer.draw();

    updateLevelBadge();
    updatePuzzleSelector();
    clearMessage();
}

// Setup event listeners
function setupEventListeners() {
    const canvas = document.getElementById('gameCanvas');

    // Handle clicks
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Button controls
    document.getElementById('checkBtn').addEventListener('click', checkSolution);
    document.getElementById('resetBtn').addEventListener('click', reset);
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('clearBtn').addEventListener('click', clear);
}

// Handle mouse move for hover effect
function handleMouseMove(e) {
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const island = currentRenderer.findIslandNearClick(x, y);

    if (island !== -1) {
        // Hovering over an island
        e.target.style.cursor = 'pointer';
        hoverIsland1 = -1;
        hoverIsland2 = -1;
    } else {
        // Check if hovering over potential bridge
        const bridgeClick = currentRenderer.findBridgeClick(x, y);
        if (bridgeClick) {
            e.target.style.cursor = 'pointer';
            if (hoverIsland1 !== bridgeClick.island1 || hoverIsland2 !== bridgeClick.island2) {
                hoverIsland1 = bridgeClick.island1;
                hoverIsland2 = bridgeClick.island2;
                currentRenderer.draw();
                currentRenderer.drawHoverBridge(hoverIsland1, hoverIsland2);
            }
        } else {
            e.target.style.cursor = 'default';
            if (hoverIsland1 !== -1 || hoverIsland2 !== -1) {
                hoverIsland1 = -1;
                hoverIsland2 = -1;
                currentRenderer.draw();
            }
        }
    }
}

// Handle mouse leave
function handleMouseLeave(e) {
    e.target.style.cursor = 'default';
    hoverIsland1 = -1;
    hoverIsland2 = -1;
    currentRenderer.draw();
}

// Handle click - toggle bridge
function handleClick(e) {
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on a bridge area
    const bridgeClick = currentRenderer.findBridgeClick(x, y);

    if (bridgeClick) {
        const success = currentGame.toggleBridge(bridgeClick.island1, bridgeClick.island2);

        if (!success) {
            showMessage('Cannot place bridge here - it would cross another bridge!', 'error');
            setTimeout(clearMessage, 2000);
        }

        currentGame.saveState();
        currentRenderer.draw();
        clearMessage();

        // Auto-check if solved
        if (currentGame.isSolved()) {
            setTimeout(() => {
                showMessage('🎉 Congratulations! All islands connected!', 'success');
                currentGame.saveCompletionStatus();
                updatePuzzleSelector();
            }, 100);
        }
    }
}

// Check solution
function checkSolution() {
    const result = currentGame.validateSolution();

    if (result.valid) {
        showMessage('✅ Perfect! All islands correctly connected!', 'success');
        currentGame.saveCompletionStatus();
        updatePuzzleSelector();
    } else {
        const errorMsg = result.errors.slice(0, 5).join('<br>'); // Show max 5 errors
        const more = result.errors.length > 5 ? `<br>...and ${result.errors.length - 5} more issues` : '';
        showMessage('❌ Not quite right:<br>' + errorMsg + more, 'error');
        currentRenderer.draw();
        currentRenderer.highlightErrors();
    }
}

// Reset to initial state
function reset() {
    currentGame.reset();
    currentGame.saveState();
    currentRenderer.draw();
    clearMessage();
}

// Undo last move
function undo() {
    if (currentGame.undo()) {
        currentGame.saveState();
        currentRenderer.draw();
        clearMessage();
    } else {
        showMessage('Nothing to undo', 'info');
        setTimeout(clearMessage, 1500);
    }
}

// Clear all bridges
function clear() {
    if (confirm('Clear all bridges?')) {
        currentGame.reset();
        currentGame.saveState();
        currentRenderer.draw();
        clearMessage();
    }
}

// Show message to user
function showMessage(message, type) {
    const messageArea = document.getElementById('messageArea');
    messageArea.innerHTML = `<div class="message ${type}">${message}</div>`;
}

// Clear message
function clearMessage() {
    const messageArea = document.getElementById('messageArea');
    messageArea.innerHTML = '';
}

// Update level badge
function updateLevelBadge() {
    const badge = document.getElementById('levelBadge');
    const puzzle = HASHI_PUZZLES[currentPuzzleIndex];
    badge.textContent = `Level ${puzzle.id} - ${puzzle.difficulty}`;
    badge.className = 'level-badge difficulty ' + puzzle.difficulty.toLowerCase();
}

// Create puzzle selector buttons
function createPuzzleSelector() {
    const selector = document.getElementById('puzzleSelector');
    selector.innerHTML = '';

    HASHI_PUZZLES.forEach((puzzle, index) => {
        const button = document.createElement('button');
        button.textContent = puzzle.id;
        button.addEventListener('click', () => loadPuzzle(index));

        // Check if completed
        const tempGame = new HashiGame(puzzle);
        if (tempGame.completed) {
            button.classList.add('completed');
        }

        if (index === currentPuzzleIndex) {
            button.classList.add('active');
        }

        selector.appendChild(button);
    });
}

// Update puzzle selector active state
function updatePuzzleSelector() {
    createPuzzleSelector();
}

// Start the game when page loads
window.addEventListener('load', init);
