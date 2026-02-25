import React, { useState, useCallback, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  StatusBar,
  SafeAreaView,
} from "react-native";
import {
  initGrid,
  move,
  addRandomTile,
  hasWon,
  isGameOver,
  GRID_SIZE,
  Direction,
  GameState,
} from "./src/gameLogic";
import { getTileStyle } from "./src/tileColors";

const SCREEN_WIDTH = Dimensions.get("window").width;
const BOARD_PADDING = 8;
const TILE_MARGIN = 6;
const BOARD_SIZE = Math.min(SCREEN_WIDTH - 32, 400);
const TILE_SIZE =
  (BOARD_SIZE - BOARD_PADDING * 2 - TILE_MARGIN * (GRID_SIZE + 1)) / GRID_SIZE;

function Tile({ value }: { value: number }) {
  const style = getTileStyle(value);
  return (
    <View
      style={[
        styles.tile,
        {
          width: TILE_SIZE,
          height: TILE_SIZE,
          backgroundColor: style.background,
        },
      ]}
    >
      {value > 0 && (
        <Text
          style={[styles.tileText, { color: style.text, fontSize: style.fontSize }]}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {value}
        </Text>
      )}
    </View>
  );
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    grid: initGrid(),
    score: 0,
    bestScore: 0,
    gameOver: false,
    won: false,
  }));

  const isAnimating = useRef(false);

  const handleMove = useCallback(
    (direction: Direction) => {
      if (isAnimating.current || gameState.gameOver) return;

      isAnimating.current = true;

      setGameState((prev) => {
        const result = move(prev.grid, direction);
        if (!result.moved) {
          isAnimating.current = false;
          return prev;
        }

        const newGrid = addRandomTile(result.grid);
        const newScore = prev.score + result.score;
        const won = !prev.won && hasWon(newGrid);
        const gameOver = isGameOver(newGrid);

        isAnimating.current = false;

        return {
          grid: newGrid,
          score: newScore,
          bestScore: Math.max(prev.bestScore, newScore),
          gameOver,
          won: prev.won || won,
        };
      });
    },
    [gameState.gameOver]
  );

  const SWIPE_THRESHOLD = 30;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gestureState) => {
        const { dx, dy } = gestureState;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) < SWIPE_THRESHOLD) return;

        if (absDx > absDy) {
          handleMove(dx > 0 ? "right" : "left");
        } else {
          handleMove(dy > 0 ? "down" : "up");
        }
      },
    })
  ).current;

  const resetGame = useCallback(() => {
    setGameState((prev) => ({
      grid: initGrid(),
      score: 0,
      bestScore: prev.bestScore,
      gameOver: false,
      won: false,
    }));
    isAnimating.current = false;
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>2048</Text>
          <View style={styles.scoresRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>SCORE</Text>
              <Text style={styles.scoreValue}>{gameState.score}</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>BEST</Text>
              <Text style={styles.scoreValue}>{gameState.bestScore}</Text>
            </View>
          </View>
        </View>

        {/* Subtitle + New Game */}
        <View style={styles.subHeader}>
          <Text style={styles.subtitle}>
            Swipe to join the numbers and get to{" "}
            <Text style={styles.boldText}>2048!</Text>
          </Text>
          <TouchableOpacity style={styles.newGameBtn} onPress={resetGame}>
            <Text style={styles.newGameText}>New Game</Text>
          </TouchableOpacity>
        </View>

        {/* Board */}
        <View
          style={[
            styles.board,
            { width: BOARD_SIZE, height: BOARD_SIZE },
          ]}
          {...panResponder.panHandlers}
        >
          {gameState.grid.map((row, r) => (
            <View key={r} style={styles.row}>
              {row.map((value, c) => (
                <Tile key={`${r}-${c}`} value={value} />
              ))}
            </View>
          ))}

          {/* Game Over Overlay */}
          {gameState.gameOver && (
            <View style={styles.overlay}>
              <Text style={styles.overlayText}>Game Over!</Text>
              <TouchableOpacity style={styles.tryAgainBtn} onPress={resetGame}>
                <Text style={styles.tryAgainText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Win Overlay */}
          {gameState.won && !gameState.gameOver && (
            <View style={[styles.overlay, styles.winOverlay]}>
              <Text style={styles.overlayText}>You Win!</Text>
              <TouchableOpacity
                style={styles.tryAgainBtn}
                onPress={() =>
                  setGameState((prev) => ({ ...prev, won: false }))
                }
              >
                <Text style={styles.tryAgainText}>Keep Going</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.instructions}>
          Swipe in any direction to move the tiles.{"\n"}
          When two tiles with the same number touch, they merge into one!
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#faf8ef",
  },
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  header: {
    width: BOARD_SIZE,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#776e65",
  },
  scoresRow: {
    flexDirection: "row",
    gap: 8,
  },
  scoreBox: {
    backgroundColor: "#bbada0",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 70,
  },
  scoreLabel: {
    color: "#eee4da",
    fontSize: 11,
    fontWeight: "bold",
  },
  scoreValue: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
  },
  subHeader: {
    width: BOARD_SIZE,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  subtitle: {
    color: "#776e65",
    fontSize: 14,
    flex: 1,
    marginRight: 12,
  },
  boldText: {
    fontWeight: "bold",
  },
  newGameBtn: {
    backgroundColor: "#8f7a66",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  newGameText: {
    color: "#f9f6f2",
    fontSize: 14,
    fontWeight: "bold",
  },
  board: {
    backgroundColor: "#bbada0",
    borderRadius: 8,
    padding: BOARD_PADDING,
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
  },
  tile: {
    margin: TILE_MARGIN / 2,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  tileText: {
    fontWeight: "bold",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(238,228,218,0.73)",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  winOverlay: {
    backgroundColor: "rgba(237,194,46,0.5)",
  },
  overlayText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#776e65",
    marginBottom: 16,
  },
  tryAgainBtn: {
    backgroundColor: "#8f7a66",
    borderRadius: 6,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  tryAgainText: {
    color: "#f9f6f2",
    fontSize: 18,
    fontWeight: "bold",
  },
  instructions: {
    marginTop: 20,
    color: "#776e65",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
});
