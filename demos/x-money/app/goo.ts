/**
 * The metaball look, drawn on the GPU. An SVG blur-and-threshold filter gives the same picture,
 * but Safari runs it on the CPU: full screen and every frame that meant about 15 fps on an iPhone.
 * Each pixel here works out how much of a blurred disc it would have seen, then applies the same
 * threshold the colour matrix did.
 */

/** A circle, or an ellipse when `ry` differs from `r`. */
export type Drop = { x: number; y: number; r: number; ry?: number; color: string }

/** The half-disc on the bottom edge, with a tongue that stretches towards `angle`. */
export type Pool = { x: number; y: number; r: number; reach: number; angle: number; color: [number, number, number]; collar: { x: number; y: number; r: number } }

const MAX = 16

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform float uHeight, uDpr, uSigma, uTop;
uniform int uCount;
uniform vec4 uDrops[${MAX}];
uniform vec3 uColors[${MAX}];
uniform vec4 uPool;
uniform float uAngle;
uniform vec3 uPoolColor, uCollar;

// how much of a gaussian-blurred shape covers a point this far outside its edge
float cover(float outside) {
  float z = abs(outside) / (uSigma * 1.41421356);
  float t = 1.0 + z * (0.278393 + z * (0.230389 + z * (0.000972 + z * 0.078108)));
  float half_ = 0.5 / (t * t * t * t);
  return outside > 0.0 ? half_ : 1.0 - half_;
}

float disc(vec2 p, vec4 c) {
  if (c.z <= 0.0 || c.w <= 0.0) return 0.0;
  float size = sqrt(c.z * c.w);
  vec2 q = (p - c.xy) / c.zw;
  // exact for a circle, a close estimate for an ellipse
  float outside = c.z == c.w ? length(p - c.xy) - c.z : length(q) * (length(q) - 1.0) / max(length(q / c.zw), 0.0001);
  // curvature pulls the edge of a blurred disc inwards, and a tiny disc never gets solid
  outside += uSigma * uSigma / (2.0 * max(size, uSigma));
  return min(cover(outside), 1.0 - exp(-size * size / (2.0 * uSigma * uSigma)));
}

vec4 over(vec4 under, vec3 color, float a) { return vec4(color * a, a) + under * (1.0 - a); }

// premultiplied colour after the threshold
vec4 goo(vec4 sum) {
  if (sum.a <= 0.0) return vec4(0.0);
  float a = clamp(24.0 * sum.a - 11.0, 0.0, 1.0);
  return vec4(sum.rgb / sum.a * a, a);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uDpr - vec2(0.0, uTop);
  vec4 back = vec4(0.0);
  if (uPool.z > 0.0) {
    vec2 d = p - uPool.xy;
    float outside;
    if (d.y < 0.0) {
      float a = atan(d.y, d.x);
      float bulge = uPool.w * exp(-pow((a - uAngle) / 0.34, 2.0)) * min(1.0, abs(sin(a)) * 2.5);
      outside = length(d) - uPool.z - bulge;
    } else {
      outside = max(abs(d.x) - uPool.z, d.y - 40.0);
    }
    vec4 sum = over(vec4(0.0), uPoolColor, cover(outside));
    sum = over(sum, uPoolColor, disc(p, uCollar.xyzz));
    back = goo(sum);
  }
  vec4 sum = vec4(0.0);
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uCount) break;
    sum = over(sum, uColors[i], disc(p, uDrops[i]));
  }
  vec4 front = goo(sum);
  gl_FragColor = front + back * (1.0 - front.a);
}
`

let probe: CanvasRenderingContext2D | null = null
const known = new Map<string, [number, number, number]>()

/** Any CSS colour as 0..1 channels. */
export function rgb(color: string): [number, number, number] {
  let value = known.get(color)
  if (!value) {
    probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
    probe.fillStyle = color
    probe.fillRect(0, 0, 1, 1)
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
    value = [r / 255, g / 255, b / 255]
    known.set(color, value)
  }
  return value
}

type Frame = { width: number; height: number; sigma: number; drops: Drop[]; pool?: Pool; /** room above and beside the box for drops that fly out of it */ top?: number; side?: number }

function setup(gl: WebGLRenderingContext) {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    return s
  }
  const program = gl.createProgram()!
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const u = (name: string) => gl.getUniformLocation(program, name)
  return { height: u("uHeight"), dpr: u("uDpr"), sigma: u("uSigma"), top: u("uTop"), count: u("uCount"), drops: u("uDrops"), colors: u("uColors"), pool: u("uPool"), angle: u("uAngle"), poolColor: u("uPoolColor"), collar: u("uCollar") }
}

export function createGoo(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true })
  if (!gl) return { paint: (_: Frame) => {}, release: () => {} }
  let uniforms = setup(gl)
  let last: Frame | null = null
  const places = new Float32Array(MAX * 4)
  const colors = new Float32Array(MAX * 3)

  const paint = (frame: Frame) => {
    const { width, height, sigma, drops, pool, top = 0, side = 0 } = (last = frame)
    // The edge is a pixel soft by design, so two device pixels per point are plenty.
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round((width + side * 2) * dpr)
    const h = Math.round((height + top) * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${width + side * 2}px`
      canvas.style.height = `${height + top}px`
      canvas.style.top = `${-top}px`
      canvas.style.left = `${-side}px`
      gl.viewport(0, 0, w, h)
    }
    const count = Math.min(drops.length, MAX)
    for (let i = 0; i < count; i++) {
      const { x, y, r, ry = r, color } = drops[i]
      places.set([x + side, y, r, ry], i * 4)
      colors.set(rgb(color), i * 3)
    }
    gl.uniform1f(uniforms.height, h)
    gl.uniform1f(uniforms.dpr, dpr)
    gl.uniform1f(uniforms.sigma, sigma)
    gl.uniform1f(uniforms.top, top)
    gl.uniform1i(uniforms.count, count)
    gl.uniform4fv(uniforms.drops, places)
    gl.uniform3fv(uniforms.colors, colors)
    gl.uniform4f(uniforms.pool, pool?.x ?? 0, pool?.y ?? 0, pool?.r ?? 0, pool?.reach ?? 0)
    gl.uniform1f(uniforms.angle, pool?.angle ?? 0)
    gl.uniform3f(uniforms.poolColor, ...(pool?.color ?? [0, 0, 0]))
    gl.uniform3f(uniforms.collar, pool?.collar.x ?? 0, pool?.collar.y ?? 0, pool?.collar.r ?? 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // A phone may take the context away from a tab left in the background.
  const lost = (e: Event) => e.preventDefault()
  const restored = () => {
    uniforms = setup(gl)
    if (last) paint(last)
  }
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", restored)

  const release = () => {
    canvas.removeEventListener("webglcontextlost", lost)
    canvas.removeEventListener("webglcontextrestored", restored)
    // Browsers only allow a handful of contexts. Strict mode remounts on the same canvas, hence the check.
    window.setTimeout(() => !canvas.isConnected && gl.getExtension("WEBGL_lose_context")?.loseContext())
  }
  return { paint, release }
}
