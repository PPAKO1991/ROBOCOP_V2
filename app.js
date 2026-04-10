const SCORE_KEY = "project-robocop-leaderboard";
const ENERGIZED_DURATION = 7000;
const PLAYER_SPEED = 6.2;
const GHOST_SPEED_BASE = 4.2;
const WALL = "#";
const FLOOR = " ";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const startForm = document.getElementById("startForm");
const nicknameInput = document.getElementById("nickname");
const leaderboard = document.getElementById("leaderboard");
const emptyLeaderboard = document.getElementById("emptyLeaderboard");
const resetScoresButton = document.getElementById("resetScores");
const playerNameEl = document.getElementById("playerName");
const scoreValueEl = document.getElementById("scoreValue");
const livesValueEl = document.getElementById("livesValue");
const levelValueEl = document.getElementById("levelValue");
const statusMessageEl = document.getElementById("statusMessage");
const backToMenuButton = document.getElementById("backToMenu");
const musicToggleButton = document.getElementById("musicToggle");
const gameOverModal = document.getElementById("gameOverModal");
const finalScoreValueEl = document.getElementById("finalScoreValue");
const finalLevelValueEl = document.getElementById("finalLevelValue");
const finalPlacementValueEl = document.getElementById("finalPlacementValue");
const gameOverConfirmButton = document.getElementById("gameOverConfirm");
const gameOverReplayButton = document.getElementById("gameOverReplay");
const VIRUS_RESPAWN_DELAY = 3200;

let animationFrameId = 0;
let lastFrameTime = 0;
let currentPlayerName = "";
let state = null;

let audioContext = null;
let musicTimer = 0;
let musicEnabled = true;
let musicStep = 0;
let musicIntervalId = 0;
let audioReady = false;
let lastAudioMode = "normal";
const activeOscillators = new Set();

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  W: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  S: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  A: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  D: { x: 1, y: 0 },
};

const LEVEL_LAYOUTS = [
  [
    "###############",
    "#o....#...#..o#",
    "#.###.#.#.#.###",
    "#.#...#.#...#.#",
    "#.#.###.###.#.#",
    "#...#.....#...#",
    "###.#.###.#.###",
    "#...#G G#.#...#",
    "#.###.#.#.###.#",
    "#.....#.#.....#",
    "#.#####.#####.#",
    "#.#.........#.#",
    "#P#.###.#.###.#",
    "#....#.....#..#",
    "###############",
  ],
  [
    "###############",
    "#o....#.#....o#",
    "#.###.#.#.###.#",
    "#...#.#.#.#...#",
    "###.#.#.#.#.###",
    "#...#.....#...#",
    "#.#####.#####.#",
    "#.#..G G G..#.#",
    "#.#.###.###.#.#",
    "#...#.....#...#",
    "###.#.###.#.###",
    "#...#.#.#.#...#",
    "#.###.#.#.###.#",
    "#P....#.#....o#",
    "###############",
  ],
  [
    "###############",
    "#o..#.....#..o#",
    "#.#.#.###.#.#.#",
    "#.#...#.#...#.#",
    "#.###.#.#.###.#",
    "#.....#.#.....#",
    "#####.#.#.#####",
    "#..G..G G..G..#",
    "#.###.#.#.###.#",
    "#...#.#.#.#...#",
    "###.#.#.#.#.###",
    "#...#...#...#.#",
    "#.#####.#####.#",
    "#P............#",
    "###############",
  ],
  [
    "###############",
    "#o#...#.#...#o#",
    "#.#.#.#.#.#.#.#",
    "#...#...#...#.#",
    "###.###.#.###.#",
    "#.....#.#.....#",
    "#.###.#.#.###.#",
    "#.#G..G.G..G#.#",
    "#.#.#.###.#.#.#",
    "#...#.....#...#",
    "#.###.###.###.#",
    "#.#.....#.....#",
    "#.#.###.#.###.#",
    "#P..#.......#o#",
    "###############",
  ],
];

