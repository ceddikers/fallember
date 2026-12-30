'use strict';
// The camera lens (adapted from the sprite library's pixel/lens.js).
//
// The stage is drawn into a fixed 1280 x 720 scene (plus a small margin for shake): one art pixel is a
// 2 x 2 block there, while light and glow are smooth. A small WebGL pass then puts the scene on the
// screen at any size with crisp pixel edges, and adds what makes it look like a lit miniature: a
// tilt-shift blur above and below the fighters, bloom on everything bright, and a colour grade.
// Without WebGL the scene is simply scaled up.

const Cam = { ox: 0, oy: 0, zoom: 1 };

const Lens = {
  W: VW + LPAD * 2, H: VH + LPAD * 2, c: null, g: null, low: null, lg: null,
  cx: 0, cy: 0, qx: 0, qy: 0, f: 1,
  LAYERS: 6, focus: 520, gl: undefined, fx: null, plain: {},

  // Clears the scene and returns its context, counting in art pixels.
  begin() {
    if (!this.c) {
      this.c = document.createElement('canvas'); this.c.width = this.W; this.c.height = this.H;
      this.g = this.c.getContext('2d', { alpha: false });
      this.low = document.createElement('canvas'); this.low.width = this.W / APX; this.low.height = this.H / APX;
      this.lg = this.low.getContext('2d');
    }
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#05040a'; g.fillRect(0, 0, this.W, this.H);
    this.cx = this.W / 2; this.cy = this.H / 2;
    this.qx = VW / 2 + Cam.ox; this.qy = VH / 2 + Cam.oy; this.f = Cam.zoom;
    g.setTransform(APX, 0, 0, APX, LPAD, LPAD);
    return g;
  },

  // Draws fn at art resolution (chunky shapes: slashes, sparks, dust) and adds it to the scene.
  // fn gets a context that counts in art pixels.
  // (2026-12-30) It is asked for about 16 times a frame, and most times nothing is on it (an effect not running). Copying an empty
  // layer over the whole scene cost as much as a full one, 4 ms of every frame, so a layer nothing was drawn on isn't copied or cleared.
  chunky(fn, op = 'source-over', alpha = 1) {
    const g = this.g;
    // a layer of its own for each: writing on one that was just copied makes the browser copy all of it first. (One asked for from inside
    // another shares its layer, as it always did.)
    if (!this.inside) { const R = this.layers || (this.layers = [this.low]), i = this.layerN = ((this.layerN || 0) + (this.lg.inked ? 1 : 0)) % this.LAYERS; if (!R[i]) { R[i] = document.createElement('canvas'); R[i].width = this.low.width; R[i].height = this.low.height; } if (R[i] !== this.low) { const q0 = this.lg; this.low = R[i]; this.lg = R[i].getContext('2d'); inkSame(q0, this.lg); } }
    const q = this.lg, low = this.low;
    if (q.inked === undefined) inkWatch(q);
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    if (q.inked) { q.clearRect(0, 0, low.width, low.height); q.inked = false; }
    q.setTransform(1, 0, 0, 1, LPAD / APX, LPAD / APX);
    this.inside = (this.inside || 0) + 1; try { fn(q); } finally { this.inside--; }
    if (!q.inked && (op === 'source-over' || op === 'lighter' || op === 'screen' || op === 'multiply')) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = op; g.globalAlpha = alpha; g.imageSmoothingEnabled = false;
    g.drawImage(this.low, 0, 0, this.W, this.H);
    g.restore();
  },

  // Puts the scene on ctx (the page's canvas, in device pixels). o: tilt (blur amount), dim, sat
  end(ctx, o = {}) {
    // (2026-12-30: a graphics card that was taken away, by a driver restart or the computer's sleep, is asked again, a few times with some seconds between. Until now
    // the game stayed without its light and blur for good, and now that the card is set up under the title already, there is more time for that to happen)
    if (this.gl && this.gl.gl.isContextLost() || this.gl === null && this.lost) { const now = performance.now(); if (!this.lost) this.lost = { n: 0, at: now }; else if (this.lost.n < 6 && now - this.lost.at > 1500 * (this.lost.n + 1)) { this.lost.n++; this.lost.at = now; this.gl = undefined; } }
    if (this.gl === undefined) { this.gl = initLensGL(this.early); this.early = null; if (this.gl && !this.gl.gl.isContextLost()) this.lost = null; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const w = Math.round(VW * view.s), h = Math.round(VH * view.s), L = this.gl;
    // (v0.70.6) a scene's camera tricks (set by js/pairscene.js each time the camera is worked out). (v0.70.7) The game
    // can draw more frames than it works out the camera, so they hold for a few frames, then lapse (the scene is over)
    this.fxN = (this.fxN || 0) + 1;
    if (this.fx && this.fx.n === undefined) this.fx.n = this.fxN;
    if (this.fx && this.fxN - this.fx.n > 3) this.fx = null;
    if (this.fx && !o.fx && o !== Lens.plain) o = Object.assign({}, o, { fx: this.fx });
    if (L && !L.gl.isContextLost()) {
      const k = Math.min(1, 2560 / w), tw = Math.round(w * k), th = Math.round(h * k);
      drawLensGL(L, this, tw, th, o);
      ctx.imageSmoothingEnabled = k < 1;
      ctx.drawImage(L.canvas, 0, 0, tw, th, view.ox, view.oy, w, h);
    } else {
      ctx.imageSmoothingEnabled = false;
      const s = view.s * this.f;
      ctx.drawImage(this.c, view.ox + view.s * this.qx - this.cx * s, view.oy + view.s * this.qy - this.cy * s, this.W * s, this.H * s);
    }
    ctx.restore();
  },
};

// (2026-12-30) the next layer goes on with the settings the last one was left with (its line width, its smoothing ...), as when there was only one
const INK_SET = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'font', 'textAlign', 'textBaseline', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'filter'];
function inkSame(a, b) { for (const k of INK_SET) if (b[k] !== a[k]) b[k] = a[k]; const d = a.getLineDash(); if (d.length || b.getLineDash().length) b.setLineDash(d); }
// (2026-12-30) q.inked: something has been drawn on this layer since it was last cleared
function inkWatch(q) {
  q.inked = true;
  const { fillRect, fill, stroke, strokeRect, fillText, strokeText, drawImage, putImageData } = CanvasRenderingContext2D.prototype;
  q.fillRect = function (x, y, w, h) { this.inked = true; fillRect.call(this, x, y, w, h); };          // (by far the most called: no list of arguments made)
  for (const [k, f] of Object.entries({ fill, stroke, strokeRect, fillText, strokeText, drawImage, putImageData })) q[k] = function () { this.inked = true; return f.apply(this, arguments); };
}

