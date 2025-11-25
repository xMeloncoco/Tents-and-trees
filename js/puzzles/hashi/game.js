// Game logic for Hashi (Bridges) puzzle

class HashiGame {
    constructor(puzzleData) {
        this.puzzleData = puzzleData;
        this.size = puzzleData.size;
        this.islands = puzzleData.islands.map(island => ({
            ...island,
            currentBridges: 0
        }));
        this.bridges = []; // { from: islandIndex, to: islandIndex, count: 1 or 2 }
        this.history = [];
        this.completed = this.loadCompletionStatus();
    }

    // Find island at position
    getIslandAt(row, col) {
        return this.islands.findIndex(island => island.row === row && island.col === col);
    }

    // Get neighbors for an island (only horizontal and vertical)
    getNeighbors(islandIndex) {
        const island = this.islands[islandIndex];
        const neighbors = [];

        // Check horizontal (right)
        for (let col = island.col + 1; col < this.size; col++) {
            const neighborIndex = this.getIslandAt(island.row, col);
            if (neighborIndex !== -1) {
                neighbors.push({ index: neighborIndex, direction: 'horizontal' });
                break;
            }
        }

        // Check horizontal (left)
        for (let col = island.col - 1; col >= 0; col--) {
            const neighborIndex = this.getIslandAt(island.row, col);
            if (neighborIndex !== -1) {
                neighbors.push({ index: neighborIndex, direction: 'horizontal' });
                break;
            }
        }

        // Check vertical (down)
        for (let row = island.row + 1; row < this.size; row++) {
            const neighborIndex = this.getIslandAt(row, island.col);
            if (neighborIndex !== -1) {
                neighbors.push({ index: neighborIndex, direction: 'vertical' });
                break;
            }
        }

        // Check vertical (up)
        for (let row = island.row - 1; row >= 0; row--) {
            const neighborIndex = this.getIslandAt(row, island.col);
            if (neighborIndex !== -1) {
                neighbors.push({ index: neighborIndex, direction: 'vertical' });
                break;
            }
        }

        return neighbors;
    }

    // Find existing bridge between two islands
    findBridge(island1, island2) {
        return this.bridges.find(bridge =>
            (bridge.from === island1 && bridge.to === island2) ||
            (bridge.from === island2 && bridge.to === island1)
        );
    }

    // Check if a bridge would cross existing bridges
    wouldCross(island1Index, island2Index) {
        const island1 = this.islands[island1Index];
        const island2 = this.islands[island2Index];

        for (const bridge of this.bridges) {
            const bridgeIsland1 = this.islands[bridge.from];
            const bridgeIsland2 = this.islands[bridge.to];

            // Check if this is a horizontal bridge and the new one is vertical (or vice versa)
            const existingIsHorizontal = bridgeIsland1.row === bridgeIsland2.row;
            const newIsHorizontal = island1.row === island2.row;

            if (existingIsHorizontal === newIsHorizontal) continue; // Same direction, can't cross

            if (existingIsHorizontal && !newIsHorizontal) {
                // Existing is horizontal, new is vertical
                const minCol = Math.min(bridgeIsland1.col, bridgeIsland2.col);
                const maxCol = Math.max(bridgeIsland1.col, bridgeIsland2.col);
                const bridgeRow = bridgeIsland1.row;

                const minRow = Math.min(island1.row, island2.row);
                const maxRow = Math.max(island1.row, island2.row);
                const newCol = island1.col;

                if (newCol > minCol && newCol < maxCol && bridgeRow > minRow && bridgeRow < maxRow) {
                    return true;
                }
            } else if (!existingIsHorizontal && newIsHorizontal) {
                // Existing is vertical, new is horizontal
                const minRow = Math.min(bridgeIsland1.row, bridgeIsland2.row);
                const maxRow = Math.max(bridgeIsland1.row, bridgeIsland2.row);
                const bridgeCol = bridgeIsland1.col;

                const minCol = Math.min(island1.col, island2.col);
                const maxCol = Math.max(island1.col, island2.col);
                const newRow = island1.row;

                if (bridgeCol > minCol && bridgeCol < maxCol && newRow > minRow && newRow < maxRow) {
                    return true;
                }
            }
        }

        return false;
    }

