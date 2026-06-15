"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const emptyBoard = Array(9)
    .fill(null)
    .map(() => Array(9).fill(""));

  const [board, setBoard] = useState<string[][]>(emptyBoard);
  const [initialBoard, setInitialBoard] = useState<string[][]>(emptyBoard);
  const [solution, setSolution] = useState<string[][]>([]);

  const [isSolved, setIsSolved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [error, setError] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [diff, setDifficulty] = useState("easy");
  const [won, setWon] = useState(false);

  const [stats] = useState({
    time: 0,
    backtracks: 0,
  });

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;

    if (gameStarted) {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [gameStarted]);

  const formattedTime = `${Math.floor(seconds / 60)}:${(seconds % 60)
    .toString()
    .padStart(2, "0")}`;

  const handleChange = (row: number, col: number, value: string) => {
    if (initialBoard[row][col] !== "") return;

    if (value === "" || /^[1-9]$/.test(value)) {
      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = value;
      setBoard(newBoard);
    }

    if (value !== "" && col < 8) {
      setTimeout(() => {
        document.getElementById(`${row}-${col + 1}`)?.focus();
      }, 0);
    }
  };
  const hasPuzzle = board.some((row) => row.some((cell) => cell !== ""));

  const handleStart = () => {
    if (!hasPuzzle || won || loading) return;
    setSeconds(0);
    setGameStarted(true);
    setError("");
  };
  const validateBoard = () => {
    const nums = board.map((row) =>
      row.map((cell) => (cell === "" ? 0 : Number(cell)))
    );

    for (let i = 0; i < 9; i++) {
      const seen = new Set<number>();

      for (let j = 0; j < 9; j++) {
        const num = nums[i][j];

        if (num === 0) continue;
        if (seen.has(num)) return false;

        seen.add(num);
      }
    }

    for (let j = 0; j < 9; j++) {
      const seen = new Set<number>();

      for (let i = 0; i < 9; i++) {
        const num = nums[i][j];

        if (num === 0) continue;
        if (seen.has(num)) return false;

        seen.add(num);
      }
    }

    for (let boxRow = 0; boxRow < 9; boxRow += 3) {
      for (let boxCol = 0; boxCol < 9; boxCol += 3) {
        const seen = new Set<number>();

        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const num = nums[boxRow + i][boxCol + j];

            if (num === 0) continue;
            if (seen.has(num)) return false;

            seen.add(num);
          }
        }
      }
    }

    return true;
  };

  const animateSolution = async (
    solvedBoard: string[][],
    originalBoard: string[][]
  ) => {
    const tempBoard = originalBoard.map((row) => [...row]);

    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (originalBoard[i][j] === "") {
          await new Promise((r) => setTimeout(r, 20));
          tempBoard[i][j] = solvedBoard[i][j];
          setBoard(tempBoard.map((row) => [...row]));
        }
      }
    }
  };

  const handleClear = () => {
    setBoard(emptyBoard);
    setInitialBoard(emptyBoard);
    setSolution([]);
    setIsSolved(false);
    setMistakes(0);
    setWon(false);
    setSeconds(0);
    setGameStarted(false);
    setError("");
  };

  const giveHint = () => {
    if (solution.length === 0) return;

    const candidates: [number, number][] = [];

    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j] !== solution[i][j]) {
          candidates.push([i, j]);
        }
      }
    }

    if (candidates.length === 0) {
      setWon(true);
      return;
    }

    const [r, c] = candidates[Math.floor(Math.random() * candidates.length)];
    const newBoard = board.map((row) => [...row]);

    newBoard[r][c] = solution[r][c];
    setBoard(newBoard);

    if (JSON.stringify(newBoard) === JSON.stringify(solution)) {
      setWon(true);
      setGameStarted(false);
    }
  };
