const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const ui = document.getElementById('ui');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const worlds = [
  { name: 'Flower Lab Island', color: '#8bd3ff', ground: '#22c55e', accent: '#ec4899', icon: '🌸' },
  { name: 'Pollen Bridge Quest', color: '#fde68a', ground: '#f59e0b', accent: '#eab308', icon: '🌕' },
  { name: 'Agents Forest', color: '#bbf7d0', ground: '#16a34a', accent: '#65a30d', icon: '🐝' },
  { name: 'Fertilization Factory', color: '#bfdbfe', ground: '#2563eb', accent: '#06b6d4', icon: '🌱' },
  { name: 'Botanical Boss Vault', color: '#c4b5fd', ground: '#7c3aed', accent: '#f97316', icon: '🏆' }
];

const questions = [['Why do plants reproduce?', ['To make new plants', 'To become animals', 'To make rocks', 'To stop growing'], 'To make new plants'], ['Which flower part is usually colorful and attracts insects?', ['Petal', 'Root', 'Stem', 'Seed'], 'Petal'], ['Which flower part protects the flower bud?', ['Sepal', 'Petal', 'Style', 'Fruit'], 'Sepal'], ['Which male flower part makes pollen?', ['Anther', 'Stigma', 'Ovary', 'Ovule'], 'Anther'], ['What holds up the anther?', ['Filament', 'Sepal', 'Style', 'Fruit'], 'Filament'], ['Which female flower part catches pollen?', ['Stigma', 'Anther', 'Filament', 'Petal'], 'Stigma'], ['What is pollen?', ['Male gamete/powder from anther', 'A seedling', 'A root hair', 'A leaf vein'], 'Male gamete/powder from anther'], ['Where are ovules found?', ['Inside the ovary', 'On the petal', 'In the stem', 'On the leaf'], 'Inside the ovary'], ['Pollination means...', ['Transfer of pollen from anther to stigma', 'Seed growing into a plant', 'Fruit falling down', 'Root absorbing water'], 'Transfer of pollen from anther to stigma'], ['Self-pollination happens when pollen moves to...', ['The same flower or same plant', 'Only a bird', 'A rock', 'The soil'], 'The same flower or same plant'], ['Cross-pollination happens when pollen moves to...', ['A different flower/plant', 'The same anther', 'A root', 'A seed coat'], 'A different flower/plant'], ['Which part receives pollen during pollination?', ['Stigma', 'Filament', 'Sepal', 'Root'], 'Stigma'], ['Which insect is a common pollination agent?', ['Bee', 'Dog', 'Cow', 'Fish'], 'Bee'], ['Butterflies help pollination by...', ['Carrying pollen from flower to flower', 'Eating seeds only', 'Digging soil', 'Making roots'], 'Carrying pollen from flower to flower'], ['Which bird action can help pollination?', ['Visiting flowers for nectar', 'Swimming in ponds', 'Barking', 'Hiding underground'], 'Visiting flowers for nectar'], ['Wind pollination works best with pollen that is...', ['Light and dry', 'Heavy and sticky', 'Frozen', 'Made of stone'], 'Light and dry'], ['When insects visit flowers, pollen may stick to their...', ['Bodies/legs', 'Shadows', 'Sounds', 'Footprints only'], 'Bodies/legs'], ['Why do insects visit flowers?', ['For nectar', 'For salt water', 'For rocks', 'For metal'], 'For nectar'], ['What happens after pollination?', ['Pollen grain travels down the style', 'The flower turns into a bird', 'Roots disappear', 'Leaves become stones'], 'Pollen grain travels down the style'], ['The pollen tube grows down the...', ['Style', 'Petal', 'Sepal', 'Leaf'], 'Style'], ['Fertilization means...', ['Male gamete joins female gamete', 'Wind moves leaves', 'Seeds scatter', 'Plant loses petals'], 'Male gamete joins female gamete'], ['The male gamete is found in the...', ['Pollen grain', 'Root', 'Leaf', 'Fruit skin'], 'Pollen grain'], ['The female gamete is found in the...', ['Ovule', 'Anther', 'Filament', 'Petal'], 'Ovule'], ['Fertilization happens inside the...', ['Ovary', 'Petal', 'Leaf', 'Stem'], 'Ovary'], ['After fertilization, the ovule becomes a...', ['Seed', 'Petal', 'Root hair', 'Leaf'], 'Seed'], ['After fertilization, the ovary becomes a...', ['Fruit', 'Root', 'Stem', 'Pollen'], 'Fruit'], ['Why is pollination important?', ['It helps plants make seeds and fruits', 'It makes animals fly', 'It turns soil into glass', 'It stops plant growth'], 'It helps plants make seeds and fruits'], ['If pollination does not happen, plants may not form...', ['Seeds and fruits', 'Clouds and rain', 'Rocks and sand', 'Wings and legs'], 'Seeds and fruits'], ['Correct order:', ['Pollination → Fertilization → Seed/Fruit formation', 'Fruit → Pollen → Anther', 'Seed → Flower → No pollen', 'Root → Bird → Flower'], 'Pollination → Fertilization → Seed/Fruit formation'], ['Final vault: Flowering plants reproduce mainly by making...', ['Seeds', 'Stones', 'Clouds', 'Metal'], 'Seeds']];