    // Toggle bridge between two islands
    toggleBridge(island1Index, island2Index) {
        if (island1Index === island2Index) return false;

        // Check if they're neighbors
        const neighbors = this.getNeighbors(island1Index);
        const isNeighbor = neighbors.some(n => n.index === island2Index);
        if (!isNeighbor) return false;

        const existingBridge = this.findBridge(island1Index, island2Index);

        // Save for undo
        this.history.push({
            type: 'toggle',
            island1: island1Index,
            island2: island2Index,
            oldCount: existingBridge ? existingBridge.count : 0
        });

        if (!existingBridge) {
            // Check if adding a bridge would cause crossing
            if (this.wouldCross(island1Index, island2Index)) {
                this.history.pop(); // Remove from history
                return false;
            }

            // Add new bridge
            this.bridges.push({
                from: island1Index,
                to: island2Index,
                count: 1
            });
            this.islands[island1Index].currentBridges += 1;
            this.islands[island2Index].currentBridges += 1;
        } else if (existingBridge.count === 1) {
            // Increase to 2 bridges
            existingBridge.count = 2;
            this.islands[island1Index].currentBridges += 1;
            this.islands[island2Index].currentBridges += 1;
        } else {
            // Remove bridge
            const index = this.bridges.indexOf(existingBridge);
            this.bridges.splice(index, 1);
            this.islands[island1Index].currentBridges -= 2;
            this.islands[island2Index].currentBridges -= 2;
        }

        return true;
    }

    // Undo last move
    undo() {
        if (this.history.length === 0) return false;

        const lastMove = this.history.pop();
        const existingBridge = this.findBridge(lastMove.island1, lastMove.island2);

        if (lastMove.oldCount === 0) {
            // Remove the bridge
            if (existingBridge) {
                const index = this.bridges.indexOf(existingBridge);
                this.bridges.splice(index, 1);
                this.islands[lastMove.island1].currentBridges -= existingBridge.count;
                this.islands[lastMove.island2].currentBridges -= existingBridge.count;
            }
        } else if (lastMove.oldCount === 1) {
            if (existingBridge) {
                if (existingBridge.count === 2) {
                    existingBridge.count = 1;
                    this.islands[lastMove.island1].currentBridges -= 1;
                    this.islands[lastMove.island2].currentBridges -= 1;
                } else {
                    // Was removed, add it back
                    this.bridges.push({
                        from: lastMove.island1,
                        to: lastMove.island2,
                        count: 1
                    });
                    this.islands[lastMove.island1].currentBridges += 1;
                    this.islands[lastMove.island2].currentBridges += 1;
                }
            }
        } else if (lastMove.oldCount === 2) {
            // Restore to 2 bridges
            if (existingBridge) {
                existingBridge.count = 2;
                this.islands[lastMove.island1].currentBridges += 1;
                this.islands[lastMove.island2].currentBridges += 1;
            } else {
                this.bridges.push({
                    from: lastMove.island1,
                    to: lastMove.island2,
                    count: 2
                });
                this.islands[lastMove.island1].currentBridges += 2;
                this.islands[lastMove.island2].currentBridges += 2;
            }
        }

        return true;
    }

    // Reset puzzle
    reset() {
        this.bridges = [];
        this.history = [];
        this.islands.forEach(island => island.currentBridges = 0);
    }

    // Check if all islands are connected (using DFS)
    areAllConnected() {
        if (this.islands.length === 0) return true;

        const visited = new Set();
        const stack = [0];

        while (stack.length > 0) {
            const current = stack.pop();
            if (visited.has(current)) continue;
            visited.add(current);

            // Find all connected islands
            for (const bridge of this.bridges) {
                if (bridge.from === current && !visited.has(bridge.to)) {
                    stack.push(bridge.to);
                } else if (bridge.to === current && !visited.has(bridge.from)) {
                    stack.push(bridge.from);
                }
            }
        }

        return visited.size === this.islands.length;
    }

    // Check if bridge counts match requirements
    areBridgeCountsValid() {
        return this.islands.every(island =>
            island.currentBridges === island.bridges
        );
    }

    // Validate solution
    validateSolution() {
        const errors = [];

        // Check bridge counts
        this.islands.forEach((island, index) => {
            if (island.currentBridges !== island.bridges) {
                errors.push(`Island at (${island.row + 1}, ${island.col + 1}): needs ${island.bridges} bridges, has ${island.currentBridges}`);
            }
        });

        // Check connectivity
        if (!this.areAllConnected()) {
            errors.push('Not all islands are connected!');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Check if solved
    isSolved() {
        return this.areBridgeCountsValid() && this.areAllConnected();
    }

    // Save/load completion status
    saveCompletionStatus() {
        const key = `hashi-completed-${this.puzzleData.id}`;
        localStorage.setItem(key, 'true');
    }

    loadCompletionStatus() {
        const key = `hashi-completed-${this.puzzleData.id}`;
        return localStorage.getItem(key) === 'true';
    }

    // Save/load game state
    saveState() {
        const key = `hashi-state-${this.puzzleData.id}`;
        localStorage.setItem(key, JSON.stringify({
            bridges: this.bridges,
            islands: this.islands,
            history: this.history
        }));
    }

    loadState() {
        const key = `hashi-state-${this.puzzleData.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
            const state = JSON.parse(saved);
            this.bridges = state.bridges;
            this.islands = state.islands;
            this.history = state.history || [];
            return true;
        }
        return false;
    }
}