// ---------------------------------------------------------------- the WebGL pass

const LENS_VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }';
const LENS_HEAD = 'precision highp float; varying vec2 uv; uniform sampler2D t0;';
const LENS_FS = {
  // half-size copy
  down: LENS_HEAD + `uniform vec2 px; void main(){
    gl_FragColor = 0.25*(texture2D(t0,uv+px*vec2(-.5,-.5))+texture2D(t0,uv+px*vec2(.5,-.5))+texture2D(t0,uv+px*vec2(-.5,.5))+texture2D(t0,uv+px*vec2(.5,.5))); }`,
  // the bright part of the picture, which will glow
  bright: LENS_HEAD + `uniform vec2 px; void main(){
    vec3 c = 0.25*(texture2D(t0,uv+px*vec2(-1.,-1.)).rgb+texture2D(t0,uv+px*vec2(1.,-1.)).rgb+texture2D(t0,uv+px*vec2(-1.,1.)).rgb+texture2D(t0,uv+px*vec2(1.,1.)).rgb);
    float m = max(c.r,max(c.g,c.b));
    gl_FragColor = vec4(c*smoothstep(0.5,0.95,m),1.); }`,
  blur: LENS_HEAD + `uniform vec2 dir; void main(){
    vec3 c = texture2D(t0,uv).rgb*0.2270;
    c += (texture2D(t0,uv+dir*1.3846).rgb+texture2D(t0,uv-dir*1.3846).rgb)*0.3162;
    c += (texture2D(t0,uv+dir*3.2308).rgb+texture2D(t0,uv-dir*3.2308).rgb)*0.0703;
    gl_FragColor = vec4(c,1.); }`,
  final: LENS_HEAD + `uniform sampler2D tSoft, tB1, tB2;
    uniform vec2 res, size, ctr, q0; uniform float f, focus, tilt, scale, dim, sat;
    uniform float rot, strobe, flash, under, uA, uHy, utime, split, fb, sOff, vig; uniform vec2 q0b, sN; uniform float knee;
    void main(){
      vec2 q = vec2(uv.x, 1.-uv.y)*res;                       // the logical view, y down
      vec2 qv = q;
      // (v0.70.6) under the ice: the picture turned over about the floor, which sits at uHy of the screen; the water wobbles it
      if (under > 0.) { qv.y = uA - q.y; qv.x += (sin(q.y*0.045 + utime*2.6)*3. + sin(q.y*0.11 - utime*3.7)*1.5)*under; }
      // (v0.70.6) the camera turned about the middle of the screen
      if (rot != 0.) { vec2 dd = qv - res*0.5; float cr = cos(rot), sr = sin(rot); qv = res*0.5 + vec2(cr*dd.x - sr*dd.y, sr*dd.x + cr*dd.y); }
      // (v0.70.6) a split screen: past the line (sN, sOff) a second camera
      float ff = f; vec2 qq = q0;
      if (split > 0.) { float sb = step(sOff, dot(q, sN)); ff = mix(f, fb, sb); qq = mix(q0, q0b, sb); }
      vec2 s = ctr + (qv - qq)/ff;                            // scene pixels, y down
      vec2 t = vec2(s.x, size.y - s.y);
      // crisp edges at any scale: blend only across the last screen pixel of each scene pixel
      vec2 b = floor(t-0.5)+0.5, fr = t - b;
      vec2 w = clamp((fr-0.5)*scale*ff+0.5, 0., 1.);
      vec2 st = (b+w)/size, su = t/size;
      vec3 c = texture2D(t0,st).rgb;
      vec3 soft = texture2D(tSoft,su).rgb;
      { vec2 oo = max(-s, s - size); float ob = max(oo.x, oo.y); if (ob > 0.) { c *= 1. - clamp(ob/50., 0., 0.85); soft *= 1. - clamp(ob/50., 0., 0.85); } }          // (v0.70.6) past the scene's edge (a turned camera): dark
      float d = (q.y - focus)/res.y;
      float k = d < 0. ? smoothstep(0.2,0.5,-d) : smoothstep(0.24,0.52,d);
      c = mix(c, soft, k*tilt*(1.-under));
      vec3 bl = texture2D(tB1,su).rgb*0.5 + texture2D(tB2,su).rgb*0.55;
      // (2026-12-23) the glow used to be simply added, and each colour stopped at full by itself: orange fire came out flat
      // yellow-white, and on the red fields so did Sophie. What is bright already takes less of the glow, and what still goes past the
      // top is brought down with its colour kept (white stays white)
      { float m0 = max(c.r,max(c.g,c.b)); c += bl*(1. - knee*0.5*smoothstep(0.35,1.,m0));
        float m1 = max(c.r,max(c.g,c.b)); if (knee > 0. && m1 > 0.8) { float y = 0.8 + 0.3*(1.-exp((0.8-m1)/0.3)); vec3 h = c*(y/m1); h = mix(h, vec3(y), 0.3*smoothstep(1.1,2.2,m1)); c = mix(c, h, knee); } }
      // (v0.70.6) the dark between lightning flashes: only what burns or shines is left
      if (strobe > 0.) c = mix(c, c*0.04 + bl*1.5, strobe);
      if (flash > 0.) c += flash*(vec3(0.82,0.8,1.)*0.3 + c*0.7);
      if (under > 0.) {
        float ly = uHy*res.y, ice = 1. - smoothstep(ly - 5., ly + 3., q.y);
        vec3 fro = mix(c, soft, 0.3);
        float l = dot(fro, vec3(.3,.59,.11));
        vec3 water = mix(vec3(0.05,0.16,0.3), vec3(0.0,0.02,0.07), clamp((q.y - ly)/(res.y*0.75), 0., 1.));
        vec3 uc = water*(1.15 - l*0.9) + fro*vec3(0.42,0.7,1.05)*1.25 + bl*vec3(0.75,0.95,1.25);
        float cs = pow(max(0., sin(q.x*0.031 + sin(q.y*0.05 + utime)*2. + utime*1.3)*sin(q.y*0.043 - utime*0.9 + sin(q.x*0.021)*2.)), 5.);
        uc += vec3(0.25,0.55,0.75)*cs*0.35*(1.-ice)*(1.-clamp((q.y - ly)/(res.y*0.6), 0., 1.));
        float fn = fract(sin(dot(floor(q/6.), vec2(12.9898,78.233)))*43758.5453);
        vec3 icec = mix(vec3(0.32,0.5,0.66), vec3(0.62,0.8,0.94), fn*0.35 + l*0.8);
        uc = mix(uc, icec*0.75 + bl*0.7, ice*0.9);
        uc += vec3(0.55,0.85,1.)*exp(-abs(q.y - ly)*0.25)*0.5;
        c = mix(c, uc, under);
      }
      // grade: cool shadows, warm light, a soft shoulder and a little more contrast
      float l = dot(c, vec3(.3,.59,.11));
      c = max(mix(vec3(l), c, sat), 0.);
      c += mix(vec3(-.002,.0,.012), vec3(.02,.006,-.014), smoothstep(0.05,0.6,l));
      c = max(c, 0.);
      c = c*(1.0+c*0.12)/(1.0+c*0.2)*1.1;
      c = mix(c, c*c*(3.-2.*c), 0.22*step(max(c.r,max(c.g,c.b)),1.));
      vec2 v = (q/res-0.5)*vec2(1.05,1.15);
      c *= 1.-smoothstep(0.16,0.72,dot(v,v)*1.5)*vig;
      gl_FragColor = vec4(c*dim,1.);
    }`,
};

