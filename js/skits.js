'use strict';
// Portrait skits for conversations without an actor stage. A line changes
// who's speaking, never the seating order. Ages use the display clock so
// revealing a sentence doesn't jump the actors to the end of their motions.
const Skit = (() => {
  const locals = ['THE PEDDLER','THE COOK','THE BOY','THE GOATHERD',
    'THE WOODCUTTER','THE TOLL SISTERS','THE OLD WOMAN','THE LAMP SELLER',
    'THE OLD MINER','THE TRADER','A KID','THE GLASSMAKER',
    'A SHEPHERD','THE ROD BEARER','THE BAKER','THE TEACHER'];
  const port = ['THE CLERK','THE SWEEPER','THE FISHERMAN','A WOMAN ON A BARGE',
    'A SAILOR','A YOUNG MAN',"THE BRIDE'S MOTHER",'A JUDGE',
    'A GIRL WITH A LAMP','THE KEEPER','A MAN NEXT DOOR','A CRAB'];
  // Rows of four on the two guest sheets. Selka changes names mid-scene.
  const guests = {
    'THE PAINTER': 'inkmaster', 'SIX-SHOT': 'sixshot', 'THE DRUMMER': 'drummer',
    SELKA: 'reaper', 'THE OUTRIDER': 'outrider',
    'THE MAGISTRATE': 'magistrate', 'THE JUGGLER': 'juggler', 'THE CLIMBER': 'climber',
    'LORD HARU': 'haru', 'THE DEALER': 'dealer', 'THE COLLECTOR': 'collector',
    'THE SHROUDED MAN': 'shroud', 'THE SAINT': 'saint', 'THE TAILOR': 'tailor',
    FOUL: 'foul', FAIR: 'fair', 'THE MODEL MAKER': 'modeller', 'THE LODGER': 'lodger',
    ODILE: 'odile', OTTO: 'otto',
  };
  const guestsByCell = [...Object.values(guests), 'champion'];
  const art = {};
  for (const key of Object.keys(SKIT_SHEETS)) {
    const im = new Image();
    im.src = SKIT_SHEETS[key];
    art[key] = im;
  }
  // (2026-12-30) Each sheet is opened aside, one after the other, once the title has been up a moment. Opened by the first face that's cut from it, it
  // stood in the way for a tenth of a second in the middle of a talk. Until it's there (or if it can't be) the plain picture does, as before
  const open = {};
  async function warm() {
    if (typeof createImageBitmap === 'undefined' || warm.on) return;
    warm.on = true;
    for (const key of Object.keys(SKIT_SHEETS)) try { open[key] = await createImageBitmap(await (await fetch(SKIT_SHEETS[key])).blob()); await new Promise(r => setTimeout(r, 400)); } catch (e) { /* the plain picture */ }
  }
  const swatches = {
    hero: ['#702f3d','#e48970'], mage: ['#693547','#ffa676'], healer: ['#35527b','#a9ccff'],
    duelist: ['#483866','#c9a4fe'], archer: ['#385849','#b2d883'], rival: ['#953f25','#ffcb64'],
    sister: ['#534691','#eec0fe'], stranger: ['#644435','#f4cfab'],
  };
  // Cast the resolved lines, never the choices. A response must not
  // announce a later visitor or put a benched friend in the picture.
  function keyOf(line) {
    if (line.who && TalkBust.has(line.who)) return line.who;
    if (line.name === 'HIS SISTER' || line.who === 'sister') return 'sister';
    if (line.name === 'SABLE') return 'sable';
    if (line.who === 'keeper') return 'THE KEEPER';
    if (line.who === 'champion') return 'champion';
    if (line.name === 'THE GIRL') return 'reaper';
    if (guests[line.name]) return guests[line.name];
    return locals.includes(line.name) || port.includes(line.name) ? line.name : null;
  }
  function make(lines, road = false, previous = null) {
    const cast = [], add = k => { if (k && !cast.includes(k)) cast.push(k); };
    for (const line of lines) {
      const key = keyOf(line);
      if (!road && line.who && !key) return null;
      add(key);
    }
    for (const line of lines) for (const k in line.friends) {
      if (k === 'hero' || Run.s?.party?.some(p => p.kind === k) ||
          (k === 'sister' && previous?.seats.some(a => a.key === k))) add(k);
    }
    // Preserve the listeners after a choice. A new encounter gets a fresh cast.
    if (previous) {
      for (const seat of previous.seats) if (cast.length < 6) add(seat.key);
      const index = k => previous.seats.findIndex(s => s.key === k);
      cast.sort((a, b) => (index(a) < 0 ? 10 : index(a)) - (index(b) < 0 ? 10 : index(b)));
    }
    if (!cast.length || !road && cast.length < 2) return null;
    const count = cast.length;
    // Pairs face one another. A third friend sits just downstage, with
    // matching pairs in the back and front rows for the larger groups.
    const places = {
      1: [[0,159,158]], 2: [[-94,160,154],[94,160,154]],
      3: [[-126,125,128],[126,125,128],[0,181,128]],
      4: [[-178,128,124],[178,128,124],[-62,177,124],[62,177,124]],
      5: [[-213,123,113],[213,123,113],[0,121,113],[-107,186,113],[107,186,113]],
      6: [[-244,130,101],[244,130,101],[-48,130,101],[48,130,101],[-146,190,101],[146,190,101]],
    };
    // Reserve the place of a caller we haven't located yet. Revealing
    // them must not reshuffle everyone who's already on screen.
    const arrivals = new Set(lines.filter(l => l.enterOnCall).map(keyOf));
    const seats = cast.map((key, i) => {
      const [x,y,w] = places[count]?.[i] || [(i - (count - 1) / 2) * 78, 140 + (i % 2) * 50, 80];
      return { key, waiting: arrivals.has(key), x: AW / 2 + x, y, w, side: x > 0 ? -1 : 1, mood: 'neutral', focus: 0 };
    });
    // Aim inner portraits at their main conversation partner for the
    // whole exchange. A directed reaction counts more than turn order.
    // Keep the outer corners free for marks even when the face turns.
    if (count > 2) {
      const byKey = new Map(seats.map(a => [a.key, a]));
      const gaze = new Map(seats.map(a => [a, 0]));
      function pair(a, b, weight) {
        if (!a || !b || a === b) return;
        const score = Math.sign(b.x - a.x) * weight;
        gaze.set(a, gaze.get(a) + score);
        gaze.set(b, gaze.get(b) - score);
      }
      let last;
      for (const line of lines) {
        const speaker = byKey.get(keyOf(line));
        pair(last, speaker, 1);
        for (const k in line.friends) pair(speaker, byKey.get(k), 2);
        if (speaker) last = speaker;
      }
      for (const a of seats) a.facing = Math.sign(gaze.get(a)) || a.side;
    }
    return { seats, road, at: App.wall, last: App.wall, line: null };
  }

  // The Keeper has a few extra faces for the end of Two Cups.
  function expression(l) {
    if (l.mood) return l.mood;
    const s = l.text || '';
    if (l.name === 'THE KEEPER') {
      if (/BOOTS|YELLOW/.test(s)) return 'surprised';
      if (/somebody else|comes back/i.test(s)) return 'sad';
      if (/Goodness/.test(s)) return 'laugh';
    }
    return 'neutral';
  }

  function face(seat, mood) {
    const k = seat.unmasked ? 'duelistBare' : seat.key;
    const sister = k === 'sister', local = locals.indexOf(k);
    const guest = k === 'reaper' && mood === 'quiet' ? 23 : guestsByCell.indexOf(k);
    // Some fights supply their own low-resolution battle portrait.
    if (guest < 0 && TalkBust.has(k)) return TalkBust.get(k, mood);
    const sheet = guest >= 12 ? art.champions : guest >= 0 ? art.challengers :
      sister ? art.sister : local >= 0 ? art.locals : art.harbor;
    if (!sheet?.naturalWidth) return null;
    let cell = guest >= 0 ? guest % 12 : sister ? ['neutral','happy','teasing','laugh','determined','surprised','worried','quiet'].indexOf(mood)
      : local >= 0 ? local : port.indexOf(k);
    if (k === 'champion') cell = mood === 'laugh' ? 9 : mood === 'surprised' ? 10 : 8;
    if (k === 'THE KEEPER') cell = ({ surprised: 12, sad: 13, laugh: 14, annoyed: 15 })[mood] ?? 9;
    cell = Math.max(0, cell);
    const cache = 'portrait.skit.' + k + '.' + cell;
    return uiArt(cache, 156, 156, (box, g) => {
      const w = sheet.naturalWidth / 4, h = sheet.naturalHeight / (guest >= 0 ? 3 : sister ? 2 : 4);
      const dx = (cell % 4) * w, dy = Math.floor(cell / 4) * h;
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(open[Object.keys(art).find(q => art[q] === sheet)] || sheet, dx + 4, dy + 2, w - 8, h - 7, 0, 0, 156, 156);
    });
  }
  const eased = x => smooth(clamp(x, 0, 1));
  // (plan 104) How long a face stays after its own line: a laugh dies down,
  // bad news doesn't leave when the next person opens their mouth.
  const LINGER = { sad: 4.5, hurt: 4, worried: 3.4, quiet: 3.4, tired: 3.4, embarrassed: 2.2, flustered: 2.2,
    laugh: 1.5, laughing: 1.5, giggle: 1.5, happy: 1.7, smile: 1.9, surprised: 1.1, shout: 0.9, determined: 1.6 };
  // How long the longer moves take (the short ones: 0.78 s), and how lively a voice is.
  const SPAN = { jolt: 0.95, slip: 1.15, shiver: 1.1, sag: 1.9, sway: 1.7, rest: 2.0, peer: 1.2 };
  const VOICE = { shout: 2.3, laugh: 1.9, laughing: 1.9, giggle: 1.6, happy: 1.5, surprised: 1.6, sad: 0.4, quiet: 0.35, hurt: 0.5, worried: 0.8, deadpan: 0.5, tired: 0.4 };
  function change(a, mood, t) {
    if (a.mood === mood) return;
    a.before = a.mood;
    a.mood = mood;
    a.change = t;
  }
  function update(s, owner, line, typed, text, t) {
    const motion = uiMotion();
    const dt = clamp(t - s.last, 0, 0.1);
    s.last = t;
    s.ease = 1 - Math.exp(-7.7 * dt);
    if (s.line !== line) {
      s.line = line;
      // Simon can lend the mask without changing speakers or seats. Each
      // outcome starts a new skit, so the handoff and return can stand alone.
      if (line.maskOff != null) {
        const simon = s.seats.find(a => a.key === 'duelist');
        if (simon) simon.unmasked = line.maskOff && TalkBust.has('duelistBare');
      }
      const key = keyOf(line), mood = expression(line);
      s.speaker = s.seats.find(a => a.key === key);
      if (s.speaker?.waiting) {
        s.speaker.waiting = false;
        s.speaker.arrival = t;
      }
      const pos = line.cueWord ? text.indexOf(line.cueWord) : -1;
      const cast = Object.keys(line.friends || {}).filter(k => k !== key && s.seats.some(a => a.key === k));
      const beat = s.beat = { line, cast, start: pos < 0 ? text.length : pos + line.cueWord.length };
      beat.span = 0.48 + 0.16 * Math.max(0, cast.length - 1);
      if (s.road) owner.listener = beat;
      s.lineAt = t;
      s.told = typeof Told !== 'undefined' ? Told.of(owner.id, text) : null;
      for (const a of s.seats) {
        if (a === s.speaker) {
          const same = a.mood === mood;
          change(a, mood, t);
          a.release = null;
          // Let a listener finish a laugh when they take the next line.
          if (line.react || (!same && (!a.beat || t - a.beat.at > 0.7))) {
            const verb = ['surprised','shout'].includes(mood) ? 'pop' :
              ['laugh','laughing','giggle'].includes(mood) ? 'laugh' :
              ['hurt','embarrassed','flustered'].includes(mood) ? 'duck' : null;
            if (line.react || verb) a.beat = { at: t + 0.07, verb: line.react || verb };
          }
        } else if (a.release == null) a.release = t + (a.mood === 'neutral' ? 0.26 : LINGER[a.mood] || 0.9);
      }
    }
    const beat = s.beat;
    if (beat.cast.length && beat.at == null && typed >= beat.start) {
      beat.at = t;
      beat.cast.forEach((key, i) => {
        const a = s.seats.find(seat => seat.key === key);
        const verb = line.friends[key];
        // A listener in the middle can be answering someone on either side.
        const side = Math.sign((s.speaker?.x ?? a.x) - a.x) || a.side;
        const at = t + (motion ? 0.06 + 0.16 * i : 0);
        a.beat = { at, verb, side, listen: true };
      });
    }
    // (plan 104) A told line happens to the people it's about, on its own words (js/alive/told.js).
    if (s.told) for (const q of s.told) {
      if (q.at != null || typed < q.start) continue;
      if (t - s.toldAt < 0.45 && q.start !== s.toldWord) break;          // (a line shown all at once: one after the other)
      q.at = s.toldAt = t; s.toldWord = q.start; let i = 0;
      for (const a of s.seats) {
        if (a.waiting || !q.who.some(k => k === 'all' || k === a.key || (k === 'party' && swatches[a.key]) || (k === 'guest' && !swatches[a.key]))) continue;
        a.beat = { at: t + (motion ? 0.09 * i++ : 0), verb: q.verb, side: q.side ? q.side * (a.facing ?? a.side) : a.facing ?? a.side, told: true };
        a.eye = t;
        if (q.mood) { change(a, q.mood, t); a.release = t + (LINGER[q.mood] || 1.6); }
      }
      if (q.verb === 'jolt' && i > 1) s.jolt = t;
    }
    for (const a of s.seats) {
      const b = a.beat;
      if (b?.listen && !b.heard && t >= b.at) {
        b.heard = true;
        if (a !== s.speaker) {
          const verb = ({ alert: 'look', notice: 'look', sweat: 'duck', splash: 'recoil' })[b.verb] || b.verb;
          const mood = a.key === 'sister'
            ? ({ laugh: 'laugh', soft: 'happy', tilt: 'teasing', look: 'surprised', bow: 'quiet', recoil: 'surprised' }[verb] || 'neutral')
            : a.key === 'THE KEEPER'
              ? ({ laugh: 'laugh', bow: 'sad', look: 'surprised', recoil: 'surprised' }[verb] || 'neutral')
              : a.key === 'rival' && (verb === 'look' || verb === 'recoil') ? 'surprised' : listenerMood(a.key, verb);
          // Don't wipe a worried face just because its owner nods.
          if (mood !== 'neutral' || a.release == null) change(a, mood, t);
          a.release = t + (b.verb === 'bow' ? 2.6 : b.verb === 'recoil' || b.verb === 'look' ? 1.3 : 1.7);
        }
      }
      if (a.release != null && t >= a.release && a !== s.speaker) {
        change(a, 'neutral', t);
        a.release = null;
      }
      const focus = !s.speaker ? (t - a.eye < 1.8 ? 0.85 : s.told ? 0.32 : 0.45) : s.speaker === a ? 1 : 0;
      a.focus += (focus - a.focus) * (motion ? 1 - Math.exp(-dt * 15) : 1);
    }
  }

  // Let a reply overlap the recovery. Before a page cut or a choice,
  // leave enough time for the final listener to finish the movement.
  function holding(s, line, leaving, now) {
    if (!s || s.line !== line || !uiMotion()) return false;
    return s.seats.some(a => {
      if (!a.beat || a.beat.told) return false;          // (plan 104: what is told never keeps the player waiting)
      const { at, verb, listen } = a.beat;
      const arc = ['pop','look'].includes(verb) ? 0.5 : 0.75;
      return now - at < (leaving ? arc : listen ? 0.4 : 0.32);
    });
  }

  // A short anticipation, a single arc and a small settling dip.
  function pose(a, t, motion) {
    const age = a.beat ? t - a.beat.at : -1;
    const span = a.beat && SPAN[a.beat.verb] || 0.78;
    const active = motion && age >= 0 && age < span;
    const verb = active ? a.beat.verb : '';
    const u = clamp(age / span, 0, 1);
    const pulse = Math.sin(Math.PI * eased(u));
    const flight = clamp((age - 0.055) / 0.31, 0, 1);
    let x = 0, y = 0, angle = 0;
    switch (verb) {
      case 'splash': {
        // Rise off the rail, drop into the water, then bob back up.
        const jump = clamp(age / 0.32, 0, 1);
        y = -12 * 4 * jump * (1 - jump) + 10 * (eased((age - 0.2) / 0.14) - eased((age - 0.34) / 0.38));
        angle = 0.085 * pulse;
        break;
      }
      case 'jump': case 'recoil': case 'pop': case 'look': case 'notice': case 'alert': {
        const h = verb === 'look' ? 6 : verb === 'pop' ? 11 : 14;
        const land = Math.sin(Math.PI * clamp((age - 0.365) / 0.13, 0, 1));
        y = -h * 4 * flight * (1 - flight) + 2 * land + 2 * Math.sin(Math.PI * clamp(age / 0.055, 0, 1));
        if (verb === 'recoil') { x = -6 * pulse; angle = -0.046 * pulse; }
        break;
      }
      case 'laugh':
        y = -6 * Math.abs(Math.sin(2 * Math.PI * u)) * Math.sin(Math.PI * u);
        angle = -0.05 * pulse;
        break;
      case 'bow': case 'duck': case 'sweat': y = 7 * pulse; angle = 0.045 * pulse; break;
      case 'lean': x = 7 * pulse; angle = 0.05 * pulse; break;
      case 'tilt': angle = -0.085 * pulse; break;
      case 'shake': x = Math.sin(4 * Math.PI * u) * pulse * 4; break;
      case 'breath': y = -2 * Math.sin(2 * Math.PI * u) * pulse; break;
      case 'soft': y = 1.6 * pulse; angle = 0.032 * pulse; break;
      // (plan 104) for what is told: a knock, feet gone from under them, cold, tired, wind, a rest
      case 'jolt': { const k = Math.exp(-5.5 * age); y = 13 * k * Math.sin(24 * age); x = 5 * k * Math.sin(33 * age); angle = 0.075 * k * Math.sin(18 * age); break; }
      case 'slip': { const k = eased(age / 0.16) * (1 - eased((age - 0.55) / 0.5)); y = 12 * k + 3 * Math.exp(-7 * Math.max(0, age - 0.16)) * Math.sin(26 * Math.max(0, age - 0.16)); x = 9 * k; angle = 0.17 * k; break; }
      case 'shiver': { const k = eased(age / 0.12) * (1 - eased((age - 0.7) / 0.35)); x = 1.8 * k * Math.sin(58 * age); y = 3 * k; break; }
      case 'sag': { const k = eased(age / 0.45) * (1 - eased((age - 1.2) / 0.65)); y = 8 * k; angle = 0.035 * k; break; }
      case 'sway': { const k = eased(age / 0.3) * (1 - eased((age - 1.1) / 0.55)); angle = 0.05 * k * Math.sin(5 * age); x = 6 * k * Math.sin(5 * age - 0.4); break; }
      case 'rest': { const k = eased(age / 0.4) * (1 - eased((age - 1.4) / 0.6)); y = 3 * k - 3.4 * k * Math.sin(3.1 * age); angle = 0.02 * k; break; }
      case 'peer': { const k = eased(age / 0.25) * (1 - eased((age - 0.75) / 0.42)); x = 9 * k; y = 2 * k; angle = 0.06 * k; break; }
      case 'nod': y = 4 * Math.sin(Math.PI * eased(age / 0.48)); angle = y * 0.007; break;
    }
    const rays = ['pop','recoil'].includes(verb) && age < 0.43;
    const mark = ['alert','laugh','sweat','notice','spark','jump'].includes(verb) && age < 0.68;
    const side = a.beat?.side ?? a.facing ?? a.side;
    return { x: x * side, y, angle: angle * side, mark: mark ? verb : null, age, splash: verb === 'splash', ray: rays ? Math.sin(Math.PI * age / 0.43) : 0 };
  }
  // (plan 104) Between their moves they breathe, lean a little toward whoever talks, and
  // move with their own voice. Only the bust does: the frame hangs still.
  function living(a, s, i, t, motion) {
    if (!motion) return { x: 0, y: 0, angle: 0, grow: 1 };
    const heavy = VOICE[a.mood] < 0.6, P = (heavy ? 4.6 : 3.7) + 0.37 * (i % 3), ph = t * Math.PI * 2 / P + i * 1.9;
    const breath = Math.sin(ph), u = t - (s.lineAt ?? s.at), on = a === s.speaker;
    let x = 0.7 * Math.sin(t * 0.61 + i * 2.3), y = 0, angle = 0.007 * Math.sin(t * 0.47 + i * 1.7);
    // toward whoever talks, each a little later than the next one
    const to = s.speaker && !on && !s.speaker.waiting ? Math.sign(s.speaker.x - a.x) : 0, far = to ? clamp(1.3 - Math.abs(s.speaker.x - a.x) / 420, 0.5, 1) : 0;
    a.toward = (a.toward || 0) + (to * far * eased((u - 0.12 - 0.09 * (i % 4)) / 0.5) - (a.toward || 0)) * s.ease;
    x += 3.2 * a.toward; angle += 0.02 * a.toward;
    // their own voice, while the words are coming
    if (on && s.typing) { const e = Math.abs(Math.sin(u * 7.6)) * eased(u / 0.2) * (VOICE[a.mood] ?? 1); y -= 1.3 * e; angle += 0.006 * e * Math.sin(u * 3.8); }
    return { x, y, angle, grow: 1.022 + 0.0075 * breath };
  }
  function diamond(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y);
    g.closePath(); g.fill();
  }
  function panel(g, x, y, w, h, fill, d = 8) {
    g.fillStyle = fill;
    g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h - d);
    g.lineTo(x + w - d, y + h); g.lineTo(x, y + h); g.lineTo(x, y + d);
    g.closePath(); g.fill();
  }
  let dissolve;
  function portrait(g, a, s, i, t, motion) {
    if (a.waiting) return;
    const start = motion ? eased((t - (a.arrival ?? (s.at + i * 0.035))) / 0.26) : 1;
    if (start <= 0) return;
    const p = pose(a, t, motion), k = a.focus, w = a.w - 12, r = Math.round(w / 2);
    const [base, light] = swatches[a.key] || ['#765034','#eac283'];
    const h = w - 8, y = a.y + (motion ? 10 * (1 - start) - 5 * k : 0);
    const shine = a.beat ? Math.sin(Math.PI * clamp((t - a.beat.at) / 0.95, 0, 1)) : 0;
    g.save();
    g.translate(Math.round(a.x + p.x), Math.round(y + p.y));
    g.rotate(p.angle);
    g.scale(1 + 0.035 * k, 1 + 0.035 * k);
    g.globalAlpha *= start;
    const opacity = g.globalAlpha;
    // A clipped corner and a thin hot edge echo the game's dialogue blades.
    panel(g, -r - 4, -h / 2 - 3, w + 8, h + 10, '#0b070ec9', 11);
    panel(g, -r - 2, -h / 2 - 2, w + 4, h + 4, '#795348');
    g.globalAlpha = opacity * k;
    panel(g, -r - 2, -h / 2 - 2, w + 4, h + 4, '#ffcb7b');
    g.globalAlpha = opacity;
    const grad = g.createLinearGradient(-r, -h / 2, r, h / 2);
    grad.addColorStop(0, base); grad.addColorStop(0.62, '#291b2a'); grad.addColorStop(1, '#100d18');
    panel(g, -r, -h / 2, w, h, grad);
    g.save();
    g.clip();
    g.globalAlpha *= 0.19 + 0.2 * k;
    for (let j = -r; j < w; j += 6) {
      g.fillStyle = light;
      g.beginPath(); g.moveTo(j, h / 2); g.lineTo(j + 1, h / 2);
      g.lineTo(j - h + 1, -h / 2); g.lineTo(j - h, -h / 2); g.fill();
    }
    g.restore();
    g.save();
    // Hair may break the top edge. Crop every bust at the same shoulder line.
    g.beginPath(); g.moveTo(-r, -h); g.lineTo(r, -h);
    g.lineTo(r, h / 2 - 8); g.lineTo(r - 8, h / 2);
    g.lineTo(-r, h / 2); g.closePath(); g.clip();
    const look = TalkBust.layout()[a.unmasked ? 'duelistBare' : a.key]?.face ?? 1;
    const own = living(a, s, i, t, motion);
    g.translate(own.x, h / 2 + own.y); g.rotate(own.angle); g.scale(1, own.grow); g.translate(0, -h / 2);
    if (look !== (a.facing ?? a.side)) g.scale(-1, 1);
    const mix = motion && a.before ? eased((t - a.change) / 0.13) : 1;
    const paint = (ctx, mood, alpha) => {
      const im = face(a, mood);
      if (!im) return;
      // Tess's bow and quiver leave more headroom on the party sheet.
      // Frame her eyes at the others' height without enlarging her panel.
      const tess = a.key === 'archer';
      const dw = w * (tess ? 1.23 : a.key === 'healer' ? 1.13 : TalkBust.has(a.key) ? 1.04 : 1.07);
      const dh = dw * im.height / im.width;
      const dy = -h / 2 - w * (tess ? 0.34 : a.key === 'healer' ? 0.18 : TalkBust.has(a.key) ? 0.115 : 0.11);
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, -dw / 2, dy, dw, dh);
    };
    if (mix < 1) {
      // Mix premultiplied colours on a clear surface. Two source-over
      // draws let the stripes show through a face at the midpoint.
      if (!dissolve) {
        const c = document.createElement('canvas');
        c.width = c.height = 384;
        dissolve = c.getContext('2d');
        dissolve.translate(192,192);
        dissolve.globalCompositeOperation = 'lighter';
      }
      dissolve.clearRect(-192,-192,384,384);
      paint(dissolve, a.before, 1 - mix);
      paint(dissolve, a.mood, mix);
      g.drawImage(dissolve.canvas, -192, -192);
    } else paint(g, a.mood, opacity);
    g.restore();
    g.globalAlpha = opacity * (1 - k) * (1 - shine * 0.86) * 0.26;
    panel(g, -r, -h / 2, w, h, '#100b21');
    g.globalAlpha = opacity;
    uiBox(-r, h / 2 - 1, w - 8, 2, light);
    g.globalAlpha *= k;
    uiBox(-r, h / 2 - 1, w - 8, 2, '#ffe8a5');
    diamond(g, 0, h / 2 + 2, 6, '#311419');
    diamond(g, 0, h / 2 + 2, 4, '#ffc469');
    if (p.splash && p.age > 0.3) {
      const u = clamp((p.age - 0.3) / 0.45, 0, 1);
      g.globalAlpha = opacity * (1 - eased((u - 0.54) / 0.46));
      for (const dir of [-1, 1]) for (let j = 0; j < 4; j++) {
        const x = dir * (r - 16 + (14 + 5 * j) * u);
        const y = h / 2 - 4 - (18 + 8 * (j % 3)) * 4 * u * (1 - u);
        diamond(g, x, y, 3 + j % 2, '#257aa9');
        diamond(g, x, y - 1, 2 + j % 2, j % 2 ? '#c1f6ff' : '#72dfff');
      }
    } else if (p.mark) {
      // Tuck the mark into the outside corner, clear of the title and the eyes.
      const open = eased(p.age / 0.11), settle = eased((p.age - 0.11) / 0.16);
      const size = (0.68 + open * 0.84 - settle * 0.22) * Math.min(1.15, w / 101);
      g.globalAlpha = opacity * open * (1 - eased((p.age - 0.44) / 0.24));
      g.translate(-a.side * (r - 8), -h / 2 + 11 - 4 * open);
      g.scale(-a.side * size, size);
      CampScene.paintReaction(g, p.mark, p.age);
    } else if (p.ray) {
      g.globalAlpha = opacity * p.ray;
      g.translate(-a.side * (r - 7), -h / 2 + 7);
      for (let j = 0; j < 3; j++) {
        g.save(); g.rotate(-a.side * (0.18 + j * 0.52));
        panel(g, -1, -12 - 9 * p.ray, 4, 7 + 7 * p.ray, '#ffe092', 2); g.restore();
      }
    }
    g.restore();
  }
  function draw(s, owner, line, typed, text, name, title) {
    const g = UI.g, t = App.wall, motion = uiMotion();
    update(s, owner, line, typed, text, t);
    s.typing = typed > 0 && typed < text.length;
    g.save();
    const fade = motion ? eased((t - s.at) / 0.2) : 1;
    g.globalAlpha *= fade;
    const cx = AW / 2;
    const shade = g.createLinearGradient(0, 0, 0, AH);
    shade.addColorStop(0, '#0c0713d9'); shade.addColorStop(0.42, '#0d08145c');
    shade.addColorStop(0.83, '#100913d6'); shade.addColorStop(1, '#080611f7');
    g.fillStyle = shade; g.fillRect(0, 0, AW, AH);
    if (title) {
      const style = { font: 'M', align: 'center', color: '#ffe2ae', track: 1, edge: 'line' };
      const w = uiText(title, cx, 28, style);
      for (const side of [-1, 1]) {
        const x = cx + side * (w / 2 + 13);
        diamond(g, x, 24, 3, '#ffb16c');
        uiBox(x + (side > 0 ? 7 : -51), 24, 44, 1, '#a5694b');
      }
    }
    // A knock that hits everybody shakes the row they hang in, and is over at once.
    const knock = motion && s.jolt != null ? Math.exp(-7 * (t - s.jolt)) : 0;
    g.save();
    if (knock > 0.02) g.translate(3 * knock * Math.sin((t - s.jolt) * 47), 4 * knock * Math.sin((t - s.jolt) * 38));
    for (let i = 0; i < s.seats.length; i++) portrait(g, s.seats[i], s, i, t, motion);
    g.restore();
    // Centre each *complete* row, then type into it from the left. No
    // sideways drift when another character appears or a line wraps.
    let rows = uiWrapLines(text, AW - 116, { n: 2 });
    const n = rows.length <= 3 ? 2 : 1, leading = n === 2 ? 17 : 12;
    if (n === 1) rows = uiWrapLines(text, AW - 116);
    const h = Math.max(68, (name ? 24 : 16) + rows.length * leading), y = AH - 35 - h;
    panel(g, 27, y - 1, AW - 54, h + 2, '#935444', 13);
    panel(g, 28, y, AW - 56, h, '#160e17ef', 12);
    if (name) {
      const w = uiTextW(name, { track: 1 }) + 46;
      panel(g, cx - w / 2, y - 10, w, 20, '#ffb862', 6);
      panel(g, cx - w / 2 + 1, y - 9, w - 2, 18, '#48232b', 6);
      uiText(name, cx, y + 3, { align: 'center', track: 1, color: '#ffdf9f' });
    }
    let left = typed;
    rows.forEach((row, j) => {
      if (left > 0) uiText(row.slice(0, left), cx - uiTextW(row, { n }) / 2,
        y + h / 2 + (name ? 10 : 6) + (j - (rows.length - 1) / 2) * leading,
        { n, color: name ? '#fff1da' : '#e3c6a6' });
      left -= row.length + 1;
    });
    if (typed >= text.length) diamond(g, AW - 49, AH - 49 + (motion ? Math.sin(t * 5) : 0), 3, '#ffc478');
    uiKeys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 28, AH - 13, 'right');
    g.restore();
  }
  return { make, update, pose, draw, keyOf, holding, warm, portrait: (key, mood) => face({key}, mood) };
})();
