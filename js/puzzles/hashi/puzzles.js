// Puzzle data for Hashi (Bridges)
// Format: Islands are defined by their position and required number of bridges
// Grid size determines the play area

const HASHI_PUZZLES = [
    // Easy puzzles (7x7)
    {
        id: 1,
        difficulty: 'Easy',
        size: 7,
        islands: [
            { row: 0, col: 1, bridges: 2 },
            { row: 0, col: 5, bridges: 2 },
            { row: 2, col: 1, bridges: 3 },
            { row: 2, col: 5, bridges: 3 },
            { row: 4, col: 1, bridges: 2 },
            { row: 4, col: 5, bridges: 2 },
            { row: 6, col: 1, bridges: 2 },
            { row: 6, col: 5, bridges: 2 }
        ]
    },
    {
        id: 2,
        difficulty: 'Easy',
        size: 7,
        islands: [
            { row: 1, col: 1, bridges: 3 },
            { row: 1, col: 3, bridges: 2 },
            { row: 1, col: 5, bridges: 2 },
            { row: 3, col: 1, bridges: 2 },
            { row: 3, col: 3, bridges: 4 },
            { row: 3, col: 5, bridges: 2 },
            { row: 5, col: 1, bridges: 2 },
            { row: 5, col: 3, bridges: 2 },
            { row: 5, col: 5, bridges: 3 }
        ]
    },
    {
        id: 3,
        difficulty: 'Easy',
        size: 8,
        islands: [
            { row: 0, col: 2, bridges: 2 },
            { row: 0, col: 5, bridges: 3 },
            { row: 2, col: 0, bridges: 2 },
            { row: 2, col: 2, bridges: 4 },
            { row: 2, col: 5, bridges: 3 },
            { row: 2, col: 7, bridges: 1 },
            { row: 4, col: 2, bridges: 2 },
            { row: 4, col: 5, bridges: 2 },
            { row: 6, col: 0, bridges: 1 },
            { row: 6, col: 2, bridges: 1 },
            { row: 6, col: 5, bridges: 2 },
            { row: 6, col: 7, bridges: 1 }
        ]
    },
    // Medium puzzles
    {
        id: 4,
        difficulty: 'Medium',
        size: 9,
        islands: [
            { row: 0, col: 2, bridges: 2 },
            { row: 0, col: 6, bridges: 2 },
            { row: 2, col: 0, bridges: 2 },
            { row: 2, col: 2, bridges: 4 },
            { row: 2, col: 4, bridges: 3 },
            { row: 2, col: 6, bridges: 3 },
            { row: 2, col: 8, bridges: 2 },
            { row: 4, col: 2, bridges: 2 },
            { row: 4, col: 4, bridges: 3 },
            { row: 4, col: 6, bridges: 2 },
            { row: 6, col: 0, bridges: 1 },
            { row: 6, col: 2, bridges: 3 },
            { row: 6, col: 4, bridges: 2 },
            { row: 6, col: 6, bridges: 3 },
            { row: 6, col: 8, bridges: 1 },
            { row: 8, col: 2, bridges: 1 },
            { row: 8, col: 6, bridges: 1 }
        ]
    },
    {
        id: 5,
        difficulty: 'Medium',
        size: 10,
        islands: [
            { row: 1, col: 1, bridges: 3 },
            { row: 1, col: 4, bridges: 3 },
            { row: 1, col: 8, bridges: 2 },
            { row: 3, col: 1, bridges: 2 },
            { row: 3, col: 4, bridges: 5 },
            { row: 3, col: 6, bridges: 3 },
            { row: 3, col: 8, bridges: 3 },
            { row: 5, col: 2, bridges: 2 },
            { row: 5, col: 4, bridges: 3 },
            { row: 5, col: 6, bridges: 4 },
            { row: 5, col: 8, bridges: 2 },
            { row: 7, col: 2, bridges: 3 },
            { row: 7, col: 4, bridges: 2 },
            { row: 7, col: 6, bridges: 2 },
            { row: 7, col: 8, bridges: 2 },
            { row: 9, col: 2, bridges: 1 },
            { row: 9, col: 4, bridges: 1 },
            { row: 9, col: 6, bridges: 1 },
            { row: 9, col: 8, bridges: 1 }
        ]
    },
    // Hard puzzles
    {
        id: 6,
        difficulty: 'Hard',
        size: 11,
        islands: [
            { row: 0, col: 3, bridges: 2 },
            { row: 0, col: 7, bridges: 2 },
            { row: 2, col: 1, bridges: 3 },
            { row: 2, col: 3, bridges: 4 },
            { row: 2, col: 5, bridges: 2 },
            { row: 2, col: 7, bridges: 4 },
            { row: 2, col: 9, bridges: 3 },
            { row: 4, col: 1, bridges: 2 },
            { row: 4, col: 3, bridges: 3 },
            { row: 4, col: 5, bridges: 5 },
            { row: 4, col: 7, bridges: 3 },
            { row: 4, col: 9, bridges: 2 },
            { row: 6, col: 3, bridges: 3 },
            { row: 6, col: 5, bridges: 4 },
            { row: 6, col: 7, bridges: 3 },
            { row: 8, col: 1, bridges: 2 },
            { row: 8, col: 3, bridges: 3 },
            { row: 8, col: 5, bridges: 2 },
            { row: 8, col: 7, bridges: 3 },
            { row: 8, col: 9, bridges: 2 },
            { row: 10, col: 3, bridges: 1 },
            { row: 10, col: 5, bridges: 2 },
            { row: 10, col: 7, bridges: 1 }
        ]
    },
    {
        id: 7,
        difficulty: 'Hard',
        size: 12,
        islands: [
            { row: 1, col: 2, bridges: 3 },
            { row: 1, col: 5, bridges: 2 },
            { row: 1, col: 9, bridges: 3 },
            { row: 3, col: 0, bridges: 2 },
            { row: 3, col: 2, bridges: 4 },
            { row: 3, col: 5, bridges: 5 },
            { row: 3, col: 7, bridges: 2 },
            { row: 3, col: 9, bridges: 4 },
            { row: 3, col: 11, bridges: 2 },
            { row: 5, col: 2, bridges: 3 },
            { row: 5, col: 5, bridges: 4 },
            { row: 5, col: 7, bridges: 3 },
            { row: 5, col: 9, bridges: 2 },
            { row: 7, col: 0, bridges: 1 },
            { row: 7, col: 2, bridges: 2 },
            { row: 7, col: 5, bridges: 4 },
            { row: 7, col: 7, bridges: 3 },
            { row: 7, col: 9, bridges: 3 },
            { row: 7, col: 11, bridges: 1 },
            { row: 9, col: 2, bridges: 2 },
            { row: 9, col: 5, bridges: 2 },
            { row: 9, col: 7, bridges: 2 },
            { row: 9, col: 9, bridges: 2 },
            { row: 11, col: 2, bridges: 1 },
            { row: 11, col: 5, bridges: 1 },
            { row: 11, col: 7, bridges: 1 },
            { row: 11, col: 9, bridges: 1 }
        ]
    },
    {
        id: 8,
        difficulty: 'Hard',
        size: 12,
        islands: [
            { row: 0, col: 4, bridges: 2 },
            { row: 0, col: 7, bridges: 3 },
            { row: 2, col: 2, bridges: 3 },
            { row: 2, col: 4, bridges: 5 },
            { row: 2, col: 7, bridges: 4 },
            { row: 2, col: 9, bridges: 2 },
            { row: 4, col: 0, bridges: 2 },
            { row: 4, col: 2, bridges: 4 },
            { row: 4, col: 4, bridges: 4 },
            { row: 4, col: 7, bridges: 3 },
            { row: 4, col: 9, bridges: 3 },
            { row: 4, col: 11, bridges: 2 },
            { row: 6, col: 2, bridges: 2 },
            { row: 6, col: 4, bridges: 3 },
            { row: 6, col: 7, bridges: 5 },
            { row: 6, col: 9, bridges: 2 },
            { row: 8, col: 0, bridges: 1 },
            { row: 8, col: 2, bridges: 2 },
            { row: 8, col: 4, bridges: 3 },
            { row: 8, col: 7, bridges: 4 },
            { row: 8, col: 9, bridges: 3 },
            { row: 8, col: 11, bridges: 1 },
            { row: 10, col: 4, bridges: 1 },
            { row: 10, col: 7, bridges: 2 },
            { row: 10, col: 9, bridges: 1 },
            { row: 11, col: 7, bridges: 1 }
        ]
    }
];