const soundtrack = [
  { bass: 98.0, lead: 392.0, accent: 587.33, duration: 0.2 },
  { bass: 98.0, lead: 493.88, accent: 659.25, duration: 0.2 },
  { bass: 130.81, lead: 523.25, accent: 783.99, duration: 0.2 },
  { bass: 130.81, lead: 493.88, accent: 739.99, duration: 0.2 },
  { bass: 146.83, lead: 587.33, accent: 880.0, duration: 0.24 },
  { bass: 146.83, lead: 659.25, accent: 987.77, duration: 0.24 },
  { bass: 130.81, lead: 523.25, accent: 783.99, duration: 0.2 },
  { bass: 110.0, lead: 440.0, accent: 659.25, duration: 0.2 },
  { bass: 110.0, lead: 392.0, accent: 587.33, duration: 0.24 },
  { bass: 98.0, lead: 349.23, accent: 523.25, duration: 0.24 },
];

const energizedSoundtrack = [
  { bass: 130.81, lead: 659.25, accent: 987.77, duration: 0.16 },
  { bass: 146.83, lead: 783.99, accent: 1174.66, duration: 0.16 },
  { bass: 164.81, lead: 880.0, accent: 1318.51, duration: 0.16 },
  { bass: 174.61, lead: 987.77, accent: 1396.91, duration: 0.16 },
  { bass: 164.81, lead: 880.0, accent: 1318.51, duration: 0.16 },
  { bass: 146.83, lead: 783.99, accent: 1174.66, duration: 0.16 },
  { bass: 130.81, lead: 698.46, accent: 1046.5, duration: 0.16 },
  { bass: 123.47, lead: 659.25, accent: 987.77, duration: 0.16 },
];

function loadLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem(SCORE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLeaderboard(scores) {
  localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function updateLeaderboardUI() {
  const scores = loadLeaderboard();
  leaderboard.innerHTML = "";
  emptyLeaderboard.classList.toggle("hidden", scores.length > 0);

  scores.forEach((entry) => {
    const li = document.createElement("li");
    const date = new Date(entry.date).toLocaleDateString("pl-PL");
    li.innerHTML = `
      <div class="score-line">
        <strong>${escapeHtml(entry.name)}</strong>
        <strong class="score-value">${entry.score}</strong>
      </div>
      <p class="score-meta">Poziom ${entry.level} | ${date}</p>
    `;
    leaderboard.appendChild(li);
  });
}

function addScore(name, score, level) {
  const scores = loadLeaderboard();
  scores.push({ name, score, level, date: new Date().toISOString() });
  scores.sort((a, b) => b.score - a.score || b.level - a.level);
  saveLeaderboard(scores.slice(0, 10));
  updateLeaderboardUI();
}

function addScoreAndGetPlacement(name, score, level) {
  const scores = loadLeaderboard();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    score,
    level,
    date: new Date().toISOString(),
  };

  scores.push(entry);
  scores.sort((a, b) => b.score - a.score || b.level - a.level);
  const placement = scores.findIndex((item) => item.id === entry.id) + 1;
  saveLeaderboard(scores.slice(0, 10));
  updateLeaderboardUI();
  return placement;
}

function updateMusicButton() {
  musicToggleButton.textContent = `Muzyka: ${musicEnabled ? "ON" : "OFF"}`;
}

function isEnergized() {
  return Boolean(state && performance.now() < state.energizedUntil);
}

function ensureAudioContext() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContextClass();
  }
  return audioContext;
}

function scheduleTone(startTime, frequency, duration, type, volume) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  activeOscillators.add(oscillator);
  oscillator.onended = () => {
    activeOscillators.delete(oscillator);
  };
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function getActiveSoundtrack() {
  return isEnergized() ? energizedSoundtrack : soundtrack;
}

function getAudioMode() {
  return isEnergized() ? "energized" : "normal";
}

function resetSoundtrackSequence() {
  if (!audioContext) return;
  musicStep = 0;
  musicTimer = audioContext.currentTime;
}

function stopAllScheduledAudio() {
  if (!audioContext) return;
  const stopTime = audioContext.currentTime;
  activeOscillators.forEach((oscillator) => {
    try {
      oscillator.stop(stopTime);
    } catch {}
  });
  activeOscillators.clear();
  musicTimer = stopTime;
}

