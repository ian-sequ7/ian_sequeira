// Jeff, a small pixel cat that lives along the bottom of the window.
// He follows the pointer, hops when clicked, and chases his ball.
// On pages with <body data-pet="full"> he is always out and also has a food bowl and a cat tree.
// Everywhere else he stays away until the footer button calls him, and then stays for the visit.
// <body data-pet="out"> (the 404 page) starts with him out. Late at night he starts asleep.
// Everything is drawn from the grids below, so there are no image files. Purely decorative.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var full = document.body.getAttribute('data-pet') === 'full';
  var S = 3; // screen pixels per sprite pixel

  // Whether Jeff is out. Remembered for this visit only; storage can be unavailable, so it is optional.
  function recall() { try { return window.sessionStorage.getItem('jeff') === '1'; } catch (e) { return false; } }
  function remember(v) { try { window.sessionStorage.setItem('jeff', v ? '1' : '0'); } catch (e) {} }
  var out = full || document.body.getAttribute('data-pet') === 'out' || recall();
  var hour = new Date().getHours();
  var night = hour >= 22 || hour < 6;
  var running = false;
  var pieces = [];

  var BODY = [
    '..........X...X.',
    '..........XXXXX.',
    'X.........XoXoX.',
    'X.........XXXXX.',
    '.X..XXXXXXXXXX..',
    '.XXXXXXXXXXXXX..',
    '..XXXXXXXXXXXX..',
    '..XXXXXXXXXXXX..'
  ];
  var SHUT = BODY.slice(0, 2).concat(['X.........XXXXX.'], BODY.slice(3));
  var CAT = {
    walkA: BODY.concat(['..XX.XX..XX.XX..', '..X..X...X..X...', '................']),
    walkB: BODY.concat(['..XX.XX..XX.XX..', '...X..X...X..X..', '................']),
    sit:   ['................'].concat(BODY, ['..XXXXXXXXXXXX..', '..XX........XX..']),
    blink: ['................'].concat(SHUT, ['..XXXXXXXXXXXX..', '..XX........XX..'])
  };
  var HEART = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
  var ZED = ['XXX', '..X', '.X.', 'XXX'];
  var BALL = ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'];
  var BOWL_EMPTY = ['.........', 'XXXXXXXXX', '.XXXXXXX.'];
  var BOWL_FULL = ['..ooooo..', 'XXXXXXXXX', '.XXXXXXX.'];
  var TREE = [
    '....XXXXXXXX....',
    '....XXXXXXXX....',
    '.......XX.......',
    '.......XX.......',
    '.......XX.......',
    '.......XX.......',
    '..XXXXXXXXXXXX..',
    '.XXXXXXXXXXXXXX.',
    '.XXXXX....XXXXX.',
    '.XXXX......XXXX.',
    '.XXXX......XXXX.',
    '.XXXX......XXXX.',
    '.XXXXXXXXXXXXXX.'
  ];

  function token(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  function sprite(cols, rows, label, extraClass) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pet' + (extraClass ? ' ' + extraClass : '');
    b.setAttribute('aria-label', label);
    var c = document.createElement('canvas');
    c.width = cols * S;
    c.height = rows * S;
    b.appendChild(c);
    b.hidden = !out;
    document.body.appendChild(b);
    pieces.push(b);
    return { el: b, canvas: c, ctx: c.getContext('2d'), w: cols * S, h: rows * S };
  }

  function paint(s, grid, palette, offsetRow, flip) {
    var ctx = s.ctx;
    ctx.save();
    if (flip) { ctx.translate(s.canvas.width, 0); ctx.scale(-1, 1); }
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        var ch = grid[r][c];
        if (ch === '.') continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(c * S, (r + offsetRow) * S, S, S);
      }
    }
    ctx.restore();
  }

  function move(s, x, y) {
    s.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(-y) + 'px)';
  }

  // --- Pieces ---
  var cat = sprite(16, 18, 'Pet Jeff');
  var ball = sprite(5, 5, 'Throw the ball for Jeff');
  var bowl = full ? sprite(9, 3, 'Fill the food bowl for Jeff', 'pet-prop') : null;
  var tree = full ? sprite(16, 13, 'Send Jeff to his tree', 'pet-prop') : null;

  var state = {
    x: 60, target: 60, dir: 1, hop: 0, heart: 0, rest: 0, tick: 0,
    mode: night ? 'sleep' : 'free',   // free | ball | eat | nap | sleep
    bats: 0, timer: 0, bowlFull: false,
    bx: 150, by: 0, vx: 0, vy: 0
  };

  function width() { return document.documentElement.clientWidth; }
  function bowlX() { return 20; }
  function treeX() { return width() - tree.w - 16; }

  function drawStatic() {
    var ink = getComputedStyle(cat.el).color;
    var soft = token('--ink-soft', '#777');
    var accent = token('--accent', '#a33');
    ball.ctx.clearRect(0, 0, ball.w, ball.h);
    paint(ball, BALL, { X: accent }, 0, false);
    if (full) {
      bowl.ctx.clearRect(0, 0, bowl.w, bowl.h);
      paint(bowl, state.bowlFull ? BOWL_FULL : BOWL_EMPTY, { X: soft, o: accent }, 0, false);
      tree.ctx.clearRect(0, 0, tree.w, tree.h);
      paint(tree, TREE, { X: soft }, 0, false);
      move(bowl, bowlX(), 0);
      move(tree, treeX(), 0);
    }
    return { ink: ink, accent: accent };
  }

  function drawCat(frame, colors, bob) {
    var ctx = cat.ctx;
    ctx.clearRect(0, 0, cat.w, cat.h);
    var lift = state.hop > 0 ? Math.round(Math.sin((state.hop / 18) * Math.PI) * 5) : 0;
    paint(cat, CAT[frame], { X: colors.ink, o: token('--paper', '#fff') }, 7 - lift + (bob || 0), state.dir < 0);
    if (state.heart > 0) {
      paint(cat, HEART, { X: colors.accent }, 1 + (state.heart > 28 ? 1 : 0), false);
    } else if ((state.mode === 'nap' && state.timer > 0) || state.mode === 'sleep') {
      var z = { el: cat.el, canvas: cat.canvas, ctx: cat.ctx };
      ctx.save();
      ctx.translate((state.dir < 0 ? 1 : 11) * S, (Math.floor(state.tick / 40) % 2) * S);
      paint(z, ZED, { X: colors.ink }, 1, false);
      ctx.restore();
    }
  }

  function wake() { state.mode = 'free'; state.timer = 0; state.rest = 0; }

  function step() {
    if (!out) { running = false; return; }
    state.tick++;
    var colors = drawStatic();
    var max = width() - cat.w - 8;
    var moving = false, frame, bob = 0;

    // Ball physics: gravity, floor and wall bounces.
    if (state.by > 0 || state.vy !== 0 || Math.abs(state.vx) > 0.05) {
      state.vy -= 0.5;
      state.bx += state.vx;
      state.by += state.vy;
      if (state.by <= 0) {
        state.by = 0;
        state.vy = Math.abs(state.vy) > 1.5 ? -state.vy * 0.55 : 0;
        state.vx *= 0.8;
      }
      if (state.bx < 4) { state.bx = 4; state.vx = Math.abs(state.vx) * 0.7; }
      if (state.bx > width() - ball.w - 4) { state.bx = width() - ball.w - 4; state.vx = -Math.abs(state.vx) * 0.7; }
      if (Math.abs(state.vx) < 0.05) state.vx = 0;
    }
    var ballMoving = state.by > 0 || state.vx !== 0;

    if (state.mode === 'ball') state.target = state.bx - cat.w / 2 + (state.dir > 0 ? -10 : 10);
    if (state.mode === 'eat') state.target = bowlX() + bowl.w - 6;
    if (state.mode === 'nap') state.target = treeX() - cat.w + 10;
    if (state.mode === 'sleep') state.target = state.x;
    state.target = Math.max(8, Math.min(state.target, max));

    if (!reduce && state.hop === 0 && Math.abs(state.target - state.x) > 4 && !(state.mode === 'nap' && state.timer > 0) && !(state.mode === 'eat' && state.timer > 0)) {
      state.dir = state.target > state.x ? 1 : -1;
      state.x += state.dir * (state.mode === 'ball' ? 2.4 : 1.6);
      moving = true;
      state.rest = 0;
    } else {
      state.rest++;
      if (state.mode === 'ball' && !ballMoving) {
        // Arrived at a resting ball: bat it a few times, then lose interest.
        if (state.bats < 3 && Math.abs(state.bx - (state.x + cat.w / 2)) < 40) {
          state.dir = state.bx > state.x + cat.w / 2 ? 1 : -1;
          state.vx = state.dir * (3 + Math.random() * 2);
          state.vy = 4 + Math.random() * 2;
          state.by = 1;
          state.bats++;
        } else if (state.bats >= 3) {
          wake();
        }
      } else if (state.mode === 'eat') {
        if (state.timer === 0) { state.timer = 200; state.dir = -1; }
        state.timer--;
        bob = Math.floor(state.tick / 10) % 2;
        if (state.timer <= 0) { state.bowlFull = false; wake(); }
      } else if (state.mode === 'nap') {
        if (state.timer === 0) { state.timer = 60 * 14; state.dir = 1; }
        state.timer--;
        if (state.timer <= 0) wake();
      } else if (state.mode === 'sleep') {
        // Asleep until clicked.
      } else if (!reduce && state.rest > 60 * 9) {
        // Nothing to do for a while: nap in the tree if there is one, otherwise wander.
        if (full && Math.random() < 0.5) { state.mode = 'nap'; }
        else { state.target = 8 + Math.random() * Math.max(max - 8, 1); }
        state.rest = 0;
      }
    }

    if (state.hop > 0) state.hop--;
    if (state.heart > 0) state.heart--;
    if (moving) frame = Math.floor(state.tick / 9) % 2 ? 'walkA' : 'walkB';
    else if ((state.mode === 'nap' && state.timer > 0) || state.mode === 'sleep') frame = 'blink';
    else frame = state.tick % 240 < 8 ? 'blink' : 'sit';

    move(cat, state.x, 0);
    move(ball, state.bx, state.by);
    drawCat(frame, colors, bob);
    window.requestAnimationFrame(step);
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || state.mode !== 'free') return;
    state.target = e.clientX - cat.w / 2;
  }, { passive: true });

  cat.el.addEventListener('click', function () {
    if (state.mode === 'nap' || state.mode === 'eat' || state.mode === 'sleep') wake();
    state.hop = reduce ? 0 : 18;
    state.heart = 40;
  });

  ball.el.addEventListener('click', function () {
    if (reduce) return;
    var away = state.bx > width() / 2 ? -1 : 1;
    state.vx = away * (6 + Math.random() * 5);
    state.vy = 8 + Math.random() * 3;
    state.by = 1;
    state.bats = 0;
    state.timer = 0;
    state.mode = 'ball';
  });

  if (full) {
    bowl.el.addEventListener('click', function () {
      state.bowlFull = true;
      state.timer = 0;
      state.mode = 'eat';
    });
    tree.el.addEventListener('click', function () {
      state.timer = 0;
      state.mode = 'nap';
    });
  }

  function start() {
    if (running) return;
    running = true;
    window.requestAnimationFrame(step);
  }

  // The footer button. It is hidden in the markup, so without this script nothing shows.
  var toggle = document.querySelector('[data-jeff]');
  var words = document.createElement('span');
  function label() { words.textContent = out ? 'Send Jeff home' : 'Spawn Jeff'; }
  if (toggle && !full) {
    // A small sitting Jeff on the button, so it is clear what it does.
    var face = document.createElement('canvas');
    var F = 2, grid = CAT.sit.slice(1);
    face.width = 16 * F; face.height = grid.length * F;
    face.setAttribute('aria-hidden', 'true');
    var fctx = face.getContext('2d');
    function drawFace() {
      fctx.clearRect(0, 0, face.width, face.height);
      for (var r = 0; r < grid.length; r++) for (var c = 0; c < 16; c++) {
        var ch = grid[r][c];
        if (ch === '.') continue;
        fctx.fillStyle = ch === 'o' ? token('--paper', '#fff') : getComputedStyle(toggle).color;
        fctx.fillRect(c * F, r * F, F, F);
      }
    }
    toggle.textContent = '';
    toggle.appendChild(face);
    toggle.appendChild(words);
    drawFace();
    if (window.matchMedia) {
      var scheme = window.matchMedia('(prefers-color-scheme: dark)');
      if (scheme.addEventListener) scheme.addEventListener('change', drawFace);
    }
    label();
    toggle.hidden = false;
    document.addEventListener('themechange', drawFace);
    toggle.addEventListener('click', function () {
      out = !out;
      remember(out);
      for (var i = 0; i < pieces.length; i++) pieces[i].hidden = !out;
      if (out) {
        // Walk in from the left edge.
        wake();
        state.x = reduce ? 60 : -cat.w;
        state.target = 60;
        state.dir = 1;
        state.bx = 150; state.by = 0; state.vx = 0; state.vy = 0;
        start();
      }
      label();
    });
  }

  if (out) start();
})();