const [showIncorrect, setShowIncorrect] = useState(false);
  const handleSolve = async () => {
    if (!validateBoard()) {
      setError("Invalid Sudoku puzzle!");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/solve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          board: board.map((row) =>
            row.map((cell) => (cell === "" ? 0 : Number(cell)))
          ),
        }),
      });

      const data = await response.json();

      if (data.success) {
        const solvedBoard = data.board.map((row: number[]) => row.map(String));

        setSolution(solvedBoard);
        setIsSolved(true);

        await animateSolution(solvedBoard, initialBoard);

        setGameStarted(false);
      } else {
        setError("Failed to solve puzzle.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to solve puzzle.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBoard(initialBoard.map((row) => [...row]));
    setIsSolved(false);
    setMistakes(0);
    setWon(false);
    setSeconds(0);
    setGameStarted(false);
    setError("");
  };

  const handleGenerate = async () => {
    try {
      const response = await fetch("http://localhost:5000/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          difficulty: diff,
        }),
      });

      const data = await response.json();

      if (data.success && data.puzzle && data.solution) {
        const generatedBoard = data.puzzle.map((row: number[]) =>
          row.map((num) => (num === 0 ? "" : String(num)))
        );

        setBoard(generatedBoard);
        setInitialBoard(generatedBoard.map((row: string[]) => [...row]));
        setSolution(data.solution.map((row: number[]) => row.map(String)));
        setMistakes(0);
        setWon(false);
        setIsSolved(false);
        setError("");
        setSeconds(0);
        setGameStarted(false);
      }
    } catch (err) {
      console.error(err);
      setError("Could not generate a puzzle.");
    }
  };

  const checkSolution = () => {
    if (solution.length === 0) {
      alert("Generate a puzzle first!");
      return;
    }

    const hasEmptyCell = board.some((row) => row.some((cell) => cell === ""));

    if (hasEmptyCell) {
      alert("Finish the puzzle first!");
      return;
    }

    if (JSON.stringify(board) === JSON.stringify(solution)) {
      setWon(true);
      setGameStarted(false);
    } else {
      setMistakes((prev) => prev + 1);
      setShowIncorrect(true);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#FAE1DF] text-[#4D2E35]">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,#FFC3DD_0,transparent_34%),radial-gradient(circle_at_bottom_right,#E4C0C4_0,transparent_30%)] opacity-70" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-8 lg:px-8">
        <header className="mb-8 flex flex-col gap-3 text-center lg:text-left">
          <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#9A6270]">
            Daily Logic
          </p>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-5xl font-black tracking-tight text-[#4D2E35] md:text-7xl">
                Sudoku Master
              </h1>

              <p className="mt-3 text-lg font-medium text-[#8B5E68]">
                A calmer, prettier way to train your focus.
              </p>
            </div>

            <div className="mx-auto flex w-full max-w-sm items-center justify-between rounded-full border border-white/70 bg-white/45 px-5 py-3 shadow-lg shadow-[#E4C0C4]/30 backdrop-blur lg:mx-0">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#9A6270]">
                Time
              </span>

              <span className="font-mono text-3xl font-black text-[#D85F8A]">
                {formattedTime}
              </span>
            </div>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex justify-center">
            <div className="rounded-4xl border border-white/70 bg-white/45 p-4 shadow-2xl shadow-[#E4C0C4]/50 backdrop-blur md:p-6">
              <div className="grid grid-cols-9 overflow-hidden rounded-2xl border-[3px] border-[#8B5E68] bg-[#FFF9F8]">
                {board.map((row, i) =>
                  row.map((cell, j) => (
                    <input
                      key={`${i}-${j}`}
                      readOnly={initialBoard[i][j] !== ""}
                      id={`${i}-${j}`}
                      value={cell}
                      onChange={(e) => handleChange(i, j, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" && j < 8)
                          document.getElementById(`${i}-${j + 1}`)?.focus();

                        if (e.key === "ArrowLeft" && j > 0)
                          document.getElementById(`${i}-${j - 1}`)?.focus();

                        if (e.key === "ArrowDown" && i < 8)
                          document.getElementById(`${i + 1}-${j}`)?.focus();

                        if (e.key === "ArrowUp" && i > 0)
                          document.getElementById(`${i - 1}-${j}`)?.focus();
                      }}
                      className={`
                        h-10 w-10
                        border border-[#E4C0C4]
                        text-center
                        text-lg font-black
                        outline-none
                        transition
                        md:h-16 md:w-16
                        md:text-2xl
                        ${initialBoard[i][j] !== ""
                          ? "bg-[#FAE1DF] text-[#4D2E35]"
                          : isSolved
                            ? "bg-[#FFF4F8] text-[#C85C84]"
                            : "bg-[#FFF9F8] text-[#B84873]"
                        }
                        focus:z-10
                        focus:bg-[#FFC3DD]
                        focus:ring-4
                        focus:ring-[#D85F8A]/25
                        ${j % 3 === 2 && j !== 8
                          ? "border-r-[3px] border-r-[#8B5E68]"
                          : ""
                        }
                        ${i % 3 === 2 && i !== 8
                          ? "border-b-[3px] border-b-[#8B5E68]"
                          : ""
                        }
                      `}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-white/70 bg-white/50 p-5 shadow-xl shadow-[#E4C0C4]/35 backdrop-blur">
              <label className="mb-2 block text-sm font-bold uppercase tracking-[0.18em] text-[#9A6270]">
                Difficulty
              </label>

              <select
                value={diff}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-2xl border border-[#E4C0C4] bg-[#FFF9F8] px-4 py-3 font-bold text-[#4D2E35] outline-none transition focus:border-[#D85F8A] focus:ring-4 focus:ring-[#FFC3DD]/60"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-3xl border border-white/70 bg-white/50 p-5 shadow-lg shadow-[#E4C0C4]/30 backdrop-blur">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#9A6270]">
                  Mistakes
                </p>

                <p className="mt-2 text-4xl font-black text-[#D85F8A]">
                  {mistakes}
                </p>
              </div>

              <div className="rounded-3xl border border-white/70 bg-white/50 p-5 shadow-lg shadow-[#E4C0C4]/30 backdrop-blur">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#9A6270]">
                  Backtracks
                </p>

                <p className="mt-2 text-4xl font-black text-[#7D5360]">
                  {stats.backtracks}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/70 bg-white/50 p-4 shadow-xl shadow-[#E4C0C4]/35 backdrop-blur">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleStart}
                  disabled={!hasPuzzle || gameStarted || loading}
                  className="col-span-2 rounded-2xl bg-[#4D2E35] px-4 py-3 font-black text-white shadow-lg shadow-[#4D2E35]/25 transition hover:-translate-y-0.5 hover:bg-[#3F252B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {gameStarted ? "Timer Running" : "Start"}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="rounded-2xl bg-[#D85F8A] px-4 py-3 font-black text-white shadow-lg shadow-[#D85F8A]/25 transition hover:-translate-y-0.5 hover:bg-[#C84E7A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Generate
                </button>

                <button
                  onClick={handleSolve}
                  disabled={loading}
                  className="rounded-2xl bg-[#8B5E68] px-4 py-3 font-black text-white shadow-lg shadow-[#8B5E68]/25 transition hover:-translate-y-0.5 hover:bg-[#744A55] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Solving..." : "Solve"}
                </button>

                <button
                  onClick={giveHint}
                  disabled={solution.length === 0}
                  className="rounded-2xl bg-[#FFC3DD] px-4 py-3 font-black text-[#4D2E35] shadow-lg shadow-[#FFC3DD]/35 transition hover:-translate-y-0.5 hover:bg-[#FFB1D2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Hint
                </button>

                <button
                  onClick={checkSolution}
                  disabled={solution.length === 0}
                  className="rounded-2xl bg-[#FAE1DF] px-4 py-3 font-black text-[#4D2E35] shadow-lg shadow-[#E4C0C4]/40 transition hover:-translate-y-0.5 hover:bg-[#F6D1CF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Check
                </button>

                <button
                  onClick={handleReset}
                  className="rounded-2xl border border-[#E4C0C4] bg-white/70 px-4 py-3 font-black text-[#B84873] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Reset
                </button>

                <button
                  onClick={handleClear}
                  className="rounded-2xl border border-[#E4C0C4] bg-white/70 px-4 py-3 font-black text-[#7D5360] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Clear
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-2xl border border-[#D85F8A]/30 bg-white/60 px-4 py-3 text-center font-bold text-[#B84873] shadow-lg shadow-[#E4C0C4]/25">
                {error}
              </p>
            )}
          </aside>
        </div>
      </section>

     {won && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4D2E35]/50 p-5 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-[#FFF9F8] p-8 text-center shadow-2xl shadow-[#4D2E35]/30">
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#9A6270]">
        Complete
      </p>

      <h2 className="mt-3 text-5xl font-black text-[#D85F8A]">
        Victory 🎉
      </h2>

      <p className="mt-3 font-medium text-[#8B5E68]">
        Perfect puzzle completion
      </p>

      <p className="mt-5 font-mono text-4xl font-black text-[#4D2E35]">
        {formattedTime}
      </p>

      <button
        onClick={() => setWon(false)}
        className="mt-7 rounded-2xl bg-[#D85F8A] px-8 py-3 font-black text-white shadow-lg shadow-[#D85F8A]/25 transition hover:-translate-y-0.5 hover:bg-[#C84E7A]"
      >
        Close
      </button>
    </div>
  </div>
)}

{showIncorrect && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4D2E35]/50 p-5 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-[#FFF9F8] p-8 text-center shadow-2xl shadow-[#4D2E35]/30">
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#9A6270]">
        Try Again
      </p>

      <h2 className="mt-3 text-5xl font-black text-[#D85F8A]">
        Incorrect Solution 😔
      </h2>

      <p className="mt-3 font-medium text-[#8B5E68]">
        Some numbers are not quite right yet.
      </p>

      <p className="mt-5 text-2xl font-black text-[#4D2E35]">
        Mistakes: {mistakes}
      </p>

      <button
        onClick={() => setShowIncorrect(false)}
        className="mt-7 rounded-2xl bg-[#D85F8A] px-8 py-3 font-black text-white shadow-lg shadow-[#D85F8A]/25 transition hover:-translate-y-0.5 hover:bg-[#C84E7A]"
      >
        Close
      </button>
    </div>
  </div>
)}
    </main>
  );
}