let world = 0;
let mission = 0;
let score = 0;
let coins = 0;
let showingQuestion = false;
let started = false;
let soundOn = true;

let player = { x: 45, y: 420, w: 44, h: 56, vx: 0, vy: 0, onGround: false };
let platforms = [];
let portal = {};
let coinObjs = [];
let keys = {};
let audioCtx = null;

function playSound(type) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    let freq = 440;
    let duration = 0.12;

    if (type === 'coin') { freq = 880; duration = 0.08; }
    if (type === 'correct') { freq = 660; duration = 0.18; }
    if (type === 'wrong') { freq = 180; duration = 0.25; }
    if (type === 'world') { freq = 990; duration = 0.35; }

    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch(e) {}
}

function setupWorld() {
  const h = canvas.height;
  platforms = [
    { x: 0, y: h - 78, w: canvas.width * 0.34, h: 34 },
    { x: canvas.width * 0.30, y: h - 145, w: canvas.width * 0.28, h: 32 },
    { x: canvas.width * 0.53, y: h - 210, w: canvas.width * 0.28, h: 32 },
    { x: canvas.width * 0.73, y: h - 150, w: canvas.width * 0.23, h: 34 },
    { x: canvas.width * 0.82, y: h - 78, w: canvas.width * 0.18, h: 34 }
  ];

  portal = {
    x: canvas.width - 170,
    y: h - 210,
    w: 135,
    h: 135
  };

  coinObjs = [
    { x: canvas.width * 0.36, y: h - 190, taken: false },
    { x: canvas.width * 0.58, y: h - 255, taken: false },
    { x: canvas.width * 0.76, y: h - 200, taken: false }
  ];

  player.x = 45;
  player.y = h - 145;
  player.vx = 0;
  player.vy = 0;
}

function renderHUD() {
  if (!started) return;
  ui.innerHTML = `
    <div class="hud">
      <div class="box">${worlds[world].icon} ${worlds[world].name}</div>
      <div class="box">Score ${score}/30</div>
      <div class="box">Coins ${coins}</div>
      <div class="box">Mission ${world * 6 + mission + 1}/30</div>
      <div class="box" onclick="toggleSound()" style="pointer-events:auto;cursor:pointer;">Sound ${soundOn ? '🔊' : '🔇'}</div>
    </div>
    <div class="instructions">Easy Mode: Arrow Keys = Move | Spacebar = Small Jump | Touch the BIG portal</div>
  `;
}

window.toggleSound = function() {
  soundOn = !soundOn;
  renderHUD();
}

function showStart() {
  ui.innerHTML = `
    <div class="popup">
      <h1>🌸 Flower Investigation Obby</h1>
      <h2>Easy Mode + Sound</h2>
      <p>Walk through 5 bright Roblox-style science worlds. Collect pollen coins and answer checkpoint questions.</p>
      <p><strong>Controls:</strong> Arrow keys to move. Spacebar to jump.</p>
      <p class="small">The platforms are wide and beginner-friendly so students can focus on the science.</p>
      <button class="startBtn" onclick="startGame()">START MISSION</button>
    </div>
  `;
}

window.startGame = function() {
  started = true;
  setupWorld();
  renderHUD();
  playSound('world');
};

function currentQuestionIndex() {
  return world * 6 + mission;
}

