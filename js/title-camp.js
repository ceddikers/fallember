'use strict';

// Before First Light. Take the woodland renderer before the area scripts add their own
// scenery and guests. The title has its own paint, poses and lights, independent of Run.s.
const TitleCamp = (() => {
  const seatedPose = Camp.pose;
  const camp = {
    ...Camp, seats: {}, titleParty: [], moonX: 480, moonY: 145,
    SEATS: { ...Camp.SEATS, mage: { x: 353, y: 246, dir: -1 }, archer: { x: 373, y: 210, dir: -1 } },
    seatLight: { duelist: 1.2, archer: 1.7, healer: 2.6 }, rimLight: {},
    pose: titlePose,
    seatOf(kind) { return this.titleParty.includes(kind); },
  };
  // Silent timing. Title.pianoTime aligns both ends of the reveal to the score.
  const HIT = 6.88, FLARE = 10.31, REVEAL = FLARE - HIT;
  const PEAK = FLARE + 0.32, MENU = PEAK + 0.12;
  const FADE_END = MENU + 0.8, STAGGER = 0.06, SETTLED = FADE_END + 3 * STAGGER;
  const INLAYS = [15, 279]; // centres of the F and R in the 320px wordmark
  const unit = x => clamp(x, 0, 1);
  const phase = (t, a, b) => smooth(unit((t - a) / (b - a)));
  let letters, relief, ink, layer, border, dusk, cursor;

  // Let the flame draw their attention in sequence. Leave space between
  // the later gestures, using the title clock so a skip never queues them.
  const reactionDelay = { hero: 0, mage: 0.26, duelist: 0.5, archer: 0.8, healer: 1.05 };
  function titlePose(kind, t) {
    const p = seatedPose.call(this, kind, t);
    const age = t - HIT - reactionDelay[kind];
    const look = phase(age, 0, 0.48) * (1 - phase(age, 3.43, 4.1));
    const beat = (t - 14) % 36;
    if (kind === 'hero') {
      // Sit up at the first spark. Later, lean in and warm both palms.
      const warm = castBump(beat, 11, 14.7, 0.9, 1.05);
      const rub = castBump(beat, 12, 13.7) * Math.sin(beat * 13);
      p.glance = look > 0.48 || (beat > 30 && beat < 31.6 && this.seatOf('mage'));
      p.leanF += 0.14 * warm - 0.22 * look;
      p.stt += 1.4 * look;
      p.hRf += 30 * warm + 3 * rub; p.hLf += 30 * warm - 3 * rub;
      p.hRu += 9 * warm + 3 * rub; p.hLu += 9 * warm - 3 * rub;
    } else if (kind === 'mage') {
      // Support the book with one hand and follow the turning leaf with the other.
      const turn = castBump(beat, 0, 2.9, 0.65, 0.85);
      const page = phase(beat, 0.72, 1.94);
      p.look = look > 0.42 ? 1 : 0; p.tip += 8 * turn - 17 * look;
      p.bf = page < 1 ? page : 0;
      p.by -= 3 * turn; p.bx += 2 * turn; p.br += 21 * turn; p.glow += 0.5 * turn;
      p.rHy -= 3 * turn; p.rHx += 1.5 * turn;
      p.lHx += (5 - 10 * page) * turn;
      p.lHy -= (3 + 4 * Math.sin(Math.PI * page)) * turn; p.lEy -= 2 * turn;
    } else if (kind === 'duelist') {
      const cuff = castBump(beat, 5, 8.5, 0.8, 0.9);
      const tug = castBump(beat, 6, 6.6, 0.32, 0.28) + 0.65 * castBump(beat, 6.9, 7.5);
      p.tip += 13 * cuff - 9 * look; p.lean += 2 * cuff + look;
      p.rEx += 5 * cuff; p.rEy -= 3 * cuff;
      p.rHx += 12 * cuff + 2 * tug; p.rHy -= 14 * cuff + 2 * tug;
      p.lHx += 2 * cuff - 2 * tug; p.lHy -= 4 * cuff - tug; p.lEy -= 2 * cuff;
    } else if (kind === 'archer') {
      p.tip += 9 * look; p.lean += look;
      // Lift a loose arrow by the nock, sight along the shaft and put it back.
      const u = beat - 16;
      if (u > 0 && u < 4.8) {
        const rest = [p.rEx, p.rEy, p.rHx, p.rHy, 92, 0];
        const reach = [-8, -20, -9, -22, 92, 9], lift = [-9, -25, -4, -31, 58, -5];
        [p.rEx, p.rEy, p.rHx, p.rHy, p.haA, p.tip] = castKeys(u, [
          [0, rest], [0.65, reach], [0.9, reach], [1.35, lift],
          [1.95, [-1, -23, 8, -29, -12, 0]], [2.6, [-2, -22, 7, -27, 8, 9]],
          [3.18, [-1, -22, 8, -28, -5, 4]], [3.72, lift], [4.12, reach], [4.8, rest],
        ]);
        p.ha = u >= 0.77 && u < 4.12 ? 1 : 0;
      }
    } else if (kind === 'healer') {
      // Steady the staff with her free hand. The chain settles after the wrist.
      const u = beat - 23, tend = castBump(u, 0, 4.5, 1, 1.2);
      const swing = Math.max(0, u - 2.95);
      p.lean += look + 2 * tend; p.tip -= 8 * look + 13 * tend;
      p.lHx += 5 * tend; p.lHy -= 12 * tend; p.lEy -= 4 * tend;
      p.rHy -= 3 * tend; p.rEy -= 2 * tend; p.wa += 7 * tend;
      p.pull = -0.62 * Math.sin(u * 4) * tend + 0.75 * Math.exp(-swing) * Math.sin(5 * swing);
      p.glow += 0.58 * castBump(u, 0.8, 4.35, 0.86, 1.4);
      this.lamp = healRig(p).lamp;
      this.lampGlow = p.glow;
    }
    return p;
  }

  function sheet(w = AW, h = AH) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }

  // Slot previews borrow the title's clock and seats, never the live save.
  // Cache only the camp paintings needed during this visit to the title.
  const paintings = new Map();
  let home, outgoing, changedAt;
  function preview(party = home, t) {
    const key = party.join();
    if (key === camp.titleParty.join()) return;
    if (uiMotion() && t != null) {
      outgoing ||= sheet();
      outgoing.drawImage(layer.canvas, 0, 0);
      changedAt = t;
    } else changedAt = null;
    camp.titleParty = party;
    if (!paintings.has(key)) {
      camp.build();
      paintings.set(key, { bg: camp.bg, stones: camp.stones });
    } else Object.assign(camp, paintings.get(key));
  }

  function take(party, made) { if (!paintings.has(party.join())) paintings.set(party.join(), made); }

  function open(saves = []) {
    home = ['hero', ...ROSTER.filter(rosterOpen)];
    paintings.clear();
    changedAt = null;
    if (camp.bg) paintings.set(camp.titleParty.join(), { bg: camp.bg, stones: camp.stones });
    // Bake the distinct clearings before the piano begins. Doing this on
    // the first hover would stall both the cursor and the fire.
    // (2026-12-30) The painter does the others' aside while the title comes up (js/fieldwork.js), a third of a second of black each
    const others = saves.map(save => save?.party || ['hero']);
    if (FieldWork.can() && !FieldWork.failed.camp) FieldWork.title = others.filter((p, i) => p.join() !== home.join() && !paintings.has(p.join()) && others.findIndex(q => q.join() === p.join()) === i).map(party => ({ party, moonX: camp.moonX, moonY: camp.moonY }));
    else for (const party of others) preview(party);
    preview(home);
    camp.seats = {};
    cursor = null;
    if (!layer) {
      layer = sheet(); border = sheet(); dusk = sheet(); ink = sheet(320, 60);
      relief = sheet(320, 60);
      letters = wordmark();
      buildBorder();
    }
    // Prime the seats and keep the instant just before ignition for the ember pass.
    camp.low = 1.45; camp.flare = 0; camp.unlit = true;
    paintClearing(dusk, HIT);
    camp.unlit = false;
  }

  // Hand-cut capitals on the same pixel grid as the camp. The extended F
  // and the leg of the R frame the smaller letters like the two trees.
  function wordmark() {
    const face = sheet(320, 60);
    const cuts = {
      F: 'M0 1 Q9 6 19 6 H37 L46 4 L37 18 L36 12 L32 11 H17 V26 L26 25 L33 19 L30 34 L27 30 H17 V44 L7 58 L9 42 V13 Z M11 14 L13 21 L15 14 L13 10 Z',
      A: 'M-1 47 L3 43 L17 9 L31 43 L35 47 H19 L23 43 L20 35 L10 36 L7 43 L11 47 Z M11 33 L19 32 L15 21 Z',
      L: 'M0 12 L17 13 L12 17 V43 L20 42 L29 35 L25 47 H0 L4 43 V17 Z',
      E: 'M0 13 H28 L26 23 L22 17 H12 V28 L19 27 L24 23 L22 36 L19 31 H12 V43 L21 42 L30 35 L26 47 H0 L4 43 V17 Z',
      M: 'M0 47 L4 43 V17 L0 12 L12 13 L23 35 L34 13 L45 12 L41 17 V43 L45 47 H29 L33 43 V24 L21 51 L8 24 V43 L12 47 Z',
      B: 'M0 13 H20 Q29 13 29 21 Q29 26 22 29 Q32 31 32 38 Q32 47 20 47 H0 L4 43 V17 Z M12 16 V28 H15 Q22 28 22 22 Q22 16 15 16 Z M12 31 V44 H16 Q24 44 24 38 Q24 31 16 31 Z',
      R: 'M0 6 H23 Q36 6 37 17 Q37 26 25 29 Q36 46 49 55 Q36 54 28 45 L17 31 H14 V43 L19 47 H0 L5 42 V12 Z M14 10 V28 L20 27 Q29 25 29 18 Q29 10 20 10 Z M7 14 L9 21 L11 14 L9 10 Z',
    };
    const offsets = [2, 33, 70, 99, 128, 159, 206, 240, 270];
    [...'FALLEMBER'].forEach((letter, i) => {
      face.setTransform(1, 0, 0, 1, offsets[i], 0);
      face.fill(new Path2D(cuts[letter]), 'evenodd');
    });
    face.resetTransform();
    // Snap the silhouettes once, then pick out the raised edges in light.
    const mask = face.getImageData(0, 0, 320, 60).data;
    const solid = (x, y) => x >= 0 && x < 320 && mask[(y * 320 + x) * 4 + 3] >= 128;
    // A narrow ivory ridge above a copper bevel, with a bowed reflection
    // across the face. Keep the shadow separate from the moving highlights.
    const gold = face.createRadialGradient(160, -590, 598, 160, -590, 651);
    for (const [p, color] of [[0,'#ffd08b'],[0.26,'#fffbe1'],[0.50,'#ffe7a8'],[0.51,'#ca7440'],[0.69,'#ffbf65'],[0.89,'#ed762e'],[1,'#ffca68']]) gold.addColorStop(p, color);
    face.clearRect(0, 0, 320, 60);
    for (let y = 0; y < 60; y++) for (let x = 0; x < 320; x++) {
      if (!solid(x, y)) continue;
      relief.fillStyle = '#190d17'; relief.fillRect(x - 1, y, 3, 4);
      face.fillStyle = !solid(x, y - 1) ? '#fffff3' : !solid(x, y + 1) ? '#ffb044' :
        !solid(x - 1, y) ? '#fff3bb' : !solid(x + 1, y) ? '#8e351b' :
        !solid(x + 2, y + 2) ? (y < 28 ? '#dc9350' : '#a04520') :
        !solid(x - 2, y - 2) ? (y < 28 ? '#fffde9' : '#ffda83') : gold;
      face.fillRect(x, y, 1, 1);
    }
    for (const x of INLAYS) {
      face.fillStyle = '#9e2c13'; face.fillRect(x - 1, 11, 2, 8);
      face.fillStyle = '#ed5219'; face.fillRect(x - 2, 13, 4, 3);
      face.fillStyle = '#ffa32b'; face.fillRect(x - 1, 12, 2, 5);
      face.fillStyle = '#fff1a1'; face.fillRect(x - 1, 13, 1, 2);
    }
    relief.globalCompositeOperation = 'source-atop';
    relief.globalAlpha = 0.45;
    relief.drawImage(face.canvas, 0, 1);
    return face.canvas;
  }

  function halo(g, x, y, w, h, color, edge = 'transparent') {
    g.save(); g.translate(x, y); g.scale(w, h);
    const z = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    z.addColorStop(0, color); z.addColorStop(1, edge);
    g.fillStyle = z; g.fillRect(-1, -1, 2, 2); g.restore();
  }

  function spark(g, x, y, t) {
    x = Math.round(x); y = Math.round(y);
    halo(g, x, y, 13, 15, '#ef380479'); halo(g, x, y, 6, 7, '#ff9b24b5');
    uiBox(x - 2, y - 1, 5, 3, '#b83910'); uiBox(x - 1, y - 3, 3, 6, '#ff8b27');
    uiBox(x, y - 5 + Math.round(Math.sin(t * 5)), 1, 9, '#ffc650');
    uiBox(x - 1, y - 1, 3, 2, '#fff4a2'); uiBox(x + 1, y - 5, 1, 1, '#fc6d27');
  }

  // The wound under the title picks up the last of the firelight.
  const crack = [[-142,0],[-120,0],[-111,1],[-94,-2],[-89,0],[-66,-1],[-60,2],[-44,0],[-33,-3],[-36,-1],[-20,1],[-13,0],[-8,3],[-4,2],[0,7],[4,1],[13,-1],[20,0],[35,-4],[42,-2],[60,-3],[73,0],[98,-1],[115,1],[151,0]];
  function rift(g, y, t) {
    const opacity = g.globalAlpha;
    halo(g, 320, y, 169, 24, '#c326083f'); halo(g, 320, y, 58, 14, '#ec41044a');
    function fissure(points, mul) {
      for (let i = 1; i < points.length; i++) {
        const [x1, y1] = points[i - 1], [x2, y2] = points[i], n = Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2));
        for (let j = 0; j < n; j++) {
          const x = Math.round(lerp(x1, x2, j / n)), v = Math.round(lerp(y1, y2, j / n)), a = (1 - Math.abs(x) / 165) * mul;
          g.globalAlpha = opacity * Math.min(1, a * 1.6);
          uiBox(320 + x, y + v - 1, 1, 3, '#8f2918');
          const hot = a > 0.65 && Math.cos(t * 1.3 + x / 14) > -0.46;
          uiBox(320 + x, y + v, 1, 1, hot ? '#fff2aa' : a > 0.57 ? '#ffb954' : '#f5742c');
          if (a > 0.67 && hash2(x, 2, 51) > 0.5) uiBox(320 + x, y + v + 1, 1, 1, '#fa712b');
        }
      }
      g.globalAlpha = opacity;
    }
    fissure(crack, 1);
    fissure([[-59,2],[-47,5],[-45,4],[-32,8]], 0.42);
    fissure([[14,-1],[23,-5],[31,-5],[37,-8]], 0.4);
    halo(g, 320, y + 6, 23, 14, '#ff741f5c'); uiBox(320, y + 4, 1, 6, '#ffefac');
  }

  // The returning light runs up from the coal, then out to the two inlays.
  function glint(g, x, y, strength) {
    if (strength <= 0) return;
    g.save(); g.globalAlpha *= strength; g.globalCompositeOperation = 'lighter';
    halo(g, x, y, 17, 17, '#ff8027a8');
    const h = Math.round(10 * strength), w = Math.round(6 * strength);
    uiBox(x, y - h, 1, 2 * h + 1, '#fff0ad');
    uiBox(x - w, y, 2 * w + 1, 1, '#fff0ad');
    uiBox(x - 1, y - 1, 3, 3, '#fff8db');
    g.restore();
  }

  // The wordmark and first command share one fade, after the fire has crested.
  function titleArt(g, time, show) {
    if (!show) return;
    const motion = uiMotion(), age = time - MENU;
    const glow = motion ? 1 - phase(age, 0.48, 0.98) : 0;
    g.save(); g.globalAlpha *= show;
    if (motion) g.translate(0, -Math.round(6 * (1 - show)));
    halo(g, 320, 67, 238, 89, '#952e121c');
    rift(g, 80, (motion ? time : SETTLED) * 0.56);

    if (glow > 0) {
      ink.clearRect(0, 0, 320, 60); ink.drawImage(letters, 0, 0);
      ink.save(); ink.globalCompositeOperation = 'source-atop';
      ink.globalAlpha = glow * 0.65;
      halo(ink, 160, 48, 210, 32, '#fffbc6', '#fffbc600');
      // Carry the last light from the centre to the inlays as the menu settles.
      const sweep = Math.max(0, (age - 0.22) / 0.48);
      ink.globalAlpha = phase(age, 0.14, 0.32) * (1 - phase(sweep, 1, 1.28));
      for (const tip of INLAYS) {
        const x = lerp(160, tip, sweep), dir = Math.sign(tip - 160);
        const shine = ink.createLinearGradient(x - 20 * dir, 7, x + 20 * dir, 21);
        shine.addColorStop(0, '#ffd05c00'); shine.addColorStop(0.4, '#ffdd82');
        shine.addColorStop(0.53, '#fffef4'); shine.addColorStop(0.61, '#fff7cb');
        shine.addColorStop(1, '#fff0ae00');
        ink.fillStyle = shine; ink.fillRect(0, 0, 320, 60);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= ink.globalAlpha;
        halo(g, 160 + x - dir * 12, 70, 27, 20, '#ff90226e');
        g.restore();
      }
      ink.restore();
      g.save(); g.globalAlpha *= glow; g.globalCompositeOperation = 'lighter';
      halo(g, 320, 78, 174, 34, '#ff6b154e'); halo(g, 320, 82, 93, 8, '#ffa43688');
      g.restore();
    }
    g.drawImage(relief.canvas, 160, 22);
    g.drawImage(glow > 0 ? ink.canvas : letters, 160, 22);
    if (glow > 0) {
      glint(g, 320, 84, 1 - phase(age, 0.32, 0.57));
      const tips = phase(age, 0.54, 0.70) * (1 - phase(age, 0.70, 0.98));
      for (const x of INLAYS) glint(g, 160 + x, 36, tips);
    }
    g.restore();
  }

  const gust = t => phase(t, 3.24, 4.35);
  function emberAt(t) {
    // One small lift at the treeline. Below it the coal falls in a single
    // arc, gaining speed all the way to the logs on the piano cue.
    const u = unit((t - 0.16) / (HIT - 0.16));
    const flutter = Math.sin(Math.PI * u) * (1 - phase(t, 2.9, 4.2));
    const lift = phase(t, 3.28, 3.92) - unit((t - 3.92) / (HIT - 3.92)) ** 2;
    const x = 320 + 21 * phase(t, 0.16, 1.34) - 53 * phase(t, 1.12, 3.28)
      + 13 * gust(t) + 19 * phase(t, 4.13, HIT)
      + flutter * (3.6 * Math.sin(t * 4.3) + 1.4 * Math.sin(t * 7.4));
    const y = 52 + 171 * u + 60 * u * (1 - u) + 2 * flutter * Math.sin(t * 5.2) - 24 * lift;
    return [x, y];
  }

  // Only the clearing lies under the moving pool of light.
  function emberLight(g, t) {
    const [x, y] = emberAt(t);
    const near = phase(y, 125, 211);
    const flicker = 1 + 0.035 * Math.sin(6 * t) + 0.018 * Math.sin(13 * t);
    const q = layer;
    q.drawImage(dusk.canvas, 0, 0);
    q.save();
    // Bring out the treetops without brightening the ground before impact.
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.85 * (1 - near);
    q.drawImage(dusk.canvas, 0, 0); q.globalAlpha = 1;
    // Cool silhouettes at the edge of the light, amber nearest the coal.
    q.globalCompositeOperation = 'multiply';
    const tint = q.createRadialGradient(x, y, 9, x, y, 91);
    tint.addColorStop(0, '#ffbb76'); tint.addColorStop(0.48, '#ffddbb'); tint.addColorStop(1, '#a9bdff');
    q.fillStyle = tint; q.fillRect(0, 0, AW, AH);
    q.globalCompositeOperation = 'destination-in';
    q.translate(x, y); q.scale((156 - 70 * near) * flicker, (103 - 15 * near) * flicker);
    const pool = q.createRadialGradient(0, 0, 0, 0, 0, 1);
    pool.addColorStop(0, '#fff'); pool.addColorStop(0.26, '#ffffffac');
    pool.addColorStop(0.66, '#ffffff30'); pool.addColorStop(1, '#ffffff00');
    q.fillStyle = pool; q.fillRect(-7, -5, 14, 10);
    q.restore();
    g.save();
    g.globalAlpha = phase(t, 0, 0.8) * (1 - phase(t, HIT, HIT + 0.65));
    g.drawImage(q.canvas, 0, 0);
    halo(g, x, y, 57, 49, '#ff681529', '#ff681500');
    g.restore();
  }

  function falling(g, t) {
    const [x, y] = emberAt(t);
    // One small flash on the first piano attack. Keep the trail off the
    // stationary spark until the wind starts moving it.
    if (t < 0.54) {
      const flash = phase(t, 0, 0.07) * (1 - phase(t, 0.08, 0.54));
      g.save(); g.globalAlpha = flash;
      halo(g, x, y, 44, 33, '#ff731657', '#ff550000');
      g.restore();
      glint(g, x, y, flash);
    }
    g.save(); g.globalCompositeOperation = 'lighter';
    // Draw the wake from its cool tip to the white core, sampling in song
    // time so it follows the same curve even if a frame is missed.
    const fade = 1 - phase(t, HIT, HIT + 0.32);
    for (let k = 28; k > 0; k--) {
      const u = k / 28, sample = t - 0.36 * u;
      if (sample < 0.16) continue;
      if (sample >= HIT) break;
      const [xx, yy] = emberAt(sample);
      const curl = Math.sin(6 * t - 5 * u) * u * u * (4 - 3 * gust(t));
      g.globalAlpha = fade * (1 - u) ** 1.6;
      if (k % 4 === 0) halo(g, xx + curl, yy, 9, 8, '#ff5c134d');
      uiBox(xx + curl, yy, 1, u < 0.28 ? 2 : 1, u < 0.28 ? '#ffa135' : '#ec4712');
    }
    for (let i = 0; i < 58; i++) {
      const b = 0.42 + i * 0.11, u = (t - b) / (0.42 + hash2(i, 1, 94) * 0.47);
      if (u < 0 || u > 1) continue;
      const [xx, yy] = emberAt(b);
      // Loose sparks drift with the gust after they break off.
      const wind = gust(t) - gust(b);
      const px = Math.round(xx + Math.sin(74 * i) * (17 - 10 * gust(b)) * u + 12 * wind);
      const py = Math.round(yy + 12 * u - 16 * u * u - 8 * wind);
      g.globalAlpha = fade * (1 - phase(u, 0.22, 1)) * (1 - 0.5 * gust(b));
      if (i % 3 === 0) halo(g, px, py, 4, 5, '#ff751f79');
      uiPx(px, py, u < 0.28 ? '#ffcd62' : '#fa5b1e');
    }
    g.restore();
    if (t < HIT) {
      g.save(); g.globalAlpha = phase(t, 0, 0.055);
      halo(g, x, y, 24, 21, '#ff4e112f');
      spark(g, x, y, t);
      g.restore();
    }
  }

  function buildBorder() {
    const q = border;
    for (const side of [-1, 1]) {
      q.save();
      if (side === 1) { q.translate(AW, 0); q.scale(-1, 1); }
      const k = side === 1 ? 32 : 0;
      for (let j = 0; j < 11; j++) {
        const x0 = hash2(j, k, 58) * 83 - 10, y0 = hash2(j, k, 82) * 32 - 23, r = 18 + hash2(j, k, 88) * 35;
        for (let i = 0; i < 100; i++) {
          const a = hash2(i, j, k) * TAU, h = Math.sqrt(hash2(i, j, 14)) * r;
          const x = Math.round(x0 + h * Math.cos(a)), y = Math.round(y0 + h * Math.sin(a) * 0.82);
          q.fillStyle = h > r * 0.82 && i % 3 === 0 ? '#121429' : i % 2 ? '#08091a' : '#060713';
          q.fillRect(x, y, 5, 2); q.fillRect(x + 1, y + 2, 4, 2); q.fillRect(x + 2, y + 4, 2, 1);
        }
      }
      for (let i = 0; i < 460; i++) {
        const x = Math.round(hash2(i, 8, k) * 194), y = 272 - Math.round(35 * (1 - x / 194) ** 2) + Math.round(hash2(i, 2, k) * 20);
        const h = Math.floor(6 + hash2(i, 4, k) * 29), bend = (hash2(i, 7, k) - 0.28) * 25;
        q.fillStyle = ['#05050e', '#0b0c17', '#090913', '#0c0e1c'][i % 4];
        for (let j = 0; j < h; j++) {
          const u = j / h;
          q.fillRect(Math.round(x + u * u * bend), y - j, Math.ceil((1 - u) * 4), 1);
        }
      }
      q.restore();
    }
    const shade = q.createLinearGradient(0, 0, 0, AH);
    for (const [l, b] of [[0,0.86],[0.23,0.6],[0.45,0.05],[0.66,0],[0.8,0.88],[0.94,1]]) shade.addColorStop(l, 'rgba(4,3,10,' + b + ')');
    q.fillStyle = shade; q.fillRect(0, 0, AW, AH);
    const rim = q.createRadialGradient(320, 185, 108, 320, 185, 340);
    rim.addColorStop(0, '#02011100'); rim.addColorStop(1, '#02010dcf');
    q.fillStyle = rim; q.fillRect(0, 0, AW, AH);
  }

  function paintClearing(q, t) {
    const flicker = (camp.flick(t) - 0.92) * 5 + 0.1 * Math.sin(t * 5.4);
    const edge = camp.unlit ? 0 : (1 + flicker + camp.flare) * phase(t, HIT, HIT + 0.48);
    camp.rimLight.duelist = 48 * edge;
    camp.rimLight.healer = 38 * edge;
    camp.rimLight.archer = 23 * edge;
    camp.render(Lens.begin(), t);
    const z = 1.5;
    q.drawImage(Lens.c, LPAD, LPAD, VW, VH, 320 - CAMP.fire.x * z, 225 - CAMP.fire.y * z, AW * z, AH * z);
    q.drawImage(border.canvas, 0, 0);
  }

  // Low banks of mist behind the seats. The separate strands drift at
  // different rates, with just a little firelight along their inner edges.
  function nightAir(q, t, flare) {
    halo(q, 320, 153, 230, 68, '#52144229');
    halo(q, 560, 86, 66, 54, '#658bff56', '#4866e000');
    halo(q, 562, 86, 16, 17, '#fff2c53a', '#bfdcff00');
    for (const side of [-1, 1]) {
      const drift = 10 * Math.sin(t * 0.19 + side);
      const x = 320 + side * 197 + drift;
      halo(q, x, 157, 132, 32, '#7090dc20', '#9674b400');
      for (let i = 0; i < 7; i++) {
        const u = hash2(i, side, 41), v = hash2(i, side, 42);
        const px = x + (u - 0.5) * 152 + Math.sin(t * (0.19 + v * 0.16) + i) * 14;
        const py = 142 + v * 26 + Math.sin(t * 0.31 + i) * 1.4;
        halo(q, px, py, 36 + 51 * v, 2 + u * 4, '#9bbfff0f', '#93a6ef00');
      }
      if (flare > 0) {
        q.save(); q.globalAlpha = flare;
        halo(q, x - side * 55, 166, 100, 11, '#ffae5b23', '#fa8c3b00');
        q.restore();
      }
    }
  }

  function renderCamp(g, t, age, flare = 0, rise = 1) {
    const q = layer, pop = phase(age, 0, 0.25) * (1 - phase(age, 0.25, 1.35));
    // Let the flame rise higher than the light on the faces.
    camp.flare = flare;
    camp.low = 0.95 * (1 - phase(age, 0, 0.34)) - 0.55 * pop - 1.12 * flare;
    paintClearing(q, t);
    q.save(); q.globalCompositeOperation = 'lighter';
    nightAir(q, t, flare);
    halo(q, 320, 215, 70, 54, '#ff66172e'); halo(q, 320, 208, 38, 40, '#ff912e42');
    if (flare > 0) {
      q.save(); q.globalAlpha = flare;
      halo(q, 320, 179, 66, 94, '#ff671963');
      halo(q, 320, 187, 25, 54, '#ffb83868');
      halo(q, 320, 222, 159, 40, '#ff772434');
      q.restore();
    }
    halo(q, 265, 181, 21, 24, '#ffaa4059');
    if (camp.seatOf('healer')) {
      const seat = camp.SEATS.healer;
      const x = 320 + (seat.x - camp.lamp.x - CAMP.fire.x) * 1.5;
      const y = 225 + (seat.y + camp.lamp.y - CAMP.fire.y) * 1.5;
      const r = 31 + 21 * (camp.lampGlow - 0.4);
      q.save();
      q.globalAlpha = phase(age, 0.8, 1.75) * (0.90 + 0.08 * Math.cos(4 * t));
      halo(q, x, y, r, r + 4, '#ff953650'); halo(q, x, y, r * 0.3, r * 0.36, '#ffb43290');
      halo(q, x, y, 4, 6, '#ffe697c9'); halo(q, 451, 197, 21, 23, '#e6793525');
      q.restore();
    }
    if (camp.seatOf('archer')) halo(q, 400, 154, 23, 26, '#ff873123');
    q.restore();
    for (let k = 0; k < 46; k++) {
      const x = Math.round(hash2(k, 3, 16) * 630), y = Math.round(hash2(k, 9, 92) * 99 + 14);
      if (x > 148 && x < 493 && y < 88) continue;
      const m = 0.5 + 0.5 * Math.cos(k * 23 + t * (0.65 + hash2(k, 4, 6)));
      q.save(); q.globalAlpha = m * 0.7; q.fillStyle = '#ffeac7'; q.fillRect(x, y, 1, 1);
      if (m > 0.85 && k % 3 === 1) {
        q.globalAlpha = (m - 0.85) * 3;
        q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3);
        halo(q, x, y, 6, 6, '#99caff65');
      }
      q.restore();
    }
    // First uncover the clearing in deep twilight, keeping the coals bright.
    // The second note lifts the whole scene and holds it as the flame falls.
    if (rise < 1) {
      q.save(); q.globalCompositeOperation = 'destination-in';
      const progress = unit(age / REVEAL);
      const r = 78 + 387 * (1 - (1 - progress) ** 1.28);
      const mask = q.createRadialGradient(320, 222, 0, 320, 222, r);
      const light = lerp(0.37, 1, rise);
      const stop = (at, alpha) => mask.addColorStop(at, 'rgba(255,255,255,' + alpha + ')');
      stop(0, 1);
      stop(0.13, light);
      stop(0.25, light);
      stop(0.67, light * (0.29 + 0.71 * phase(progress, 0.33, 0.93)));
      stop(1, light * phase(progress, 0.67, 1));
      q.fillStyle = mask; q.fillRect(0, 0, AW, AH); q.restore();
    }
    if (changedAt != null) {
      const mix = uiMotion() ? phase(t - changedAt, 0, 0.28) : 1;
      if (mix === 1) changedAt = null;
      else {
        q.save(); q.globalAlpha = 1 - mix;
        q.drawImage(outgoing.canvas, 0, 0); q.restore();
      }
    }
    g.save(); g.globalAlpha *= phase(age, 0, 0.21); g.drawImage(q.canvas, 0, 0); g.restore();
  }

  function firelight(g, age) {
    // A few low sparks skip off the split logs before the updraft takes over.
    if (age < 0.64) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) {
        const u = (age - hash2(i, 6, 23) * 0.06) / (0.29 + hash2(i, 2, 23) * 0.28);
        if (u <= 0 || u >= 1) continue;
        const x = 320 + (i % 2 ? -1 : 1) * (13 + hash2(i, 4, 23) * 27) * u;
        const y = 223 - (5 + hash2(i, 5, 23) * 10) * 4 * u * (1 - u) + 5 * u;
        g.globalAlpha = 1 - phase(u, 0.38, 1);
        halo(g, x, y, 6, 5, '#ff72198a');
        uiBox(x, y, 2, 1, u < 0.45 ? '#fff0a7' : '#ff8725');
      }
      g.restore();
    }
    if (age < 1.62) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = phase(age, 0, 0.13) * (1 - phase(age, 0.14, 1.62));
      halo(g, 320, 217, 114, 63, '#f462144c'); halo(g, 320, 219, 58, 45, '#ff922480');
      halo(g, 320, 222, 80, 5, '#ff9e2e41'); g.restore();
      g.save(); g.globalAlpha = 1 - phase(age, 0, 0.39); spark(g, 320, 223 - age * 30, age); g.restore();
    }
    for (let i = age < 2.8 ? 0 : 33; i < 52; i++) {
      const burst = i < 33;
      if (!burst && age < 0.6) continue;
      const d = burst ? age - hash2(i, 2, 8) * 0.27 : (age - 0.6 + hash2(i, 3, 47) * 4) % 4;
      const u = d / (burst ? 0.72 + hash2(i, 3, 11) * 1.72 : 1.86 + hash2(i, 4, 12) * 1.8);
      if (u < 0 || u > 1) continue;
      const s = burst ? (hash2(i, 1, 42) - 0.5) * 122 : (hash2(i, 2, 4) - 0.42) * 52;
      const v = burst ? 47 + hash2(i, 7, 27) * 75 : 42 + hash2(i, 7, 45) * 57;
      const x = Math.round(320 + s * u * (1.6 - 0.6 * u) + Math.sin(i + d * 4) * 6 * u);
      const y = Math.round(222 - v * u * (burst ? 1.82 - 0.86 * u : 1));
      g.save(); g.globalAlpha = (1 - phase(u, 0.36, 1)) * (burst ? 1 : phase(age, 0.6, 1.48));
      if (i % 3 === 0) halo(g, x, y, 6, 6, '#ff692575');
      uiBox(x, y, 1, i % 4 === 0 ? 2 : 1, u < 0.24 ? '#fff4a4' : u < 0.55 ? '#ffbd56' : '#ff6618');
      g.restore();
    }
  }

  function draw(g, t, menu) {
    const age = t - HIT;
    uiBox(0, 0, AW, AH, '#000');
    if (age > 0) {
      g.save(); g.globalAlpha = phase(age, 0, REVEAL); uiBox(0, 0, AW, AH, '#030208'); g.restore();
    }
    if (!uiMotion()) {
      if (age >= 0) {
        g.save(); g.globalAlpha = phase(age, 0, REVEAL);
        renderCamp(g, SETTLED, SETTLED - HIT);
        g.restore();
      }
      if (menu && age < 0) spark(g, 320, 223, 0);
      return;
    }
    // Let the flame crest on its own before the menu starts to appear.
    const since = t - FLARE;
    const rise = phase(t, FLARE, PEAK);
    const flare = rise * (1 - phase(t, PEAK, PEAK + 0.94));
    if (menu && age < 0.65) emberLight(g, t);
    if (age >= 0) {
      renderCamp(g, t, age, flare, rise);
      firelight(g, age);
      if (since >= 0 && t < SETTLED) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 38; i++) {
          const u = (since - hash2(i, 2, 78) * 0.27) / (0.67 + hash2(i, 3, 78) * 0.47);
          if (u <= 0 || u >= 1) continue;
          const travel = u * (1.92 - 0.92 * u);
          const x = Math.round(320 + (hash2(i, 1, 78) - 0.5) * (16 + 112 * travel) + Math.sin(7 * u + i) * 5);
          const y = Math.round(208 - (63 + hash2(i, 4, 78) * 66) * travel);
          g.globalAlpha = 1 - phase(u, 0.42, 1);
          halo(g, x, y, 5, 7, '#ff761b8a');
          if (u < 0.46) uiBox(x, y + 1, 1, Math.ceil(4 - u * 8), '#ff6a24ac');
          uiBox(x, y, i % 7 === 0 && u < 0.55 ? 2 : 1, u < 0.5 ? 2 : 1, u < 0.38 ? '#fff5ba' : '#ffb343');
        }
        g.restore();
      }
    }
    if (menu && age < 0.32) falling(g, t);
    // One warm pulse spreads past the corners at the crest. Screen blending
    // keeps the brightest pixels in the lettering and the flame distinct.
    if (t > FLARE && t < FADE_END) {
      const reach = phase(t, FLARE, MENU);
      g.save(); g.globalCompositeOperation = 'screen';
      g.globalAlpha = rise * (1 - phase(t, MENU, FADE_END));
      halo(g, 320, 215, 90 + 560 * reach, 70 + 405 * reach, '#ffce8039', '#ff925300');
      g.restore();
    }
  }

  function waiting(g, t, prompt) {
    uiBox(0, 0, AW, AH, '#000');
    if (prompt) {
      uiText('Press a key or click to begin', 320, 295, { align: 'center', color: HY.cream, track: 1 });
    }
  }

  function menu(g, t, rows, sel, save, opacity = 1) {
    const show = phase(t, MENU, FADE_END), motion = uiMotion();
    titleArt(g, t, show);
    if (!opacity) return;
    const font = { font: 'M', track: 2 }, widths = rows.map(r => uiTextW(r.label, font)), gap = 39;
    let x = Math.round((AW - widths.reduce((a, b) => a + b) - gap * (rows.length - 1)) / 2);
    const y = 305;
    rows.forEach((row, i) => {
      const w = widths[i], f = phase(t - i * STAGGER, MENU, FADE_END);
      const cy = motion ? y + Math.round(5 * (1 - f)) : y;
      TK.rect(x - 17, y - 16, w + 34, 25, i);
      g.save(); g.globalAlpha = f * opacity;
      if (i === sel) {
        halo(g, x + w / 2, cy - 4, w, 21, '#b048123d');
        const line = g.createLinearGradient(x - 9, 0, x + w + 9, 0);
        line.addColorStop(0, '#d9571200'); line.addColorStop(0.5, '#ffba53'); line.addColorStop(1, '#d9571200');
        g.fillStyle = line; g.fillRect(x - 9, cy + 5, w + 18, 1);
        const target = x - 12;
        if (cursor?.to !== target) cursor = { from: cursor?.x ?? target, to: target, at: t };
        cursor.x = motion ? lerp(cursor.from, target, phase(t - cursor.at, 0, 0.16)) : target;
        cursor.y = cy - 5;
        cursor.alpha = f;
      }
      uiText(row.label, x, cy, { ...font, color: sel === i ? '#ffe4aa' : '#cfc6c4' });
      g.restore(); x += w + gap;
    });
    // Draw over the row while crossing between commands, and rise with its label.
    g.save(); g.globalAlpha = cursor.alpha * opacity;
    const flicker = motion ? t : 0;
    spark(g, cursor.x, cursor.y + Math.sin(flicker * 2) * 0.8, flicker);
    g.globalAlpha = phase(t, SETTLED - 0.44, SETTLED) * opacity;
    if (save && rows[sel].id === 'continue') {
      uiText(save.name + ', level ' + save.hero + '  ·  ' + save.where, AW / 2, 331, { align: 'center', color: HY.dim });
    }
    TK.version();
    g.restore();
  }

  return { open, take, preview, waiting, draw, menu, spark, halo, HIT, FLARE, MENU, SETTLED };
})();
