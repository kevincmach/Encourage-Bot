export const GRID_SIZE = 4;

export type Grid = number[][];

export interface GameState {
  grid: Grid;
  score: number;
  bestScore: number;
  gameOver: boolean;
  won: boolean;
}

export function createEmptyGrid(): Grid {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

function getEmptyCells(grid: Grid): [number, number][] {
  const empty: [number, number][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  return empty;
}

export function addRandomTile(grid: Grid): Grid {
  const empty = getEmptyCells(grid);
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newGrid = grid.map((row) => [...row]);
  newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
}

export function initGrid(): Grid {
  let grid = createEmptyGrid();
  grid = addRandomTile(grid);
  grid = addRandomTile(grid);
  return grid;
}

// Slide a single row to the left, merging tiles
function slideRow(row: number[]): { newRow: number[]; score: number } {
  // Remove zeros
  let filtered = row.filter((v) => v !== 0);
  let score = 0;

  // Merge adjacent equal tiles
  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered[i + 1] = 0;
      i++; // skip next since it was merged
    }
  }

  // Remove zeros from merges
  filtered = filtered.filter((v) => v !== 0);

  // Pad with zeros
  while (filtered.length < GRID_SIZE) {
    filtered.push(0);
  }

  return { newRow: filtered, score };
}

export type Direction = "left" | "right" | "up" | "down";

function rotateGrid90CW(grid: Grid): Grid {
  const n = grid.length;
  const rotated = createEmptyGrid();
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      rotated[c][n - 1 - r] = grid[r][c];
    }
  }
  return rotated;
}

function rotateGrid90CCW(grid: Grid): Grid {
  const n = grid.length;
  const rotated = createEmptyGrid();
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      rotated[n - 1 - c][r] = grid[r][c];
    }
  }
  return rotated;
}

function reverseRows(grid: Grid): Grid {
  return grid.map((row) => [...row].reverse());
}

export function move(
  grid: Grid,
  direction: Direction
): { grid: Grid; score: number; moved: boolean } {
  let workGrid: Grid;

  // Transform so we always slide left
  switch (direction) {
    case "left":
      workGrid = grid.map((row) => [...row]);
      break;
    case "right":
      workGrid = reverseRows(grid);
      break;
    case "up":
      workGrid = rotateGrid90CCW(grid);
      break;
    case "down":
      workGrid = rotateGrid90CW(grid);
      break;
  }

  let totalScore = 0;
  const newGrid = createEmptyGrid();

  for (let r = 0; r < GRID_SIZE; r++) {
    const { newRow, score } = slideRow(workGrid[r]);
    newGrid[r] = newRow;
    totalScore += score;
  }

  // Transform back
  let resultGrid: Grid;
  switch (direction) {
    case "left":
      resultGrid = newGrid;
      break;
    case "right":
      resultGrid = reverseRows(newGrid);
      break;
    case "up":
      resultGrid = rotateGrid90CW(newGrid);
      break;
    case "down":
      resultGrid = rotateGrid90CCW(newGrid);
      break;
  }

  // Check if anything actually moved
  let moved = false;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] !== resultGrid[r][c]) {
        moved = true;
        break;
      }
    }
    if (moved) break;
  }

  return { grid: resultGrid, score: totalScore, moved };
}

export function hasWon(grid: Grid): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 2048) return true;
    }
  }
  return false;
}

export function isGameOver(grid: Grid): boolean {
  // If there are empty cells, game is not over
  if (getEmptyCells(grid).length > 0) return false;

  // Check if any adjacent tiles can merge
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (c < GRID_SIZE - 1 && val === grid[r][c + 1]) return false;
      if (r < GRID_SIZE - 1 && val === grid[r + 1][c]) return false;
    }
  }

  return true;
}