function askQuestion() {
  if (showingQuestion) return;
  showingQuestion = true;
  const q = questions[currentQuestionIndex()];
  ui.innerHTML += `
    <div class="popup">
      <h2>Checkpoint Question</h2>
      <h2>${q[0]}</h2>
      ${q[1].map(a => `<button onclick="answerQuestion('${a.replace(/'/g, "\\'")}')">${a}</button>`).join('')}
    </div>
  `;
}

window.answerQuestion = function(answer) {
  const q = questions[currentQuestionIndex()];
  if (answer === q[2]) {
    score += 1;
    coins += 3;
    playSound('correct');
    alert('Correct! +3 pollen coins');
  } else {
    playSound('wrong');
    alert('Not quite. Correct answer: ' + q[2]);
  }

  mission += 1;
  showingQuestion = false;

  if (mission >= 6) {
    world += 1;
    mission = 0;
    if (world < worlds.length) playSound('world');
  }

  if (world >= worlds.length) {
    endGame();
    return;
  }

  setupWorld();
  renderHUD();
};

function endGame() {
  started = false;
  playSound('world');
  const percent = Math.round((score / 30) * 100);
  const title = percent >= 80 ? 'Master Botanist Champion 🏆' : percent >= 50 ? 'Flower Explorer ⭐' : 'Keep Practicing 🌱';
  ui.innerHTML = `
    <div class="popup">
      <h1>${title}</h1>
      <h2>Final Score: ${score}/30</h2>
      <h3>Total Pollen Coins: ${coins}</h3>
      <p>You completed all 5 worlds of the Flower Investigation Obby.</p>
      <button class="startBtn" onclick="location.reload()">PLAY AGAIN</button>
    </div>
  `;
}

function update() {
  if (!started || showingQuestion) return;

  player.vy += 0.55;
  player.x += player.vx;
  player.y += player.vy;
  player.onGround = false;

  platforms.forEach(p => {
    const falling = player.vy >= 0;
    const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
    const landsOnTop = player.y + player.h > p.y && player.y + player.h < p.y + 30;
    if (falling && overlapsX && landsOnTop) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  });

  if (player.y > canvas.height + 120) {
    player.x = 45;
    player.y = canvas.height - 145;
    player.vy = 0;
  }

  if (player.x < 0) player.x = 0;
  if (player.x > canvas.width - player.w) player.x = canvas.width - player.w;

  coinObjs.forEach(c => {
    if (!c.taken && Math.abs(player.x - c.x) < 48 && Math.abs(player.y - c.y) < 65) {
      c.taken = true;
      coins += 1;
      playSound('coin');
      renderHUD();
    }
  });

  const hitPortal =
    player.x + player.w > portal.x &&
    player.x < portal.x + portal.w &&
    player.y + player.h > portal.y &&
    player.y < portal.y + portal.h;

  if (hitPortal) askQuestion();
}

function drawBackground() {
  const w = worlds[world] || worlds[0];
  ctx.fillStyle = w.color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(130 + i * 230, 95 + (i % 2) * 45, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = '44px Arial';
  const icons = ['🌸','🌼','🐝','🦋','🌱','🍎'];
  icons.forEach((ic, i) => {
    ctx.fillText(ic, 100 + i * 230, canvas.height - 110 - (i % 2) * 90);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 28px Arial';
  ctx.fillText('➡ GO TO THE CHECKPOINT', canvas.width - 470, 95);
}

function drawArrow(x, y) {
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 35, y - 22);
  ctx.lineTo(x - 35, y - 8);
  ctx.lineTo(x - 90, y - 8);
  ctx.lineTo(x - 90, y + 8);
  ctx.lineTo(x - 35, y + 8);
  ctx.lineTo(x - 35, y + 22);
  ctx.closePath();
  ctx.fill();
}

function draw() {
  drawBackground();

  if (!started) return;

  const w = worlds[world];

  platforms.forEach(p => {
    ctx.fillStyle = w.ground;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#ffffff66';
    ctx.fillRect(p.x, p.y, p.w, 7);
    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('SAFE PATH', p.x + 16, p.y + 22);
  });

  coinObjs.forEach(c => {
    if (!c.taken) {
      ctx.fillStyle = 'gold';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 15px Arial';
      ctx.fillText('$', c.x - 4, c.y + 5);
    }
  });

  drawArrow(portal.x - 20, portal.y + 65);

  ctx.fillStyle = w.accent;
  ctx.fillRect(portal.x, portal.y, portal.w, portal.h);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 6;
  ctx.strokeRect(portal.x, portal.y, portal.w, portal.h);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('CHECKPOINT', portal.x + 12, portal.y + 62);
  ctx.fillText('ENTER', portal.x + 40, portal.y + 88);

  ctx.fillStyle = '#ec4899';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(player.x + 14, player.y + 18, 4, 0, Math.PI * 2);
  ctx.arc(player.x + 30, player.y + 18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'white';
  ctx.fillRect(player.x + 11, player.y + 38, 24, 4);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Scientist', player.x - 3, player.y - 8);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'ArrowRight') player.vx = 4.2;
  if (e.key === 'ArrowLeft') player.vx = -4.2;
  if ((e.key === ' ' || e.code === 'Space') && player.onGround) {
    player.vy = -10.5;
  }
});

document.addEventListener('keyup', e => {
  keys[e.key] = false;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') player.vx = 0;
});

showStart();
loop();
