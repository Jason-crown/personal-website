// A Minesweeper board whose mines spell "JASON KLUTSE".
// The numbers are real: each one counts the mines touching that tile.
(function () {
  const board = document.getElementById("board");
  if (!board) return;

  // 5-row pixel letters. "#" is a mine.
  const GLYPHS = {
    J: ["###", "..#", "..#", "#.#", ".#."],
    A: [".#.", "#.#", "###", "#.#", "#.#"],
    S: ["###", "#..", "###", "..#", "###"],
    O: ["###", "#.#", "#.#", "#.#", "###"],
    N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
    K: ["#..#", "#.#.", "##..", "#.#.", "#..#"],
    L: ["#..", "#..", "#..", "#..", "###"],
    U: ["#.#", "#.#", "#.#", "#.#", "###"],
    T: ["###", ".#.", ".#.", ".#.", ".#."],
    E: ["###", "#..", "##.", "#..", "###"],
  };
  const LINES = ["JASON", "KLUTSE"];
  const PAD_X = 2, PAD_TOP = 2, LINE_GAP = 2, PAD_BOTTOM = 2;

  const lineWidth = (word) =>
    [...word].reduce((w, ch) => w + GLYPHS[ch][0].length, 0) + word.length - 1;
  const cols = Math.max(...LINES.map(lineWidth)) + PAD_X * 2;
  const rows = PAD_TOP + LINES.length * 5 + (LINES.length - 1) * LINE_GAP + PAD_BOTTOM;

  // Place the mines.
  const mine = Array.from({ length: rows }, () => new Array(cols).fill(false));
  LINES.forEach((word, i) => {
    const top = PAD_TOP + i * (5 + LINE_GAP);
    let x = Math.floor((cols - lineWidth(word)) / 2);
    for (const ch of word) {
      const g = GLYPHS[ch];
      g.forEach((row, dy) =>
        [...row].forEach((px, dx) => { if (px === "#") mine[top + dy][x + dx] = true; })
      );
      x += g[0].length + 1;
    }
  });

  const inside = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols;
  const neighbours = (r, c) => {
    const out = [];
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++)
        if ((dr || dc) && inside(r + dr, c + dc)) out.push([r + dr, c + dc]);
    return out;
  };
  const count = (r, c) => neighbours(r, c).filter(([nr, nc]) => mine[nr][nc]).length;

  // Build the tiles.
  board.style.setProperty("--cols", cols);
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    tiles.push([]);
    for (let c = 0; c < cols; c++) {
      const t = document.createElement("span");
      t.className = "tile";
      t.dataset.r = r;
      t.dataset.c = c;
      if (!mine[r][c]) {
        const n = count(r, c);
        if (n) { t.dataset.n = n; t.textContent = n; }
      }
      board.appendChild(t);
      tiles[r].push(t);
    }
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timers = [];

  function revealAll() {
    tiles.flat().forEach((t) => {
      const r = +t.dataset.r, c = +t.dataset.c;
      t.classList.add(mine[r][c] ? "is-mine" : "is-open");
    });
  }

  // Uncover outward from (r, c), the way a flood fill opens a real board.
  function solveFrom(r0, c0) {
    timers.forEach(clearTimeout);
    timers = [];
    tiles.flat().forEach((t) => t.classList.remove("is-open", "is-mine"));
    if (reduceMotion.matches) { revealAll(); return; }

    const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));
    const queue = [[r0, c0]];
    dist[r0][c0] = 0;
    let maxDist = 0;
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [nr, nc] of neighbours(r, c)) {
        if (dist[nr][nc] === -1) {
          dist[nr][nc] = dist[r][c] + 1;
          maxDist = Math.max(maxDist, dist[nr][nc]);
          queue.push([nr, nc]);
        }
      }
    }
    const step = Math.min(45, 1300 / (maxDist + 1));
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        timers.push(setTimeout(() => {
          tiles[r][c].classList.add(mine[r][c] ? "is-mine" : "is-open");
        }, dist[r][c] * step + (mine[r][c] ? step * 3 : 0)));
  }

  board.addEventListener("click", (e) => {
    const t = e.target.closest(".tile");
    if (t) solveFrom(+t.dataset.r, +t.dataset.c);
  });

  solveFrom(0, 0);
})();
