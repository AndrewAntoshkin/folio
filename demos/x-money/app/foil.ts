// A holographic pouch in WebGL: the body never moves, the torn edge bends and falls.

type Rgb = [number, number, number]

/** A tinted foil; leave it out for the plain holographic one. */
export type Skin = { tint: number; a: Rgb; b: Rgb; c: Rgb; gloss: number }

const HOLO: Skin = { tint: 0, a: [1, 1, 1], b: [1, 1, 1], c: [1, 1, 1], gloss: 1 }

export type FoilFrame = {
  skin?: Skin
  /** pouch position inside the canvas, CSS px */
  x: number
  y: number
  w: number
  h: number
  /** how far along the edge the tear has travelled, CSS px */
  front: number
  /** how steeply the loose flap lifts, radians */
  lift: number
  /** seconds since the strip came off, or 0 */
  fall: number
  /** light direction, both -1..1 */
  light: [number, number]
  time: number
}

export const TEAR = 56

const VERTEX = `
attribute vec2 a_pos;
attribute vec2 a_uv;
attribute vec2 a_shade;
uniform vec2 u_view;
varying vec2 v_uv;
varying vec2 v_shade;
void main() {
  v_uv = a_uv;
  v_shade = a_shade;
  vec2 clip = a_pos / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const FRAGMENT = `
precision highp float;
uniform sampler2D u_ink;
uniform vec2 u_size;
uniform float u_front, u_tear, u_part, u_alpha, u_time, u_px;
uniform vec2 u_light;
uniform vec3 u_a, u_b, u_c;
uniform float u_tint, u_gloss;
varying vec2 v_uv;
varying vec2 v_shade; // x: facing (negative shows the underside), y: brightness

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(float x) { float i = floor(x); return mix(hash(vec2(i, 1.0)), hash(vec2(i + 1.0, 1.0)), fract(x)); }

