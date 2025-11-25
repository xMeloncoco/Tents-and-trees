// Renderer for Tents and Trees puzzle

class TentsAndTreesRenderer {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;
        this.cellSize = 50;
        this.padding = 40;
        this.setupCanvas();
    }

    setupCanvas() {
        const totalSize = this.game.size * this.cellSize + this.padding * 2;
        this.canvas.width = totalSize;
        this.canvas.height = totalSize;
    }

    // Convert canvas coordinates to grid coordinates
    getGridPosition(x, y) {
        const col = Math.floor((x - this.padding) / this.cellSize);
        const row = Math.floor((y - this.padding) / this.cellSize);

        if (row >= 0 && row < this.game.size && col >= 0 && col < this.game.size) {
            return { row, col };
        }
        return null;
    }

    // Draw the entire game board
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGrid();
        this.drawRowCounts();
        this.drawColCounts();
        this.drawTrees();
        this.drawPlayerMoves();
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e0e6ed';
        this.ctx.lineWidth = 1;

        // Draw grid lines
        for (let i = 0; i <= this.game.size; i++) {
            // Vertical lines
            const x = this.padding + i * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.padding);
            this.ctx.lineTo(x, this.padding + this.game.size * this.cellSize);
            this.ctx.stroke();

            // Horizontal lines
            const y = this.padding + i * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(this.padding, y);
            this.ctx.lineTo(this.padding + this.game.size * this.cellSize, y);
            this.ctx.stroke();
        }

        // Fill cells with alternating colors
        for (let row = 0; row < this.game.size; row++) {
            for (let col = 0; col < this.game.size; col++) {
                const x = this.padding + col * this.cellSize;
                const y = this.padding + row * this.cellSize;

                if ((row + col) % 2 === 0) {
                    this.ctx.fillStyle = '#f9fafb';
                } else {
                    this.ctx.fillStyle = '#ffffff';
                }
                this.ctx.fillRect(x, y, this.cellSize, this.cellSize);
            }
        }
    }

    drawRowCounts() {
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        for (let row = 0; row < this.game.size; row++) {
            const y = this.padding + row * this.cellSize + this.cellSize / 2;
            const currentCount = this.game.countTentsInRow(row);
            const expectedCount = this.game.rowCounts[row];

            // Color code based on correctness
            if (currentCount > expectedCount) {
                this.ctx.fillStyle = '#e74c3c'; // Red if too many
            } else if (currentCount === expectedCount) {
                this.ctx.fillStyle = '#50c878'; // Green if correct
            } else {
                this.ctx.fillStyle = '#7f8c8d'; // Gray if incomplete
            }

            // Draw on left side
            this.ctx.fillText(expectedCount, this.padding / 2, y);
            // Draw on right side
            this.ctx.fillText(expectedCount, this.padding + this.game.size * this.cellSize + this.padding / 2, y);
        }
    }

    drawColCounts() {
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        for (let col = 0; col < this.game.size; col++) {
            const x = this.padding + col * this.cellSize + this.cellSize / 2;
            const currentCount = this.game.countTentsInCol(col);
            const expectedCount = this.game.colCounts[col];

            // Color code based on correctness
            if (currentCount > expectedCount) {
                this.ctx.fillStyle = '#e74c3c'; // Red if too many
            } else if (currentCount === expectedCount) {
                this.ctx.fillStyle = '#50c878'; // Green if correct
            } else {
                this.ctx.fillStyle = '#7f8c8d'; // Gray if incomplete
            }

            // Draw on top
            this.ctx.fillText(expectedCount, x, this.padding / 2);
            // Draw on bottom
            this.ctx.fillText(expectedCount, x, this.padding + this.game.size * this.cellSize + this.padding / 2);
        }
    }

    drawTrees() {
        this.ctx.font = '32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        for (let row = 0; row < this.game.size; row++) {
            for (let col = 0; col < this.game.size; col++) {
                if (this.game.trees[row][col] === 'T') {
                    const x = this.padding + col * this.cellSize + this.cellSize / 2;
                    const y = this.padding + row * this.cellSize + this.cellSize / 2;
                    this.ctx.fillText('🌲', x, y);
                }
            }
        }
    }

    drawPlayerMoves() {
        for (let row = 0; row < this.game.size; row++) {
            for (let col = 0; col < this.game.size; col++) {
                const state = this.game.getCellState(row, col);
                const x = this.padding + col * this.cellSize + this.cellSize / 2;
                const y = this.padding + row * this.cellSize + this.cellSize / 2;

                if (state === 'tent') {
                    // Draw tent
                    this.ctx.font = '32px Arial';
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText('⛺', x, y);
                } else if (state === 'grass') {
                    // Draw X for grass/no tent
                    this.ctx.font = 'bold 24px Arial';
                    this.ctx.fillStyle = '#95a5a6';
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText('×', x, y);
                }
            }
        }
    }

    // Highlight errors (optional, for check solution)
    highlightErrors() {
        // Check for touching tents
        for (let row = 0; row < this.game.size; row++) {
            for (let col = 0; col < this.game.size; col++) {
                if (this.game.playerGrid[row][col] === 'tent') {
                    const neighbors = this.game.getAllNeighbors(row, col);
                    const hasTouchingTent = neighbors.some(n =>
                        this.game.playerGrid[n.row][n.col] === 'tent'
                    );

                    if (hasTouchingTent) {
                        const x = this.padding + col * this.cellSize;
                        const y = this.padding + row * this.cellSize;
                        this.ctx.strokeStyle = '#e74c3c';
                        this.ctx.lineWidth = 3;
                        this.ctx.strokeRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
                    }
                }
            }
        }
    }
}