function queueSoundtrack() {
  if (!audioContext || !musicEnabled || audioContext.state !== "running") return;

  const mode = getAudioMode();
  if (mode !== lastAudioMode) {
    stopAllScheduledAudio();
    resetSoundtrackSequence();
    lastAudioMode = mode;
  }

  const now = audioContext.currentTime;
  const activeSoundtrack = getActiveSoundtrack();
  let startTime = Math.max(now + 0.04, musicTimer || now + 0.04);

  while (startTime < now + 1.8) {
    const note = activeSoundtrack[musicStep % activeSoundtrack.length];
    const bassVolume = isEnergized() ? 0.035 : 0.042;
    const leadType = isEnergized() ? "sawtooth" : "triangle";
    const leadVolume = isEnergized() ? 0.022 : 0.028;
    scheduleTone(startTime, note.bass, note.duration, "square", bassVolume);
    scheduleTone(startTime, note.lead, note.duration * 0.92, leadType, leadVolume);
    if (musicStep % 2 === 0) {
      scheduleTone(startTime + 0.04, note.accent, 0.05, "square", isEnergized() ? 0.016 : 0.011);
    }
    startTime += note.duration;
    musicStep += 1;
  }

  musicTimer = startTime;
}

function playGameOverSound() {
  if (!audioContext || audioContext.state !== "running") return;
  const now = audioContext.currentTime + 0.02;
  const notes = [
    { freq: 523.25, duration: 0.16, type: "square", volume: 0.03 },
    { freq: 466.16, duration: 0.16, type: "triangle", volume: 0.028 },
    { freq: 392.0, duration: 0.22, type: "square", volume: 0.03 },
    { freq: 311.13, duration: 0.3, type: "sawtooth", volume: 0.026 },
  ];

  let start = now;
  notes.forEach((note) => {
    scheduleTone(start, note.freq, note.duration, note.type, note.volume);
    scheduleTone(start, note.freq / 2, note.duration, "triangle", note.volume * 0.6);
    start += note.duration;
  });
}

async function initializeAudio() {
  ensureAudioContext();
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
  audioReady = true;
  if (musicEnabled && !musicIntervalId) {
    lastAudioMode = getAudioMode();
    resetSoundtrackSequence();
    queueSoundtrack();
    musicIntervalId = window.setInterval(queueSoundtrack, 700);
  }
}

async function toggleMusic() {
  if (musicEnabled) {
    musicEnabled = false;
    clearInterval(musicIntervalId);
    musicIntervalId = 0;
    stopAllScheduledAudio();
    updateMusicButton();
    return;
  }

  musicEnabled = true;
  updateMusicButton();
  lastAudioMode = getAudioMode();
  await initializeAudio();
}

function setStatus(message) {
  statusMessageEl.textContent = message;
}

function updateHud() {
  scoreValueEl.textContent = state.score;
  livesValueEl.textContent = state.lives;
  levelValueEl.textContent = state.level;
}

function makeEntity(tileX, tileY, color, speed) {
  return {
    tileX,
    tileY,
    fromX: tileX,
    fromY: tileY,
    progress: 0,
    dir: { x: 0, y: 0 },
    desiredDir: { x: 0, y: 0 },
    startTile: { x: tileX, y: tileY },
    color,
    speed,
    hiddenUntil: 0,
  };
}

function isWalkableCell(grid, x, y) {
  if (y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) return false;
  return grid[y][x] !== WALL;
}

function getReachableTiles(grid, start) {
  const visited = new Set();
  const queue = [start];
  visited.add(`${start.x},${start.y}`);

  while (queue.length) {
    const current = queue.shift();
    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ];

    neighbors.forEach((next) => {
      const key = `${next.x},${next.y}`;
      if (!isWalkableCell(grid, next.x, next.y) || visited.has(key)) return;
      visited.add(key);
      queue.push(next);
    });
  }

  return visited;
}

function carveConnection(grid, from, to) {
  let x = from.x;
  let y = from.y;

  while (x !== to.x) {
    x += x < to.x ? 1 : -1;
    grid[y][x] = FLOOR;
  }

  while (y !== to.y) {
    y += y < to.y ? 1 : -1;
    grid[y][x] = FLOOR;
  }
}

function ensureReachableCollectibles(grid, spawn, pellets, powerCells) {
  const allTargets = [...pellets, ...powerCells].map((key) => {
    const [x, y] = key.split(",").map(Number);
    return { x, y, key };
  });

  let reachable = getReachableTiles(grid, spawn);

  allTargets.forEach((target) => {
    if (reachable.has(target.key)) return;
    carveConnection(grid, spawn, target);
    reachable = getReachableTiles(grid, spawn);
  });
}