// (2026-12-30) The graphics card's programs, asked for and not waited for: asking whether one is done stops the page until it is (a fifth of a second
// and more for all four, and that was the first picture of the town or of a fight). startLensGL, while the title is up; initLensGL, when they're needed.
function startLensGL() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, vs = sh(gl.VERTEX_SHADER, LENS_VS), all = {};
  for (const k in LENS_FS) {
    const p = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, LENS_FS[k]);
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); all[k] = [p, vs, fs];
  }
  return { canvas, gl, all, ext: gl.getExtension('KHR_parallel_shader_compile') };
}
function initLensGL(early) {
  try {
    const E = early && !early.gl.isContextLost() ? early : startLensGL(); if (!E) return null;
    const { canvas, gl } = E, P = {};
    for (const k in LENS_FS) {
      const [p, vs, fs] = E.all[k];
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      P[k] = { p, u };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (w, h) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const target = (w, h) => {
      const t = tex(w, h), fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, fb, w, h };
    };
    const T = {};
    for (const [k, d] of [['a', 2], ['b', 2], ['c', 4], ['d', 4], ['e', 8], ['f', 8]]) T[k] = target(Math.ceil(Lens.W / d), Math.ceil(Lens.H / d));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    return { canvas, gl, P, T, scene: tex(), ready: false };
  } catch (e) {
    console.warn('Lens effects unavailable:', e.message);
    return null;
  }
}

