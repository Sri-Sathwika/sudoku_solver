const express = require("express");
const cors = require("cors");
const fs = require("fs");
const { exec } = require("child_process");

const app = express();

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
res.send("Backend is working!");
});

app.post("/generate", (req, res) => {
  const { difficulty } = req.body;

  exec(
    `echo ${difficulty} | generator.exe`,
    { cwd: "../solver" },
    (error, stdout, stderr) => {
      if (error) {
        return res.status(500).json({
          success: false,
          error: error.message,
        });
      }

      const lines = stdout
        .trim()
        .split("\n")
        .map((line) => line.trim());

      const puzzleIndex =
        lines.indexOf("PUZZLE");

      const solutionIndex =
        lines.indexOf("SOLUTION");

      const puzzle = lines
        .slice(
          puzzleIndex + 1,
          solutionIndex
        )
        .map((row) =>
          row.split(" ").map(Number)
        );

      const solution = lines
        .slice(solutionIndex + 1)
        .map((row) =>
          row.split(" ").map(Number)
        );

      res.json({
        success: true,
        puzzle,
        solution,
      });
    }
  );
});

app.post("/solve", (req, res) => {
const board = req.body.board;

let content = "";

for (let row of board) {
content += row.join(" ") + "\n";
}

console.log("Received board");
console.log(board);
fs.writeFileSync("../solver/input.txt", content);
console.log(content);
const path = require("path");

const solverPath = path.join(
__dirname,
"..",
"solver",
"sudoku.exe"
);

exec(`"${solverPath}"`, (error, stdout, stderr) => {

console.log("ERROR:", error);
console.log("STDERR:", stderr);
console.log("STDOUT:", stdout);


if (error) {
    return res.status(500).json({
        success: false,
        error: error.message,
    });
}

const solvedBoard = stdout
    .trim()
    .split("\n")
    .map((row) => row.split(" ").map(Number));

res.json({
    success: true,
    board: solvedBoard,
});


});

});

app.listen(5000, () => {
console.log("Server running on port 5000");
});