function createLevel(levelNumber) {
  const layout = LEVEL_LAYOUTS[(levelNumber - 1) % LEVEL_LAYOUTS.length];
  const grid = layout.map((row) => row.split(""));
  const ghostSpawns = [];

  const pellets = new Set();
  const powerCells = new Set();
  let spawn = { x: 1, y: 1 };

  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell === ".") {
        pellets.add(`${x},${y}`);
        grid[y][x] = FLOOR;
      } else if (cell === "o") {
        powerCells.add(`${x},${y}`);
        grid[y][x] = FLOOR;
      } else if (cell === "P") {
        spawn = { x, y };
        grid[y][x] = FLOOR;
      } else if (cell === "G") {
        ghostSpawns.push({ x, y });
        grid[y][x] = FLOOR;
      }
    });
  });

  ensureReachableCollectibles(grid, spawn, pellets, powerCells);

  return {
    grid,
    tileSize: canvas.width / layout[0].length,
    pellets,
    powerCells,
    remainingPellets: pellets.size + powerCells.size,
    player: makeEntity(spawn.x, spawn.y, "#53f5d7", PLAYER_SPEED),
    ghosts: ghostSpawns.map((spot, index) =>
      makeEntity(
        spot.x,
        spot.y,
        ["#ff7b72", "#67e8f9", "#ffca5b", "#d8b4fe"][index % 4],
        GHOST_SPEED_BASE + Math.min(levelNumber - 1, 5) * 0.35,
      ),
    ),
  };
}

function passable(levelData, x, y) {
  if (y < 0 || y >= levelData.grid.length || x < 0 || x >= levelData.grid[0].length) return false;
  return levelData.grid[y][x] !== WALL;
}

function availableDirections(levelData, entity) {
  return [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ].filter((dir) => passable(levelData, entity.tileX + dir.x, entity.tileY + dir.y));
}

function resetEntities() {
  const { player, ghosts } = state.levelData;
  player.tileX = player.startTile.x;
  player.tileY = player.startTile.y;
  player.fromX = player.tileX;
  player.fromY = player.tileY;
  player.progress = 0;
  player.dir = { x: 0, y: 0 };
  player.desiredDir = { x: 0, y: 0 };

  ghosts.forEach((ghost) => {
    ghost.tileX = ghost.startTile.x;
    ghost.tileY = ghost.startTile.y;
    ghost.fromX = ghost.tileX;
    ghost.fromY = ghost.tileY;
    ghost.progress = 0;
    const options = availableDirections(state.levelData, ghost);
    ghost.dir = options[Math.floor(Math.random() * options.length)] || { x: 0, y: 0 };
    ghost.desiredDir = ghost.dir;
    ghost.hiddenUntil = 0;
  });
}

function startGame(name) {
  currentPlayerName = name;
  playerNameEl.textContent = name;
  state = {
    score: 0,
    lives: 3,
    level: 1,
    mode: "running",
    energizedUntil: 0,
    levelData: createLevel(1),
  };

  resetEntities();
  updateHud();
  setStatus("Poziom 1. Zbierz wszystkie ogniwa energii.");
  lastAudioMode = "normal";
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  lastFrameTime = performance.now();
  cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(loop);
}

function finishGame() {
  state.mode = "finished";
  const finalScore = state.score;
  const finalLevel = state.level;
  const placement = addScoreAndGetPlacement(currentPlayerName, finalScore, finalLevel);
  const inTopTen = placement <= 10;
  const placementText = inTopTen
    ? `Miejsce ${placement} w rankingu`
    : "Poza pierwsza dziesiatka";

  setStatus("Koniec gry. Wynik zapisany w rankingu.");
  cancelAnimationFrame(animationFrameId);
  stopAllScheduledAudio();
  resetSoundtrackSequence();
  lastAudioMode = "normal";
  playGameOverSound();
  showGameOverModal(finalScore, finalLevel, placementText);
}

function nextLevel() {
  state.level += 1;
  state.score += 250;
  state.energizedUntil = 0;
  state.levelData = createLevel(state.level);
  resetEntities();
  updateHud();
  setStatus(`Poziom ${state.level}. Plansza jest trudniejsza.`);
}

