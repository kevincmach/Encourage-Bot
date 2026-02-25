type TileStyle = {
  background: string;
  text: string;
  fontSize: number;
};

const tileStyles: Record<number, TileStyle> = {
  0: { background: "#cdc1b4", text: "#cdc1b4", fontSize: 36 },
  2: { background: "#eee4da", text: "#776e65", fontSize: 36 },
  4: { background: "#ede0c8", text: "#776e65", fontSize: 36 },
  8: { background: "#f2b179", text: "#f9f6f2", fontSize: 36 },
  16: { background: "#f59563", text: "#f9f6f2", fontSize: 34 },
  32: { background: "#f67c5f", text: "#f9f6f2", fontSize: 34 },
  64: { background: "#f65e3b", text: "#f9f6f2", fontSize: 34 },
  128: { background: "#edcf72", text: "#f9f6f2", fontSize: 30 },
  256: { background: "#edcc61", text: "#f9f6f2", fontSize: 30 },
  512: { background: "#edc850", text: "#f9f6f2", fontSize: 30 },
  1024: { background: "#edc53f", text: "#f9f6f2", fontSize: 24 },
  2048: { background: "#edc22e", text: "#f9f6f2", fontSize: 24 },
};

export function getTileStyle(value: number): TileStyle {
  return (
    tileStyles[value] ?? {
      background: "#3c3a32",
      text: "#f9f6f2",
      fontSize: 22,
    }
  );
}
