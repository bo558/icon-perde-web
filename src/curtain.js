// Üst yarısı renk, alt yarısı alfa olan videoyu saydam olarak çizer (Safari dahil çalışır).
const VS = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `precision mediump float;uniform sampler2D t;varying vec2 v;
void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;
a=smoothstep(.02,.985,a);gl_FragColor=vec4(c*a,a);}`;

export const isPortrait = () => innerWidth / innerHeight < 0.8;

export class CurtainVideo {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = (this.gl = canvas.getContext('webgl', { premultipliedAlpha: true, failIfMajorPerformanceCaveat: true }));
    this.video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
        this.ready = false;
    if (!gl) return; // zayıf cihaz: video hiç indirilmez, sabit görsele geçilir
    this.video.src = `${import.meta.env.BASE_URL}perde/${isPortrait() ? 'dikey' : 'yatay'}.mp4`;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.video.addEventListener('seeked', () => this.draw());
    this.video.addEventListener('loadeddata', () => this.draw());
    this.video.load();
    addEventListener('resize', () => this.draw());
  }

  draw() {
    const { gl, video, canvas } = this;
    if (!gl || video.readyState < 2) return;
    // videonun çözünürlüğünden büyük çizmeye gerek yok
    const dpr = Math.min(devicePixelRatio, 1.5, video.videoWidth / Math.max(1, canvas.clientWidth));
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.ready = true;
  }

  // Baştan sona oynatır. Oynatılamazsa reddeder.
  play(rate = 1) {
    const v = this.video;
    return new Promise((resolve, reject) => {
      if (!this.gl) return reject(new Error('webgl yok'));
      let raf;
      const stall = setTimeout(() => { if (v.currentTime < 0.05) done(new Error('video başlamadı')); }, 3500);
      const done = (err) => {
        live = false;
        if (!v.requestVideoFrameCallback) cancelAnimationFrame(raf);
        clearTimeout(stall);
        v.onended = null;
        err ? reject(err) : resolve();
      };
      const next = v.requestVideoFrameCallback ? (f) => v.requestVideoFrameCallback(f) : requestAnimationFrame;
      let live = true;
      const loop = () => {
        if (!live) return;
        this.draw();
        raf = next(loop);
      };
      v.onended = () => { this.draw(); done(); };
      v.currentTime = 0;
      v.playbackRate = rate;
      v.play().then(loop, done);
      this.abort = () => { v.pause(); done(); };
    });
  }

  // 0 = kapalı, 1 = açık
  seek(p) {
    const v = this.video;
    if (!v.duration || v.seeking) return;
    const t = Math.max(0, Math.min(v.duration - 0.04, p * v.duration));
    if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t;
  }
}