function consumePelletAt(tileX, tileY) {
  const key = `${tileX},${tileY}`;
  if (state.levelData.pellets.delete(key)) {
    state.score += 10;
    state.levelData.remainingPellets -= 1;
  }
  if (state.levelData.powerCells.delete(key)) {
    state.score += 50;
    state.levelData.remainingPellets -= 1;
    state.energizedUntil = performance.now() + ENERGIZED_DURATION;
    stopAllScheduledAudio();
    resetSoundtrackSequence();
    lastAudioMode = "energized";
    setStatus("Rdzen zebrany. Wirusy sa podatne.");
  }
}

function choosePlayerDirection(player) {
  const wanted = player.desiredDir;
  if (wanted.x === 0 && wanted.y === 0) {
    if (!passable(state.levelData, player.tileX + player.dir.x, player.tileY + player.dir.y)) {
      player.dir = { x: 0, y: 0 };
    }
    return;
  }

  if (passable(state.levelData, player.tileX + wanted.x, player.tileY + wanted.y)) {
    player.dir = { ...wanted };
  } else if (!passable(state.levelData, player.tileX + player.dir.x, player.tileY + player.dir.y)) {
    player.dir = { x: 0, y: 0 };
  }
}

function chooseGhostDirection(ghost) {
  const options = availableDirections(state.levelData, ghost);
  if (!options.length) {
    ghost.dir = { x: 0, y: 0 };
    return;
  }

  const reverse = { x: -ghost.dir.x, y: -ghost.dir.y };
  let filtered = options.filter((dir) => dir.x !== reverse.x || dir.y !== reverse.y);
  if (!filtered.length) filtered = options;

  const energized = performance.now() < state.energizedUntil;
  const player = state.levelData.player;
  filtered.sort((a, b) => {
    const aDist = Math.abs(player.tileX - (ghost.tileX + a.x)) + Math.abs(player.tileY - (ghost.tileY + a.y));
    const bDist = Math.abs(player.tileX - (ghost.tileX + b.x)) + Math.abs(player.tileY - (ghost.tileY + b.y));
    return energized ? bDist - aDist : aDist - bDist;
  });

  ghost.dir = Math.random() < 0.72 ? filtered[0] : filtered[Math.floor(Math.random() * filtered.length)];
}

function updateMover(entity, deltaSeconds, isGhost) {
  if (isGhost && entity.hiddenUntil) {
    if (performance.now() < entity.hiddenUntil) {
      return;
    }
    entity.hiddenUntil = 0;
    entity.tileX = entity.startTile.x;
    entity.tileY = entity.startTile.y;
    entity.fromX = entity.tileX;
    entity.fromY = entity.tileY;
    entity.progress = 0;
    entity.dir = { x: 0, y: 0 };
  }

  if (entity.progress === 0) {
    if (isGhost) {
      chooseGhostDirection(entity);
    } else {
      choosePlayerDirection(entity);
    }

    if (!entity.dir.x && !entity.dir.y) return;
    if (!passable(state.levelData, entity.tileX + entity.dir.x, entity.tileY + entity.dir.y)) {
      entity.dir = { x: 0, y: 0 };
      return;
    }
    entity.fromX = entity.tileX;
    entity.fromY = entity.tileY;
  }

  entity.progress += entity.speed * deltaSeconds;
  while (entity.progress >= 1) {
    entity.tileX += entity.dir.x;
    entity.tileY += entity.dir.y;
    entity.progress -= 1;
    entity.fromX = entity.tileX;
    entity.fromY = entity.tileY;

    if (isGhost) {
      chooseGhostDirection(entity);
    } else {
      choosePlayerDirection(entity);
      consumePelletAt(entity.tileX, entity.tileY);
    }

    if (!entity.dir.x && !entity.dir.y) {
      entity.progress = 0;
      break;
    }
    if (!passable(state.levelData, entity.tileX + entity.dir.x, entity.tileY + entity.dir.y)) {
      entity.dir = { x: 0, y: 0 };
      entity.progress = 0;
      break;
    }
  }
}

