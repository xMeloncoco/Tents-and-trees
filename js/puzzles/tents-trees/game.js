// Game logic for Tents and Trees puzzle

class TentsAndTreesGame {
    constructor(puzzleData) {
        this.puzzleData = puzzleData;
        this.size = puzzleData.size;
        this.trees = this.copyGrid(puzzleData.grid);
        this.playerGrid = this.createEmptyGrid();
        this.rowCounts = [...puzzleData.rowCounts];
        this.colCounts = [...puzzleData.colCounts];
        this.history = [];
        this.completed = this.loadCompletionStatus();
    }

    createEmptyGrid() {
        return Array(this.size).fill(null).map(() => Array(this.size).fill('.'));
    }

    copyGrid(grid) {
        return grid.map(row => [...row]);
    }

    // Cell states: '.' = empty, 'tent' = tent, 'grass' = marked as no tent
    setCellState(row, col, state) {
        if (this.trees[row][col] === 'T') return; // Can't place on tree

        // Save state for undo
        this.history.push({
            row,
            col,
            oldState: this.playerGrid[row][col]
        });

        this.playerGrid[row][col] = state;
    }

    getCellState(row, col) {
        return this.playerGrid[row][col];
    }

    undo() {
        if (this.history.length === 0) return false;

        const lastMove = this.history.pop();
        this.playerGrid[lastMove.row][lastMove.col] = lastMove.oldState;
        return true;
    }

    reset() {
        this.playerGrid = this.createEmptyGrid();
        this.history = [];
    }

    clear() {
        this.reset();
    }

    // Check if position is valid
    isValidPosition(row, col) {
        return row >= 0 && row < this.size && col >= 0 && col < this.size;
    }

    // Get all neighbors (including diagonals)
    getAllNeighbors(row, col) {
        const neighbors = [];
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidPosition(newRow, newCol)) {
                    neighbors.push({ row: newRow, col: newCol });
                }
            }
        }
        return neighbors;
    }

    // Get orthogonal neighbors only (up, down, left, right)
    getOrthogonalNeighbors(row, col) {
        const neighbors = [];
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                neighbors.push({ row: newRow, col: newCol });
            }
        }
        return neighbors;
    }

    // Count tents in a row
    countTentsInRow(row) {
        let count = 0;
        for (let col = 0; col < this.size; col++) {
            if (this.playerGrid[row][col] === 'tent') count++;
        }
        return count;
    }

    // Count tents in a column
    countTentsInCol(col) {
        let count = 0;
        for (let row = 0; row < this.size; row++) {
            if (this.playerGrid[row][col] === 'tent') count++;
        }
        return count;
    }

    // Check if tents are touching (including diagonally)
    areTentsTouching() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.playerGrid[row][col] === 'tent') {
                    const neighbors = this.getAllNeighbors(row, col);
                    for (const neighbor of neighbors) {
                        if (this.playerGrid[neighbor.row][neighbor.col] === 'tent') {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    // Check if each tree has exactly one adjacent tent
    areTreesValid() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.trees[row][col] === 'T') {
                    const neighbors = this.getOrthogonalNeighbors(row, col);
                    let tentCount = 0;
                    for (const neighbor of neighbors) {
                        if (this.playerGrid[neighbor.row][neighbor.col] === 'tent') {
                            tentCount++;
                        }
                    }
                    if (tentCount !== 1) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    // Check if row and column counts match
    areCountsValid() {
        for (let row = 0; row < this.size; row++) {
            if (this.countTentsInRow(row) !== this.rowCounts[row]) {
                return false;
            }
        }

        for (let col = 0; col < this.size; col++) {
            if (this.countTentsInCol(col) !== this.colCounts[col]) {
                return false;
            }
        }

        return true;
    }

    // Validate the entire solution
    validateSolution() {
        const errors = [];

        // Check if tents are touching
        if (this.areTentsTouching()) {
            errors.push('Tents cannot touch each other, not even diagonally!');
        }

        // Check row counts
        for (let row = 0; row < this.size; row++) {
            const count = this.countTentsInRow(row);
            if (count !== this.rowCounts[row]) {
                errors.push(`Row ${row + 1}: Expected ${this.rowCounts[row]} tents, found ${count}`);
            }
        }

        // Check column counts
        for (let col = 0; col < this.size; col++) {
            const count = this.countTentsInCol(col);
            if (count !== this.colCounts[col]) {
                errors.push(`Column ${col + 1}: Expected ${this.colCounts[col]} tents, found ${count}`);
            }
        }

        // Check if trees have exactly one tent
        if (!this.areTreesValid()) {
            errors.push('Each tree must have exactly one tent adjacent to it (horizontally or vertically)');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Check if puzzle is solved
    isSolved() {
        return !this.areTentsTouching() &&
               this.areTreesValid() &&
               this.areCountsValid();
    }

    // Get hint for a valid tent placement
    getHint() {
        // Try to find a tree with no adjacent tent
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.trees[row][col] === 'T') {
                    const neighbors = this.getOrthogonalNeighbors(row, col);
                    const validSpots = neighbors.filter(n => {
                        if (this.playerGrid[n.row][n.col] !== '.') return false;
                        // Check if placing tent here would cause touching
                        const tentNeighbors = this.getAllNeighbors(n.row, n.col);
                        return !tentNeighbors.some(tn =>
                            this.playerGrid[tn.row][tn.col] === 'tent'
                        );
                    });

                    if (validSpots.length > 0) {
                        return validSpots[0];
                    }
                }
            }
        }
        return null;
    }

    // Save/load completion status
    saveCompletionStatus() {
        const key = `tents-trees-completed-${this.puzzleData.id}`;
        localStorage.setItem(key, 'true');
    }

    loadCompletionStatus() {
        const key = `tents-trees-completed-${this.puzzleData.id}`;
        return localStorage.getItem(key) === 'true';
    }

    // Save game state
    saveState() {
        const key = `tents-trees-state-${this.puzzleData.id}`;
        localStorage.setItem(key, JSON.stringify({
            playerGrid: this.playerGrid,
            history: this.history
        }));
    }

    // Load game state
    loadState() {
        const key = `tents-trees-state-${this.puzzleData.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
            const state = JSON.parse(saved);
            this.playerGrid = state.playerGrid;
            this.history = state.history || [];
            return true;
        }
        return false;
    }
}
