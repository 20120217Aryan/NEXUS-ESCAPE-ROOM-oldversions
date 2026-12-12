/* NEXUS portrait. All geometry, projection and light are generated locally. */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gaussian = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));

  class RetroFace {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.state = 'idle';
      this.level = 0;
      this.amplitude = 0;
      this.pointer = { x: 0, y: 0 };
      this.look = { x: 0, y: 0 };
      this.color = '#a7c3aa';
      this.dim = '#52745c';
      this.width = 0;
      this.height = 0;
      this.paletteTime = 0;
      this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.onPointer = event => {
        const rect = canvas.getBoundingClientRect();
        this.pointer.x = clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
        this.pointer.y = clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
      };
      this.onLeave = () => { this.pointer.x = this.pointer.y = 0; };
      window.addEventListener('pointermove', this.onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', this.onLeave);
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(canvas);
      this.resize();
      this.frame = time => {
        if (!this.destroyed) {
          if (!this.lastDraw || time-this.lastDraw>32) { this.draw(time / 1000); this.lastDraw=time; }
          this.animation = requestAnimationFrame(this.frame);
        }
      };
      this.animation = requestAnimationFrame(this.frame);
    }

    setState(state) {
      this.state = state;
      if (state !== 'speaking') this.level = 0;
    }

    // Feed actual audio RMS, typically in the 0–0.25 range, on playback frames.
    setLevel(level) { this.level = clamp(Number(level) || 0, 0, 1); }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    destroy() {
      this.destroyed = true;
      cancelAnimationFrame(this.animation);
      this.observer.disconnect();
      window.removeEventListener('pointermove', this.onPointer);
      document.documentElement.removeEventListener('pointerleave', this.onLeave);
    }

    headWidth(y) {
      const profiles = [[-1.02, .30], [-.95, .48], [-.8, .60], [-.55, .66], [-.24, .65], [.08, .62], [.35, .58], [.64, .50], [.86, .32], [.96, .14]];
      for (let i = 1; i < profiles.length; i++) {
        if (y <= profiles[i][0]) {
          const [y0, w0] = profiles[i - 1], [y1, w1] = profiles[i];
          const a = clamp((y - y0) / (y1 - y0), 0, 1);
          return w0 + (w1 - w0) * a;
        }
      }
      return .03;
    }

    depth(x, y) {
      const width = this.headWidth(y);
      let z = .10 + .36 * Math.sqrt(Math.max(0, 1 - (x / width) ** 2));
      z += .19 * gaussian(x, y, 0, -.04, .09, .40); // Bridge.
      z += .25 * gaussian(x, y, 0, .19, .13, .13); // Nose tip.
      z += .07 * (gaussian(x, y, -.28, -.31, .20, .08) + gaussian(x, y, .28, -.31, .20, .08));
      z -= .07 * (gaussian(x, y, -.25, -.18, .15, .12) + gaussian(x, y, .25, -.18, .15, .12));
      z += .055 * (gaussian(x, y, -.31, .15, .15, .18) + gaussian(x, y, .31, .15, .15, .18));
      z += .06 * gaussian(x, y, 0, .45, .25, .13);
      return z;
    }

    vertex(x, y, z = this.depth(x, y)) {
      const jaw = Math.max(0, (y - .34) / .62);
      y += jaw * this.mouth * .16;
      const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
      let rx = x * c + z * s, rz = z * c - x * s;
      const cx = Math.cos(this.pitch), sx = Math.sin(this.pitch);
      const ry = y * cx - rz * sx;
      rz = y * sx + rz * cx;
      const perspective = 4.0 / (4.0 - rz);
      return [this.width / 2 + rx * this.scale * perspective,
        this.height * .47 + (ry + this.breathe) * this.scale * perspective, rz];
    }

    path(points, alpha = .5, weight = 1, close = false, fill = false) {
      const ctx = this.ctx;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = weight;
      ctx.beginPath();
      points.forEach((p, i) => {
        const v = this.vertex(p[0], p[1], p[2]);
        if (i) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]);
      });
      if (close) ctx.closePath();
      if (fill) ctx.fill(); else ctx.stroke();
    }

    draw(time) {
      if (!this.width || !this.height || document.hidden) return;
      const ctx = this.ctx, w = this.width, h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (time - this.paletteTime > .6) {
        const styles = getComputedStyle(this.canvas);
        this.color = styles.getPropertyValue('--phosphor').trim() || '#a7c3aa';
        this.dim = styles.getPropertyValue('--phosphor-dim').trim() || '#52745c';
        this.paletteTime = time;
      }
      const still = this.reduced.matches;
      this.look.x += (this.pointer.x - this.look.x) * .035;
      this.look.y += (this.pointer.y - this.look.y) * .035;
      this.amplitude += (this.level - this.amplitude) * (this.level > this.amplitude ? .65 : .25);
      this.mouth = this.state === 'speaking' ? clamp(this.amplitude * 4.7, 0, 1) : 0;
      this.yaw = still ? .07 : .07 + this.look.x * .19 + Math.sin(time * .35) * .045;
      this.pitch = still ? 0 : this.look.y * .08 + Math.sin(time * .27) * .018;
      this.breathe = still ? 0 : Math.sin(time * .9) * .009;
      this.scale = Math.min(w * .53, h * .52);
      const disabled = this.state === 'locked' || this.state === 'offline';
      const intensity = disabled ? .30 : 1;
      ctx.strokeStyle = this.color;
      ctx.fillStyle = this.color;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // A solid contour keeps the head readable among the sparse mesh.
      const outline = [];
      for (let row = 0; row <= 38; row++) {
        const y = -1.01 + row / 38 * 1.96;
        outline.push([-this.headWidth(y), y, .1]);
      }
      for (let row = 38; row >= 0; row--) {
        const y = -1.01 + row / 38 * 1.96;
        outline.push([this.headWidth(y), y, .1]);
      }
      this.path(outline, .032 * intensity, 1, true, true);
      this.path(outline, .44 * intensity, 1, true);

      // Dense raster phosphor samples model a sculpted, broadcast-era face.
      // Surface normals give cheek, socket and nose volume without a wire cage.
      for (let row = 0; row < 110; row++) {
        const y = -1.01 + row / 109 * 1.96;
        const width = this.headWidth(y);
        for (let col = 0; col < 105; col++) {
          const x = (col / 104 * 2 - 1) * width;
          if (this.inEye(x,y) || this.inMouth(x,y)) continue;
          const z = this.depth(x,y);
          const nx = (z-this.depth(x+.008,y))/.008;
          const ny = (z-this.depth(x,y+.008))/.008;
          const light = clamp((nx*.36-ny*.18+.7)/Math.sqrt(1+nx*nx+ny*ny),.04,1);
          const cheek = gaussian(x,y,-.32,.15,.24,.21)+gaussian(x,y,.32,.15,.24,.21);
          const aged = 1-.5*gaussian(x,y,0,-.40,.46,.016)-.34*gaussian(x,y,0,-.49,.39,.014);
          const v=this.vertex(x,y,z);
          ctx.globalAlpha=(.07+light*.62+cheek*.07)*aged*intensity;
          const size=clamp(this.scale*.0055,1,2.3);
          ctx.fillRect(v[0],v[1],size*.75,size*.55);
        }
      }

      const blinkPhase = time % 6.1;
      const blink = still ? 1 : blinkPhase > 5.88 ? Math.max(.04, Math.abs(blinkPhase - 5.99) / .11) : 1;
      for (const side of [-1, 1]) {
        const cx = side * .25, cy = -.18;
        const top = [], bottom = [];
        for (let i = 0; i <= 16; i++) {
          const a = i / 16, x = cx + (a - .5) * .32;
          top.push([x, cy - Math.sin(a * Math.PI) * .035 * blink]);
          bottom.push([x, cy + Math.sin(a * Math.PI) * .025 * blink]);
        }
        this.path(top, .75 * intensity, 2.2);
        this.path(bottom, .56 * intensity, 1);
        if (blink > .25) {
          const pupilX = cx + this.look.x * .015;
          const pupil = this.vertex(pupilX, cy, this.depth(pupilX, cy) + .008);
          ctx.globalAlpha = .85 * intensity;
          ctx.fillRect(pupil[0] - 2.1, pupil[1] - 3.1 * blink, 4.2, 6.2 * blink);
          this.path([[cx - .043, cy - .032 * blink], [cx - .043, cy + .03 * blink]], .38 * intensity, .8);
          this.path([[cx + .043, cy - .032 * blink], [cx + .043, cy + .03 * blink]], .38 * intensity, .8);
        }
        const browLift = this.state === 'listening' ? -.025 : this.state === 'thinking' ? side * .012 : 0;
        this.path([[side * .10, -.33 + browLift], [side * .22, -.36 + browLift], [side * .37, -.32 + browLift]], .8 * intensity, 4);
        // Ears and temple mounting contours.
        this.path([[side * .56, -.26, .07], [side * .635, -.22, .015], [side * .62, .11, .015], [side * .54, .21, .08]], .35 * intensity, 1);
        this.path([[side * .57, -.12, .08], [side * .59, -.06, .08], [side * .56, .07, .08]], .3 * intensity, .8);
      }
      this.path([[-.055, -.21], [-.075, .09], [-.135, .23], [-.065, .27], [0, .25], [.065, .27], [.135, .23], [.075, .09]], .58 * intensity, 1.05);
      this.path([[-.105, .255], [-.065, .23], [-.025, .26]], .45 * intensity, 1);
      this.path([[.105, .255], [.065, .23], [.025, .26]], .45 * intensity, 1);

      const upper = [], lower = [];
      for (let i = 0; i <= 22; i++) {
        const a = i / 22, x = (a - .5) * .48;
        const curve = Math.sin(a * Math.PI);
        const cupid = -.015 * Math.cos((a - .5) * Math.PI * 4) * curve;
        upper.push([x, .455 - curve * .020 + cupid - this.mouth * curve * .035]);
        lower.push([x, .455 + curve * (.025 + this.mouth * .13)]);
      }
      this.path(upper, .86 * intensity, 2.3);
      this.path(lower, .68 * intensity, 2);
      this.path([[-.11, .67], [0, .70], [.11, .67]], .24 * intensity, .9);

      // Neck, collar and clipped shoulders ground the head in its display.
      this.path([[-.22, .87, .04], [-.23, 1.04, -.06], [-.65, 1.16, -.12], [-.95, 1.38, -.20]], .35 * intensity, 1);
      this.path([[.22, .87, .04], [.23, 1.04, -.06], [.65, 1.16, -.12], [.95, 1.38, -.20]], .35 * intensity, 1);
      this.path([[-.23, 1.04, -.06], [0, 1.18, -.03], [.23, 1.04, -.06]], .28 * intensity, .9);
      this.path([[-.65, 1.16, -.12], [0, 1.34, -.06], [.65, 1.16, -.12]], .17 * intensity, .75);
      // Sparse horizontal dropout and brow creases belong to the transmission.
      this.path([[-.35,-.45],[-.15,-.47],[.1,-.46],[.32,-.44]],.22*intensity,.8);
      this.path([[-.38,.32],[-.34,.48],[-.29,.58]],.18*intensity,1);
      this.path([[.38,.32],[.34,.48],[.29,.58]],.18*intensity,1);
      ctx.globalAlpha = 1;

      // Brief moving scan is confined to the portrait rather than the text UI.
      if (!still && !disabled) {
        const sy = (time * 27) % h;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = .035;
        ctx.fillRect(w * .14, sy, w * .72, 2);
      }
      ctx.globalAlpha = 1;
    }

    inEye(x, y) {
      return Math.abs(y + .18) < .043 && Math.abs(Math.abs(x) - .25) < .125;
    }

    inMouth(x, y) {
      return Math.abs(x) < .18 && y > .425 && y < .48 + this.mouth * .15;
    }
  }
  window.RetroFace = RetroFace;
})();