function getEntityRenderPosition(entity) {
  const tileSize = state.levelData.tileSize;
  const x = (entity.fromX + entity.dir.x * entity.progress + 0.5) * tileSize;
  const y = (entity.fromY + entity.dir.y * entity.progress + 0.5) * tileSize;
  return { x, y };
}

function handleCollisions() {
  const playerPos = getEntityRenderPosition(state.levelData.player);
  const energized = performance.now() < state.energizedUntil;

  for (const ghost of state.levelData.ghosts) {
    if (ghost.hiddenUntil && performance.now() < ghost.hiddenUntil) continue;
    const ghostPos = getEntityRenderPosition(ghost);
    const distance = Math.hypot(playerPos.x - ghostPos.x, playerPos.y - ghostPos.y);
    if (distance > state.levelData.tileSize * 0.45) continue;

    if (energized) {
      state.score += 200;
      ghost.tileX = ghost.startTile.x;
      ghost.tileY = ghost.startTile.y;
      ghost.fromX = ghost.tileX;
      ghost.fromY = ghost.tileY;
      ghost.progress = 0;
      ghost.dir = { x: 0, y: 0 };
      ghost.hiddenUntil = performance.now() + VIRUS_RESPAWN_DELAY;
      setStatus("Wirus zneutralizowany. +200 punktow.");
      continue;
    }

    state.lives -= 1;
    updateHud();
    if (state.lives <= 0) {
      finishGame();
      return;
    }
    setStatus("Dron przechwycil robota. Powrot na start.");
    resetEntities();
    return;
  }
}

function loop(timestamp) {
  const deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
  lastFrameTime = timestamp;

  if (state.mode === "running") {
    updateMover(state.levelData.player, deltaSeconds, false);
    state.levelData.ghosts.forEach((ghost) => updateMover(ghost, deltaSeconds, true));
    handleCollisions();
    updateHud();

    if (state.levelData.remainingPellets <= 0) {
      nextLevel();
    }
  }

  draw();
  animationFrameId = requestAnimationFrame(loop);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMaze();
  drawPellets();
  drawPlayer();
  drawGhosts();
}

function drawMaze() {
  const tileSize = state.levelData.tileSize;
  state.levelData.grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      const px = x * tileSize;
      const py = y * tileSize;
      if (cell === WALL) {
        ctx.fillStyle = "#10324a";
        ctx.fillRect(px, py, tileSize, tileSize);
        ctx.strokeStyle = "rgba(83, 245, 215, 0.18)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, tileSize - 4, tileSize - 4);
      } else {
        ctx.fillStyle = "rgba(3, 8, 16, 0.92)";
        ctx.fillRect(px, py, tileSize, tileSize);
      }
    });
  });
}

function drawPellets() {
  const tileSize = state.levelData.tileSize;
  state.levelData.pellets.forEach((key) => {
    const [x, y] = key.split(",").map(Number);
    drawOrb(x, y, tileSize * 0.09, "#b5f9ff");
  });
  state.levelData.powerCells.forEach((key) => {
    const [x, y] = key.split(",").map(Number);
    drawOrb(x, y, tileSize * 0.2, "#ffca5b");
  });
}

