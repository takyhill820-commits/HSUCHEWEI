/* Vanilla WebGL depth-parallax for the hero painting. No CDN. */
(function (global) {
  const VS = [
    "attribute vec2 aPos;",
    "attribute vec2 aUv;",
    "uniform float uYaw;",
    "uniform float uPitch;",
    "varying vec2 vUv;",
    "void main() {",
    "  float cY = cos(uYaw);",
    "  float sY = sin(uYaw);",
    "  float cP = cos(uPitch);",
    "  float sP = sin(uPitch);",
    "  vec3 p = vec3(aPos, 0.0);",
    "  p = vec3(cY * p.x + sY * p.z, p.y, -sY * p.x + cY * p.z);",
    "  p = vec3(p.x, cP * p.y - sP * p.z, sP * p.y + cP * p.z);",
    "  float persp = 1.0 / (1.0 - p.z * 0.28);",
    "  gl_Position = vec4(p.xy * persp, 0.0, 1.0);",
    "  vUv = aUv;",
    "}"
  ].join("\n");

  const FS = [
    "precision mediump float;",
    "varying vec2 vUv;",
    "uniform sampler2D uColor;",
    "uniform sampler2D uDepth;",
    "uniform vec2 uMouse;",
    "uniform float uStrength;",
    "uniform float uZoom;",
    "void main() {",
    "  vec2 base = (vUv - 0.5) * uZoom + 0.5;",
    "  float d = texture2D(uDepth, base).r;",
    "  float disp = (d - 0.32) * uStrength;",
    "  vec2 uv = base + uMouse * disp;",
    "  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {",
    "    uv = clamp(uv, 0.0, 1.0);",
    "  }",
    "  gl_FragColor = texture2D(uColor, uv);",
    "}"
  ].join("\n");

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(log || "shader compile failed");
    }
    return s;
  }

  function makeProgram(gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || "program link failed");
    }
    return p;
  }

  function makeTexture(gl) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // placeholder 1x1
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return t;
  }

  function loadTexture(gl, tex, url, flip) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip ? 1 : 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        resolve(img);
      };
      img.onerror = function () { reject(new Error("texture failed: " + url)); };
      img.src = url;
    });
  }

  function DepthView() {
    this.supported = false;
    this.enabled = false;
    this.canvas = null;
    this.gl = null;
    this.prog = null;
    this.raf = 0;
    this.target = { x: 0, y: 0 };
    this.cur = { x: 0, y: 0 };
    this.ready = false;
    this._onResize = this.resize.bind(this);
  }

  DepthView.prototype.attach = function (canvas) {
    this.canvas = canvas;
    const opts = { alpha: false, antialias: true, premultipliedAlpha: false, powerPreference: "low-power" };
    let gl = null;
    try { gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts); }
    catch (err) { gl = null; }
    if (!gl) return false;
    try {
      this.gl = gl;
      this.prog = makeProgram(gl);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      // pos.xy, uv.xy  — a slightly oversized quad so tilt doesn't show gaps
      const s = 1.22;
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -s, -s, 0, 0,
         s, -s, 1, 0,
        -s,  s, 0, 1,
         s,  s, 1, 1
      ]), gl.STATIC_DRAW);
      this.buf = buf;
      this.colorTex = makeTexture(gl);
      this.depthTex = makeTexture(gl);
      this.locs = {
        aPos: gl.getAttribLocation(this.prog, "aPos"),
        aUv: gl.getAttribLocation(this.prog, "aUv"),
        uYaw: gl.getUniformLocation(this.prog, "uYaw"),
        uPitch: gl.getUniformLocation(this.prog, "uPitch"),
        uMouse: gl.getUniformLocation(this.prog, "uMouse"),
        uStrength: gl.getUniformLocation(this.prog, "uStrength"),
        uZoom: gl.getUniformLocation(this.prog, "uZoom"),
        uColor: gl.getUniformLocation(this.prog, "uColor"),
        uDepth: gl.getUniformLocation(this.prog, "uDepth")
      };
      this.supported = true;
      this.resize();
      window.addEventListener("resize", this._onResize);
      this.loop();
      return true;
    } catch (err) {
      console.warn("DepthView init failed:", err);
      this.supported = false;
      return false;
    }
  };

  DepthView.prototype.setSources = function (colorUrl, depthUrl) {
    if (!this.supported) return Promise.resolve(false);
    const gl = this.gl;
    this.ready = false;
    const self = this;
    return Promise.all([
      loadTexture(gl, this.colorTex, colorUrl, true),
      loadTexture(gl, this.depthTex, depthUrl, true)
    ]).then(function () {
      self.ready = true;
      return true;
    }).catch(function (err) {
      console.warn("DepthView textures:", err);
      self.ready = false;
      return false;
    });
  };

  DepthView.prototype.setEnabled = function (on) {
    this.enabled = !!(on && this.supported);
    if (this.canvas) {
      this.canvas.classList.toggle("is-on", this.enabled);
      this.canvas.setAttribute("aria-hidden", this.enabled ? "false" : "true");
    }
    if (this.enabled) this.resize();
  };

  DepthView.prototype.setPointer = function (x, y) {
    this.target.x = Math.max(-1, Math.min(1, x));
    this.target.y = Math.max(-1, Math.min(1, y));
  };

  DepthView.prototype.resetPointer = function () {
    this.target.x = 0;
    this.target.y = 0;
  };

  DepthView.prototype.resize = function () {
    if (!this.canvas || !this.gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const img = document.getElementById("hero-img");
    const cssW = (img && img.clientWidth) || this.canvas.clientWidth || 1;
    const cssH = (img && img.clientHeight) || this.canvas.clientHeight || 1;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  };

  DepthView.prototype.loop = function () {
    const self = this;
    const tick = function () {
      self.raf = requestAnimationFrame(tick);
      if (!self.supported || !self.gl) return;
      const ease = 0.12;
      self.cur.x += (self.target.x - self.cur.x) * ease;
      self.cur.y += (self.target.y - self.cur.y) * ease;
      if (!self.enabled || !self.ready) return;
      const gl = self.gl;
      gl.viewport(0, 0, self.canvas.width, self.canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(self.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, self.buf);
      gl.enableVertexAttribArray(self.locs.aPos);
      gl.vertexAttribPointer(self.locs.aPos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(self.locs.aUv);
      gl.vertexAttribPointer(self.locs.aUv, 2, gl.FLOAT, false, 16, 8);
      gl.uniform1f(self.locs.uYaw, self.cur.x * 0.16);
      gl.uniform1f(self.locs.uPitch, self.cur.y * 0.12);
      gl.uniform2f(self.locs.uMouse, self.cur.x, self.cur.y);
      gl.uniform1f(self.locs.uStrength, 0.08);
      gl.uniform1f(self.locs.uZoom, 0.92);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, self.colorTex);
      gl.uniform1i(self.locs.uColor, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, self.depthTex);
      gl.uniform1i(self.locs.uDepth, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    this.raf = requestAnimationFrame(tick);
  };

  DepthView.prototype.destroy = function () {
    window.removeEventListener("resize", this._onResize);
    if (this.raf) cancelAnimationFrame(this.raf);
  };

  global.DepthView = DepthView;
})(window);
