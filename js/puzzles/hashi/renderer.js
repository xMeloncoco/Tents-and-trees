// Renderer for Hashi (Bridges) puzzle

class HashiRenderer {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;
        this.cellSize = 50;
        this.islandRadius = 20;
        this.setupCanvas();
    }

    setupCanvas() {
        const totalSize = this.game.size * this.cellSize + 100;
        this.canvas.width = totalSize;
        this.canvas.height = totalSize;
    }

    // Convert grid coordinates to canvas coordinates
    gridToCanvas(row, col) {
        return {
            x: 50 + col * this.cellSize,
            y: 50 + row * this.cellSize
        };
    }

    // Convert canvas coordinates to grid coordinates
    canvasToGrid(x, y) {
        const col = Math.round((x - 50) / this.cellSize);
        const row = Math.round((y - 50) / this.cellSize);
        return { row, col };
    }

    // Find island near click position
    findIslandNearClick(x, y) {
        const pos = this.canvasToGrid(x, y);

        for (let i = 0; i < this.game.islands.length; i++) {
            const island = this.game.islands[i];
            const distance = Math.sqrt(
                Math.pow(island.row - pos.row, 2) +
                Math.pow(island.col - pos.col, 2)
            );

            if (distance < 0.6) { // Within island radius
                return i;
            }
        }

        return -1;
    }

    // Find potential bridge click (between two islands)
    findBridgeClick(x, y) {
        const pos = this.canvasToGrid(x, y);
        const threshold = 0.5;

        // Check all pairs of islands
        for (let i = 0; i < this.game.islands.length; i++) {
            const neighbors = this.game.getNeighbors(i);

            for (const neighbor of neighbors) {
                const island1 = this.game.islands[i];
                const island2 = this.game.islands[neighbor.index];

                // Check if click is on the line between these islands
                if (neighbor.direction === 'horizontal') {
                    const minCol = Math.min(island1.col, island2.col);
                    const maxCol = Math.max(island1.col, island2.col);
                    const row = island1.row;

                    if (Math.abs(pos.row - row) < threshold &&
                        pos.col > minCol && pos.col < maxCol) {
                        return { island1: i, island2: neighbor.index };
                    }
                } else {
                    const minRow = Math.min(island1.row, island2.row);
                    const maxRow = Math.max(island1.row, island2.row);
                    const col = island1.col;

                    if (Math.abs(pos.col - col) < threshold &&
                        pos.row > minRow && pos.row < maxRow) {
                        return { island1: i, island2: neighbor.index };
                    }
                }
            }
        }

        return null;
    }

    // Draw the entire game board
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background
        this.ctx.fillStyle = '#f0f4f8';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw bridges first (so islands appear on top)
        this.drawBridges();

        // Draw islands
        this.drawIslands();
    }

    drawIslands() {
        this.game.islands.forEach(island => {
            const pos = this.gridToCanvas(island.row, island.col);

            // Draw island circle
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, this.islandRadius, 0, Math.PI * 2);

            // Color based on bridge count
            if (island.currentBridges === island.bridges) {
                this.ctx.fillStyle = '#50c878'; // Green if complete
            } else if (island.currentBridges > island.bridges) {
                this.ctx.fillStyle = '#e74c3c'; // Red if too many
            } else {
                this.ctx.fillStyle = '#4a90e2'; // Blue if incomplete
            }

            this.ctx.fill();
            this.ctx.strokeStyle = '#2c3e50';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Draw number
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(island.bridges, pos.x, pos.y);
        });
    }

    drawBridges() {
        this.game.bridges.forEach(bridge => {
            const island1 = this.game.islands[bridge.from];
            const island2 = this.game.islands[bridge.to];

            const pos1 = this.gridToCanvas(island1.row, island1.col);
            const pos2 = this.gridToCanvas(island2.row, island2.col);

            this.ctx.strokeStyle = '#7f8c8d';
            this.ctx.lineWidth = 3;

            if (bridge.count === 1) {
                // Draw single bridge
                this.ctx.beginPath();
                this.ctx.moveTo(pos1.x, pos1.y);
                this.ctx.lineTo(pos2.x, pos2.y);
                this.ctx.stroke();
            } else {
                // Draw double bridge (parallel lines)
                const isHorizontal = island1.row === island2.row;
                const offset = 4;

                this.ctx.beginPath();
                if (isHorizontal) {
                    this.ctx.moveTo(pos1.x, pos1.y - offset);
                    this.ctx.lineTo(pos2.x, pos2.y - offset);
                    this.ctx.moveTo(pos1.x, pos1.y + offset);
                    this.ctx.lineTo(pos2.x, pos2.y + offset);
                } else {
                    this.ctx.moveTo(pos1.x - offset, pos1.y);
                    this.ctx.lineTo(pos2.x - offset, pos2.y);
                    this.ctx.moveTo(pos1.x + offset, pos1.y);
                    this.ctx.lineTo(pos2.x + offset, pos2.y);
                }
                this.ctx.stroke();
            }
        });
    }

    // Highlight errors
    highlightErrors() {
        this.game.islands.forEach((island, index) => {
            if (island.currentBridges !== island.bridges) {
                const pos = this.gridToCanvas(island.row, island.col);

                this.ctx.strokeStyle = '#e74c3c';
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.arc(pos.x, pos.y, this.islandRadius + 5, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        });
    }

    // Draw hover effect for potential bridge
    drawHoverBridge(island1Index, island2Index) {
        if (island1Index === -1 || island2Index === -1) return;

        const island1 = this.game.islands[island1Index];
        const island2 = this.game.islands[island2Index];

        const pos1 = this.gridToCanvas(island1.row, island1.col);
        const pos2 = this.gridToCanvas(island2.row, island2.col);

        this.ctx.strokeStyle = 'rgba(74, 144, 226, 0.3)';
        this.ctx.lineWidth = 5;
        this.ctx.beginPath();
        this.ctx.moveTo(pos1.x, pos1.y);
        this.ctx.lineTo(pos2.x, pos2.y);
        this.ctx.stroke();
    }
}
