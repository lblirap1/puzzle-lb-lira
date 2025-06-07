// Simple A* solver for sliding puzzles (returns the shortest path of moves)

type PuzzleState = number[];
type PathStep = { state: PuzzleState; movedPieceIndex: number };

function serialize(state: PuzzleState): string {
  return state.join(",");
}

function manhattan(state: PuzzleState, goal: PuzzleState, gridSize: number): number {
  let dist = 0;
  for (let i = 0; i < state.length; i++) {
    if (state[i] === state.length - 1) continue; // skip blank
    const currRow = Math.floor(i / gridSize);
    const currCol = i % gridSize;
    const goalIdx = goal.indexOf(state[i]);
    const goalRow = Math.floor(goalIdx / gridSize);
    const goalCol = goalIdx % gridSize;
    dist += Math.abs(currRow - goalRow) + Math.abs(currCol - goalCol);
  }
  return dist;
}

function getBlank(state: PuzzleState): number {
  return state.indexOf(state.length - 1);
}

function getMoves(state: PuzzleState, gridSize: number): number[] {
  const blank = getBlank(state);
  const moves: number[] = [];
  const row = Math.floor(blank / gridSize);
  const col = blank % gridSize;
  if (row > 0) moves.push(blank - gridSize); // up
  if (row < gridSize - 1) moves.push(blank + gridSize); // down
  if (col > 0) moves.push(blank - 1); // left
  if (col < gridSize - 1) moves.push(blank + 1); // right
  return moves;
}

export function solvePuzzle(
  start: number[], // state: tile ID at each position
  gridSize: number,
  maxNodes = 100000
): PathStep[] | null {
  const size = start.length;
  const goal = Array.from({ length: size }, (_, i) => i);

  type Node = {
    state: PuzzleState;
    path: PathStep[];
    g: number; // cost so far
    f: number; // estimated total cost
  };

  const open: Node[] = [{
    state: start,
    path: [],
    g: 0,
    f: manhattan(start, goal, gridSize)
  }];
  const visited = new Set<string>([serialize(start)]);
  let nodes = 0;

  while (open.length > 0 && nodes < maxNodes) {
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    nodes++;

    if (serialize(current.state) === serialize(goal)) {
      return [{ state: start, movedPieceIndex: -1 }, ...current.path];
    }

    const blank = getBlank(current.state);
    for (const moveIdx of getMoves(current.state, gridSize)) {
      const newState = [...current.state];
      [newState[blank], newState[moveIdx]] = [newState[moveIdx], newState[blank]];
      const key = serialize(newState);
      if (!visited.has(key)) {
        visited.add(key);
        const newPath = [...current.path, { state: newState, movedPieceIndex: current.state[moveIdx] }];
        const g = current.g + 1;
        const f = g + manhattan(newState, goal, gridSize);
        open.push({ state: newState, path: newPath, g, f });
      }
    }
  }
  return null;
}

