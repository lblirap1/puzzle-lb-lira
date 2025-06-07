//Simple BFS solver for sliding puzzles (returns the shortest path of moves)

export function solvePuzzle(pieces, gridSize) {
  const size = pieces.length;
  const start = pieces.map(p => p.currentPosition);
  const goal = pieces.map(p => p.originalPosition);

  // Helper to serialize state for visited set
  const serialize = arr => arr.join(',');

  // Find the blank (empty) index
  const getBlank = arr => arr.indexOf(size - 1);

  // Get possible moves (indices adjacent to blank)
  function getMoves(state) {
    const blank = getBlank(state);
    const moves = [];
    const row = Math.floor(blank / gridSize);
    const col = blank % gridSize;
    if (row > 0) moves.push(blank - gridSize); // up
    if (row < gridSize - 1) moves.push(blank + gridSize); // down
    if (col > 0) moves.push(blank - 1); // left
    if (col < gridSize - 1) moves.push(blank + 1); // right
    return moves;
  }

  // BFS
  const queue = [{ state: start, path: [] }];
  const visited = new Set([serialize(start)]);

  while (queue.length) {
    const { state, path } = queue.shift();
    if (serialize(state) === serialize(goal)) {
      return [start, ...path];
    }
    const blank = getBlank(state);
    for (const moveIdx of getMoves(state)) {
      const newState = [...state];
      // Swap blank and moveIdx
      [newState[blank], newState[moveIdx]] = [newState[moveIdx], newState[blank]];
      const key = serialize(newState);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({
          state: newState,
          path: [...path, { state: newState, movedPieceIndex: state[moveIdx] }]
        });
      }
    }
  }
  return null; // No solution found
}