function drawOrb(tileX, tileY, radius, color) {
  const tileSize = state.levelData.tileSize;
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.shadowBlur = 12;
  ctx.shadowColor = color;
  ctx.arc((tileX + 0.5) * tileSize, (tileY + 0.5) * tileSize, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawPlayer() {
  const tileSize = state.levelData.tileSize;
  const pos = getEntityRenderPosition(state.levelData.player);
  const halfW = tileSize * 0.28;
  const halfH = tileSize * 0.3;

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.fillStyle = "#53f5d7";
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#53f5d7";
  roundRectPath(-halfW, -halfH, halfW * 2, halfH * 2.1, 7);
  ctx.fill();

  ctx.fillStyle = "#04131d";
  ctx.beginPath();
  ctx.arc(-halfW * 0.4, -halfH * 0.2, tileSize * 0.06, 0, Math.PI * 2);
  ctx.arc(halfW * 0.4, -halfH * 0.2, tileSize * 0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#04131d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.45, halfH * 0.35);
  ctx.lineTo(halfW * 0.45, halfH * 0.35);
  ctx.stroke();

  ctx.strokeStyle = "#8cf7ff";
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.4, -halfH - 3);
  ctx.lineTo(-halfW * 0.1, -halfH - 10);
  ctx.moveTo(halfW * 0.4, -halfH - 3);
  ctx.lineTo(halfW * 0.1, -halfH - 10);
  ctx.stroke();
  ctx.restore();
}

function drawGhosts() {
  const tileSize = state.levelData.tileSize;
  const energized = performance.now() < state.energizedUntil;
  state.levelData.ghosts.forEach((ghost) => {
    if (ghost.hiddenUntil && performance.now() < ghost.hiddenUntil) {
      return;
    }
    const pos = getEntityRenderPosition(ghost);
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.fillStyle = energized ? "#8da2ff" : ghost.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = energized ? "#8da2ff" : ghost.color;
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.2, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8;
      const outer = tileSize * 0.34;
      const inner = tileSize * 0.18;
      ctx.strokeStyle = energized ? "#cdd4ff" : ghost.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = energized ? "#cdd4ff" : ghost.color;
      ctx.arc(Math.cos(angle) * outer, Math.sin(angle) * outer, tileSize * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-tileSize * 0.08, -tileSize * 0.04, tileSize * 0.065, 0, Math.PI * 2);
    ctx.arc(tileSize * 0.08, -tileSize * 0.04, tileSize * 0.065, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#04131d";
    ctx.beginPath();
    ctx.arc(-tileSize * 0.08, -tileSize * 0.04, tileSize * 0.028, 0, Math.PI * 2);
    ctx.arc(tileSize * 0.08, -tileSize * 0.04, tileSize * 0.028, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = energized ? "#eff3ff" : "#f6fbff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-tileSize * 0.08, tileSize * 0.08);
    ctx.lineTo(tileSize * 0.08, tileSize * 0.08);
    ctx.stroke();
    ctx.restore();
  });
}

function roundRectPath(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function returnToMenu(saveRunningScore = true) {
  cancelAnimationFrame(animationFrameId);
  gameScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  if (saveRunningScore && state && state.mode === "running") {
    addScore(currentPlayerName, state.score, state.level);
  }
  state = null;
  updateLeaderboardUI();
}

function showGameOverModal(score, level, placementText) {
  finalScoreValueEl.textContent = score;
  finalLevelValueEl.textContent = level;
  finalPlacementValueEl.textContent = placementText;
  gameOverModal.classList.remove("hidden");
  gameOverModal.setAttribute("aria-hidden", "false");
}

function hideGameOverModal() {
  gameOverModal.classList.add("hidden");
  gameOverModal.setAttribute("aria-hidden", "true");
}

function replayGame() {
  hideGameOverModal();
  gameScreen.classList.add("hidden");
  startScreen.classList.add("hidden");
  startGame(currentPlayerName);
}

document.addEventListener(
  "pointerdown",
  () => {
    if (!audioReady && musicEnabled) {
      initializeAudio().catch(() => {});
    }
  },
  { once: true },
);

document.addEventListener("keydown", (event) => {
  if (!audioReady && musicEnabled) {
    initializeAudio().catch(() => {});
  }

  if (!state || state.mode !== "running") return;
  const next = DIRECTIONS[event.key];
  if (!next) return;
  event.preventDefault();
  state.levelData.player.desiredDir = next;
});

startForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = nicknameInput.value.trim();
  if (!name) {
    nicknameInput.focus();
    return;
  }

  if (musicEnabled && !audioReady) {
    await initializeAudio().catch(() => {});
  }

  startGame(name);
});

backToMenuButton.addEventListener("click", () => {
  returnToMenu();
});

gameOverConfirmButton.addEventListener("click", () => {
  hideGameOverModal();
  returnToMenu(false);
});

gameOverReplayButton.addEventListener("click", () => {
  replayGame();
});

resetScoresButton.addEventListener("click", () => {
  const password = window.prompt("Podaj haslo do wyczyszczenia rankingu:");
  if (password !== "robocop") {
    window.alert("Niepoprawne haslo.");
    return;
  }
  localStorage.removeItem(SCORE_KEY);
  updateLeaderboardUI();
});

musicToggleButton.addEventListener("click", () => {
  toggleMusic().catch(() => {
    setStatus("Przegladarka zablokowala audio. Kliknij ponownie.");
  });
});

updateLeaderboardUI();
updateMusicButton();
