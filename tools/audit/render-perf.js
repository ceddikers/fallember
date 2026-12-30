// node tools/audit.js tools/audit/render-perf.js "" 1
// Check pixel output and count avoidable work. Timings from headless Chrome
// vary with load and the GPU backend, so they aren't pass/fail thresholds.
async (S, N, A) => {
  if (Store.canWrite || N !== 1) throw Error('Use tools/audit.js with one fresh tab');
  const check = (ok, why) => { if (!ok) throw Error(why); }, result = {};
  const pixels = g => new Uint32Array(g.getImageData(0, 0, g.canvas.width, g.canvas.height).data.buffer);
  const same = (a, b) => a.length === b.length && a.every((p, i) => p === b[i]);

  // Compare the advances with the actual rendered sprites, including margins,
  // fallback glyphs, name substitution, tracking and trailing spaces.
  uiBegin();
  let widths = 0;
  for (const s of ['', '   ', '  A B  ', 'X?', 'a·3', '{hero}', '🌙']) {
    for (const font of ['S', 'M']) for (const n of [1, 2, 3, 4, 5, 6]) {
      for (const track of [0, 1, 4]) for (const cut of [false, true]) {
        const o = { font, n, track, cut };
        check(uiTextW(s, o) === uiText(s, 16, 100, o), 'Width ' + s + JSON.stringify(o));
        widths++;
      }
    }
  }
  textCache.clear();
  const t0 = performance.now();
  for (let i = 0; i < 500; i++) uiWrapLines('Item ' + i + ' | HP +10 ATK +5 DEF +2', 108);
  result.wrapMs = +(performance.now() - t0).toFixed(2);
  check(!textCache.size, 'Measuring text created pictures');
  const label = s => textArt(s, FONT_S, 1, 0, '#fff4ee', 'line', false), hot = label('HP');
  for (let i = 0; i < 1500; i++) {
    label(String(i));
    check(label('HP') === hot && textCache.size <= 700, 'HUD cache churn');
  }
  result.widths = widths;

  // Compare the batched tilt against a column-by-column reference.
  const [source, q] = mk(UW, UH), [, ref] = mk(UW, UH), [, dest] = mk(UW, UH);
  for (let x = 0; x < UW; x++) {
    q.fillStyle = x % 2 ? '#cb6655' : 'rgba(90,150,255,0.65)';
    q.fillRect(x, x % 97, 1, UH - 107);
  }
  const draw = dest.drawImage;
  let calls = 0;
  dest.drawImage = function (...args) { calls++; draw.apply(this, args); };
  result.tiltCopies = [];
  for (const slope of [0, 0.03, -0.055, 0.125, -0.25]) {
    const pivot = 73.75;
    ref.clearRect(0, 0, UW, UH); dest.clearRect(0, 0, UW, UH);
    for (let x = 0; x < UW; x++) ref.drawImage(source, x, 0, 1, UH, x, Math.round((x - pivot) * slope), 1, UH);
    calls = 0; shearBlit(source, slope, pivot, dest);
    check(calls < UW && same(pixels(ref), pixels(dest)), 'Tilt ' + slope);
    result.tiltCopies.push(calls);
  }

  // A background may also be frame zero of a moving layer.
  const alias = { frames: [source, source] };
  let copies = 0;
  const layers = fieldLayers({ bg: source, front: dest.canvas }, alias, HTMLCanvasElement, () => ({ n: ++copies }));
  check(copies === 2 && alias.frames.every(f => f === layers.bg), 'Duplicate field transfer');

  Coach.start = () => false;
  Settings.motion = 'full';
  AU.run({ lv: 40, party: ['mage', 'healer'] });
  const F = AU.start({ name: 'Render test', kinds: ['tusker', 'tusker', 'tusker'] }, 'fight');
  F.intro = F.firstTry = null; F.phase = 'menu'; F.turn = F.living('hero')[0];
  F.turn.focus = FOCUS_MAX; F.turn.od = OD_MAX; App.live = true;
  Menu.reset(); Menu.update(); Menu.setRow(0);
  App.last = AU.now;
  AU.frames(0.3);

  // Count actual effect composites. The live renderer can skip a requested
  // layer that had no visible drawing commands.
  const original = Lens.g.drawImage;
  let passes = 0;
  Lens.g.drawImage = function (image) {
    if (image === Lens.low) passes++;
    return original.apply(this, arguments);
  };
  // Turning off depth blur leaves bloom on. The ice reflection needs both.
  if (Lens.gl) {
    const gl = Lens.gl.gl, drawArrays = gl.drawArrays, blur = Settings.blur;
    let draws = 0;
    gl.drawArrays = function (...args) { draws++; return drawArrays.apply(this, args); };
    const lens = (enabled, tilt, fx) => {
      Settings.blur = enabled; draws = 0;
      drawLensGL(Lens.gl, Lens, 640, 360, { tilt, fx });
      return draws;
    };
    const full = lens(true, 0.85), sharp = lens(true, 0);
    check(full === sharp + 4 && lens(false, 0.85) === sharp, 'Redundant blur');
    check(lens(false, 0, { under: { k: 1, hy: 0.5 } }) === full, 'Missing ice pass');
    result.lens = { full, sharp };
    gl.drawArrays = drawArrays; Settings.blur = blur;
  }
  const sample = (name, n, bot) => {
    const ms = []; passes = 0;
    for (let i = 0; i < n; i++) {
      if (bot) botStep(bot);
      else if (i % 20 === 0) Menu.move(1);
      const start = performance.now();
      frame(AU.now += 1000 / 60);
      ms.push(performance.now() - start);
    }
    ms.sort((a, b) => a - b);
    const at = p => +ms[Math.floor(ms.length * p)].toFixed(2);
    result[name] = { frames: n, passes, medianMs: at(0.5), p95Ms: at(0.95) };
  };
  sample('menu', A.menu || 60);
  sample('fight', A.fight || 150, botMake(F, { seed: 1, skill: 0.6, auto: true }));
  Lens.g.drawImage = original;
  result.webgl = !!Lens.gl;

  // Reuse the previous mask only while both the scenery and the exact holes
  // match. Compare changes against freshly painted masks.
  const makeMask = front => {
    // Read both gradients on the same backend. Repeated readbacks can switch
    // just the reused canvas to software in the middle of the comparison.
    const frontC = document.createElement('canvas');
    frontC.width = front.width; frontC.height = front.height;
    frontC.getContext('2d', { willReadFrequently: true });
    return { M: Stage.M, front, frontC, frontCut: Stage.frontCut };
  };
  const mask = makeMask(source), reference = makeMask(source);
  const near = { u: { side: 'hero' }, x: 100, y: AH - 55, lift: 0 };
  const oldVis = View.vis;
  View.vis = [near];
  reference.frontCut();
  const canvas = mask.frontCut(), ctx = canvas.getContext('2d');
  const copy = ctx.drawImage;
  let repaints = 0;
  ctx.drawImage = function (...args) { repaints++; return copy.apply(this, args); };
  mask.frontCut();
  check(repaints === 0, 'Repeated static foreground');
  for (const change of [() => near.x += 0.5, () => near.lift = 6, () => View.vis.push({ ...near, x: 220 }),
    () => View.vis.pop(), () => mask.front = dest.canvas]) {
    change();
    // The old renderer also reused its canvas, but repainted every time.
    reference.front = mask.front; reference.frontSource = null;
    const painted = mask.frontCut(), fresh = reference.frontCut();
    check(same(pixels(painted.getContext('2d')), pixels(fresh.getContext('2d'))), 'Stale foreground after ' + change);
  }
  check(repaints === 5, 'Missed mask change');
  View.vis = oldVis;

  const scene = Lens.begin();
  scene.fillStyle = '#533829'; scene.fillRect(20, 15, 100, 100);
  const unlit = pixels(scene);
  Light.amb = [1, 1, 1]; Light.build(1); Light.apply(scene);
  check(same(unlit, pixels(scene)) && pixels(Light.g).every(p => p === 0xffffffff), 'Full ambient light');

  // The same light moves, fades and changes colour. Force a fresh calculation
  // for comparison after each cached draw, including at the scene edge.
  const pool = (x, a) => {
    Lens.begin();
    Lens.chunky(q => Duo.pool(q, x, 170, 76.4, ['#a53818', a > 0.5 ? '#ffad28' : '#f38c34'], a, 0.26));
    return pixels(scene);
  };
  for (const x of [18.5, 350, AW - 1]) {
    pool(x, 1);
    for (const a of [0.77, 0.32, 0.08]) {
      const cached = pool(x, a); Duo._pool = null;
      check(same(cached, pool(x, a)), 'Stale floor light');
    }
  }
  // A large blaze and a narrow sword flame alternate on the same surface.
  // Check both the row stride and transparent pixels from the previous draw.
  const fire = document.createElement('canvas');
  fire.width = 113; fire.height = 81;
  const g = fire.getContext('2d', { willReadFrequently: true });
  const flame = (w, h, wind, lit) => {
    g.clearRect(0, 0, fire.width, fire.height);
    skBlaze(g, 0, 0, w, h, (x, y) => lit && x < w * 0.8 && y > h * 0.6 ? 1 : 0,
      { seed: 41, len: 21, t: 0.16, wind, c01: true });
    return pixels(g);
  };
  for (const test of [[39, 47, -0.3, true], [42, 34, 0.4, true], [37, 71, 0, false]]) {
    flame(fire.width, fire.height, 0.1, true);
    const image = skBlaze.scratch.img, cached = flame(...test);
    check(image && skBlaze.scratch.img === image, 'Reallocated fire image');
    skBlaze.scratch = null;
    check(same(cached, flame(...test)), 'Stale flame pixels');
  }
  return [result];
}