function drawLensGL(L, S, tw, th, o) {
  const { gl, P, T, canvas } = L;
  if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, L.scene);
  if (!L.ready) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, S.c); L.ready = true; }
  else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, S.c);
  const pass = (prog, src, dst, set) => {
    const p = P[prog];
    gl.useProgram(p.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null);
    gl.viewport(0, 0, dst ? dst.w : tw, dst ? dst.h : th);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform1i(p.u.t0, 0);
    set(p.u);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const blur = (A, B, r) => {
    pass('blur', A.t, B, u => gl.uniform2f(u.dir, r / A.w, 0));
    pass('blur', B.t, A, u => gl.uniform2f(u.dir, 0, r / A.h));
  };
  pass('down', L.scene, T.a, u => gl.uniform2f(u.px, 1 / S.W, 1 / S.H));
  pass('bright', T.a.t, T.c, u => gl.uniform2f(u.px, 1 / T.a.w, 1 / T.a.h));
  blur(T.c, T.d, 1);
  pass('down', T.c.t, T.e, u => gl.uniform2f(u.px, 1 / T.c.w, 1 / T.c.h));
  blur(T.e, T.f, 1); blur(T.e, T.f, 1.6);
  // The two bloom levels are ready. Only tilt shift and the ice reflection
  // sample the soft image. Ice still needs it when depth blur is switched off.
  const X = o.fx || {}, sp = X.split, un = X.under;
  const tilt = Settings.blur === false ? 0 : (o.tilt === undefined ? 0.85 : o.tilt) *
    (1 - Math.max(typeof sixClearK === 'function' ? sixClearK() : 0, typeof fnClearK === 'function' ? fnClearK() : 0, typeof cqClearK === 'function' ? cqClearK() : 0));
  if (tilt || (un && un.k > 0)) { blur(T.a, T.b, 0.9); blur(T.a, T.b, 1.3); }
  const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  bind(1, T.a.t); bind(2, T.c.t); bind(3, T.e.t);
  gl.activeTexture(gl.TEXTURE0);
  pass('final', L.scene, null, u => {
    gl.uniform1i(u.tSoft, 1); gl.uniform1i(u.tB1, 2); gl.uniform1i(u.tB2, 3);
    gl.uniform2f(u.res, VW, VH); gl.uniform2f(u.size, S.W, S.H);
    gl.uniform2f(u.ctr, S.cx, S.cy); gl.uniform2f(u.q0, S.qx, S.qy);
    gl.uniform1f(u.f, S.f); gl.uniform1f(u.scale, tw / VW);
    gl.uniform1f(u.focus, S.focus);
    gl.uniform1f(u.tilt, tilt);
    gl.uniform1f(u.knee, Lens.knee == null ? 1 : Lens.knee);
    gl.uniform1f(u.dim, o.dim === undefined ? 1 : o.dim);
    gl.uniform1f(u.sat, o.sat === undefined ? 1.12 : o.sat);
    // (v0.70.6) a scene's camera tricks (Lens.fx): the camera turned, a split screen, under the ice, strobe dark
    gl.uniform1f(u.rot, X.rot || 0); gl.uniform1f(u.strobe, X.strobe || 0); gl.uniform1f(u.flash, X.flash || 0); gl.uniform1f(u.utime, X.t || 0);
    gl.uniform1f(u.vig, 0.8 * (typeof FIELDS !== 'undefined' && typeof Stage !== 'undefined' && FIELDS[Stage.field] && FIELDS[Stage.field].vig != null && typeof App !== 'undefined' && App.screen === 'fight' ? FIELDS[Stage.field].vig : 1) * (1 - 0.65 * Math.max(typeof ikPaperK === 'function' ? ikPaperK() : 0, typeof sixNoonK === 'function' ? sixNoonK() : 0)));          // (plan 44) the dark corners, lighter while the fight is on paper, or at High Noon
    gl.uniform1f(u.split, sp ? 1 : 0);
    if (sp) {
      const zb = sp.z, n = Math.hypot(sp.nx, sp.ny) || 1;
      gl.uniform1f(u.fb, zb); gl.uniform2f(u.q0b, VW / 2 - (sp.x - AW / 2) * APX * zb, VH / 2 - (sp.y - AH / 2) * APX * zb);
      gl.uniform2f(u.sN, sp.nx / n, sp.ny / n); gl.uniform1f(u.sOff, sp.off * APX / n);
    }
    gl.uniform1f(u.under, un ? un.k : 0);
    if (un) { const qf = S.qy + (LPAD + FIGHT_Y * APX - S.cy) * S.f; gl.uniform1f(u.uHy, un.hy); gl.uniform1f(u.uA, qf + un.hy * VH); }
  });
  for (let n = 1; n < 4; n++) bind(n, null);
  gl.activeTexture(gl.TEXTURE0);
}

// While the title is up: asked for once the page has settled, and looked after every half second until they're done. Then they're set up,
// and used once on a picture that goes nowhere (a card only finishes a program when it first draws with it)
Lens.warm = function () {
  if (this.gl !== undefined || this.early !== undefined) return;
  try { this.early = startLensGL(); } catch (e) { this.early = null; }
  if (!this.early || !this.early.ext) return;
  const look = () => {
    const E = this.early; if (!E || this.gl !== undefined) return;
    if (!Object.values(E.all).every(q => E.gl.getProgramParameter(q[0], E.ext.COMPLETION_STATUS_KHR))) { setTimeout(look, 500); return; }
    this.gl = initLensGL(E); this.early = null;
    if (this.gl && this.c) try { const w = Math.round(VW * view.s), k = Math.min(1, 2560 / w); drawLensGL(this.gl, this, Math.round(w * k), Math.round(Math.round(VH * view.s) * k), {}); } catch (e) { console.warn('Lens warm-up:', e.message); }
  };
  setTimeout(look, 500);
};