void main() {
  vec2 uv = v_uv;
  float edge = u_tear + (noise(uv.x * 0.2) - 0.5) * 6.0 + (noise(uv.x * 0.85) - 0.5) * 2.6;
  bool torn = uv.x < u_front;
  if (u_part < 0.5 && torn && uv.y < edge) discard;
  if (u_part > 0.5 && uv.y > edge) discard;

  vec2 half_ = u_size * 0.5;
  vec2 q = abs(uv - half_) - half_ + 22.0;
  float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 22.0;
  sdf = max(sdf, 6.0 - length(uv - vec2(0.0, u_tear))); // the notch you start from
  float a = clamp(0.5 - sdf * u_px, 0.0, 1.0) * u_alpha;
  if (u_part > 1.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, a * 0.28); return; }

  vec2 p = uv / u_size;
  float band = p.x * 0.75 + p.y * 1.05 + u_light.x * 0.6 + u_light.y * 0.4
             + 0.13 * sin(p.y * 8.0 + p.x * 3.0 + u_light.x * 2.5)
             + 0.09 * sin(p.x * 11.0 - p.y * 5.0 - u_light.y * 3.0);
  vec3 iris = 0.5 + 0.5 * cos(6.28318 * (band + vec3(0.0, 0.33, 0.67)));
  vec3 silver = mix(vec3(0.80, 0.83, 0.90), vec3(0.94, 0.92, 0.96), p.y);
  vec3 col = mix(silver, iris * 0.62 + 0.38, 0.56);

  // three colours taking turns across the foil, with a brushed-metal ripple
  vec3 w = 0.5 + 0.5 * cos(6.28318 * (band * 0.85 - vec3(0.0, 0.333, 0.667)));
  w *= w;
  vec3 tint = (u_a * w.x + u_b * w.y + u_c * w.z) / (w.x + w.y + w.z);
  tint *= 0.93 + 0.14 * sin(band * 10.0);
  col = mix(col, tint, u_tint);

  // diffraction grooves around the mark
  vec2 c = uv - u_size * vec2(0.5, 0.5);
  float rings = sin(length(c) * 1.25 - u_light.x * 7.0 - u_light.y * 5.0);
  float rays = pow(abs(sin(atan(c.y, c.x) * 3.0 + u_light.x * 3.0 + u_light.y * 2.0)), 6.0);
  col += rings * 0.028 + rays * (iris - 0.45) * mix(0.22, 0.08, u_tint);

  // glitter that catches as the light turns
  vec2 cell = floor(uv / 2.2);
  float h = hash(cell);
  float spark = pow(max(0.0, sin(h * 41.0 + u_light.x * 11.0 + u_light.y * 9.0 + u_time * 0.5)), 30.0);
  col += spark * step(0.84, h) * 0.55 * u_gloss;

  float sweep = (p.x * 0.85 + p.y * 0.45 - 0.66 - u_light.x * 0.75) * 4.6;
  col += exp(-sweep * sweep) * 0.3 * u_gloss;

  if (v_shade.x < 0.0) {
    col = mix(vec3(0.60, 0.62, 0.68), vec3(0.88, 0.89, 0.93), p.x * 0.6 + 0.2 + u_light.x * 0.2);
    col += (iris - 0.5) * 0.08 + (hash(floor(uv)) - 0.5) * 0.05;
  } else {
    vec4 ink = texture2D(u_ink, p);
    // only the dark print picks up a sheen; the photo stays true
    float dark = 1.0 - step(0.2, max(ink.r, ink.g));
    col = col * (1.0 - ink.a) + ink.rgb + iris * 0.2 * ink.a * dark;
  }

  col += smoothstep(-2.2, -0.4, sdf) * 0.22;
  if (!torn && u_part < 0.5) {
    if (abs(uv.y - u_tear) < 0.9 && fract(uv.x / 10.0) < 0.55) col *= 0.55;
    if (abs(uv.y - u_tear - 1.8) < 0.8) col += 0.12;
  }
  col *= v_shade.y;
  // the white fibre core of a torn edge
  if (torn && abs(uv.y - edge) < 1.5) col = mix(col, vec3(1.0), 0.85);

  gl_FragColor = vec4(min(col, 1.0) * a, a);
}`

const COLUMNS = 72
const ROWS = 4
const STRIDE = 6 // pos, uv, shade

export function createFoil(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader))
      return null
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  ;(["a_pos", "a_uv", "a_shade"] as const).forEach((name, i) => {
    const at = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, STRIDE * 4, i * 8)
  })
  const u = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = { view: u("u_view"), size: u("u_size"), front: u("u_front"), tear: u("u_tear"), part: u("u_part"), alpha: u("u_alpha"), time: u("u_time"), px: u("u_px"), light: u("u_light"), a: u("u_a"), b: u("u_b"), c: u("u_c"), tint: u("u_tint"), gloss: u("u_gloss") }

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const body = new Float32Array(4 * STRIDE)
  const flap = new Float32Array(COLUMNS * ROWS * 6 * STRIDE)
  const grid = new Float32Array((COLUMNS + 1) * (ROWS + 1) * STRIDE)

  // The torn part keeps its length: walk back from the tear, turning as we go.
  const bend = (f: FoilFrame) => {
    const step = f.front / COLUMNS
    let px = f.front
    let py = TEAR
    for (let i = 0; i <= COLUMNS; i++) {
      const s = i * step
      const angle = f.lift * (1 - Math.exp(-s / 30)) + s * 0.0022
      const t = Math.min(1, s / 260)
      const twist = 1.85 * t * t * (3 - 2 * t)
      const face = Math.cos(twist)
      const nx = Math.sin(angle)
      const ny = -Math.cos(angle)
      for (let j = 0; j <= ROWS; j++) {
        const v = -5 + ((TEAR + 5) * j) / ROWS // height above the tear line
        const across = TEAR / 2 + (v - TEAR / 2) * face
        const light = 1 - 0.22 * Math.sin(twist) * (j / ROWS) + 0.06 * Math.sin(angle)
        grid.set([px + nx * across, py + ny * across, f.front - s, TEAR - v, face, light], (i * (ROWS + 1) + j) * STRIDE)
      }
      px -= Math.cos(angle) * step
      py -= Math.sin(angle) * step
    }
  }

  const emit = (f: FoilFrame, dx: number, dy: number) => {
    // once it is off, the whole strip tumbles around its middle
    const turn = f.fall * 2.4
    const cos = Math.cos(turn)
    const sin = Math.sin(turn)
    const cx = f.front / 2
    const cy = TEAR / 2 - 30
    const moveX = f.x + f.fall * 170
    const moveY = f.y - f.fall * 210 + f.fall * f.fall * 620
    let n = 0
    for (let i = 0; i < COLUMNS; i++) {
      for (let j = 0; j < ROWS; j++) {
        const a = i * (ROWS + 1) + j
        const b = a + ROWS + 1
        for (const index of [a, b, a + 1, a + 1, b, b + 1]) {
          const o = index * STRIDE
          // a shadow only separates where the flap has left the surface
          const raised = Math.min(1, ((Math.floor(index / (ROWS + 1)) / COLUMNS) * f.front) / 90)
          const x = grid[o] - cx
          const y = grid[o + 1] - cy
          flap.set(grid.subarray(o, o + STRIDE), n)
          flap[n] = cx + x * cos - y * sin + moveX + dx * raised
          flap[n + 1] = cy + x * sin + y * cos + moveY + dy * raised
          n += STRIDE
        }
      }
    }
  }

  return {
    /** Frees the context once the canvas has really left the page. */
    release() {
      window.setTimeout(() => !canvas.isConnected && gl.getExtension("WEBGL_lose_context")?.loseContext())
    },
    ink(source: HTMLCanvasElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    },
    draw(f: FoilFrame) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uniforms.view, width, height)
      gl.uniform2f(uniforms.size, f.w, f.h)
      gl.uniform2f(uniforms.light, f.light[0], f.light[1])
      gl.uniform1f(uniforms.front, f.front)
      gl.uniform1f(uniforms.tear, TEAR)
      gl.uniform1f(uniforms.time, f.time)
      gl.uniform1f(uniforms.px, dpr)
      const skin = f.skin ?? HOLO
      gl.uniform3fv(uniforms.a, skin.a)
      gl.uniform3fv(uniforms.b, skin.b)
      gl.uniform3fv(uniforms.c, skin.c)
      gl.uniform1f(uniforms.tint, skin.tint)
      gl.uniform1f(uniforms.gloss, skin.gloss)

      ;[[0, 0], [f.w, 0], [0, f.h], [f.w, f.h]].forEach(([x, y], i) => body.set([f.x + x, f.y + y, x, y, 1, 1], i * STRIDE))
      gl.uniform1f(uniforms.part, 0)
      gl.uniform1f(uniforms.alpha, 1)
      gl.bufferData(gl.ARRAY_BUFFER, body, gl.DYNAMIC_DRAW)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      const alpha = 1 - Math.min(1, Math.max(0, (f.fall - 0.3) / 0.45))
      if (f.front < 1 || alpha <= 0) return
      bend(f)
      gl.uniform1f(uniforms.alpha, alpha)
      for (const [part, dx, dy] of [[2, 5, 11], [1, 0, 0]]) {
        emit(f, dx, dy)
        gl.uniform1f(uniforms.part, part)
        gl.bufferData(gl.ARRAY_BUFFER, flap, gl.DYNAMIC_DRAW)
        gl.drawArrays(gl.TRIANGLES, 0, flap.length / STRIDE)
      }
    },
  }
}
