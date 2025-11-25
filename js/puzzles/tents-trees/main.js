// Main controller for Tents and Trees puzzle

let currentGame = null;
let currentRenderer = null;
let currentPuzzleIndex = 0;

// Initialize the game
function init() {
    loadPuzzle(0);
    setupEventListeners();
    createPuzzleSelector();
}

// Load a specific puzzle
function loadPuzzle(index) {
    currentPuzzleIndex = index;
    const puzzleData = TENTS_TREES_PUZZLES[index];

    currentGame = new TentsAndTreesGame(puzzleData);
    currentGame.loadState(); // Load saved state if exists

    const canvas = document.getElementById('gameCanvas');
    currentRenderer = new TentsAndTreesRenderer(canvas, currentGame);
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
    canvas.addEventListener('contextmenu', handleRightClick);

    // Button controls
    document.getElementById('checkBtn').addEventListener('click', checkSolution);
    document.getElementById('resetBtn').addEventListener('click', reset);
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('clearBtn').addEventListener('click', clear);
}

// Handle left click - place tent
function handleClick(e) {
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pos = currentRenderer.getGridPosition(x, y);
    if (!pos) return;

    const currentState = currentGame.getCellState(pos.row, pos.col);

    // Cycle through states: empty -> tent -> empty
    if (currentState === '.') {
        currentGame.setCellState(pos.row, pos.col, 'tent');
    } else if (currentState === 'tent') {
        currentGame.setCellState(pos.row, pos.col, '.');
    } else if (currentState === 'grass') {
        currentGame.setCellState(pos.row, pos.col, 'tent');
    }

    currentGame.saveState();
    currentRenderer.draw();
    clearMessage();

    // Auto-check if solved
    if (currentGame.isSolved()) {
        setTimeout(() => {
            showMessage('🎉 Congratulations! Puzzle solved!', 'success');
            currentGame.saveCompletionStatus();
            updatePuzzleSelector();
        }, 100);
    }
}

// Handle right click - mark as grass
function handleRightClick(e) {
    e.preventDefault();

    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pos = currentRenderer.getGridPosition(x, y);
    if (!pos) return;

    const currentState = currentGame.getCellState(pos.row, pos.col);

    // Cycle through states: empty -> grass -> empty
    if (currentState === '.') {
        currentGame.setCellState(pos.row, pos.col, 'grass');
    } else if (currentState === 'grass') {
        currentGame.setCellState(pos.row, pos.col, '.');
    } else if (currentState === 'tent') {
        currentGame.setCellState(pos.row, pos.col, 'grass');
    }

    currentGame.saveState();
    currentRenderer.draw();
    clearMessage();
}

// Check solution
function checkSolution() {
    const result = currentGame.validateSolution();

    if (result.valid) {
        showMessage('✅ Perfect! All rules satisfied!', 'success');
        currentGame.saveCompletionStatus();
        updatePuzzleSelector();
    } else {
        const errorMsg = result.errors.join('<br>');
        showMessage('❌ Not quite right:<br>' + errorMsg, 'error');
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
    }
}

// Clear all tents
function clear() {
    if (confirm('Clear all tents and marks?')) {
        currentGame.clear();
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
    const puzzle = TENTS_TREES_PUZZLES[currentPuzzleIndex];
    badge.textContent = `Level ${puzzle.id} - ${puzzle.difficulty}`;
    badge.className = 'level-badge difficulty ' + puzzle.difficulty.toLowerCase();
}

// Create puzzle selector buttons
function createPuzzleSelector() {
    const selector = document.getElementById('puzzleSelector');
    selector.innerHTML = '';

    TENTS_TREES_PUZZLES.forEach((puzzle, index) => {
        const button = document.createElement('button');
        button.textContent = puzzle.id;
        button.addEventListener('click', () => loadPuzzle(index));

        // Check if completed
        const tempGame = new TentsAndTreesGame(puzzle);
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
