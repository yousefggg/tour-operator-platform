import { useEffect, useRef } from 'react';

// Procedural triangulated relief. The trail is illustrative, not a GPS track.
export default function Terrain({ seed }: { seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!;
    const { sin, cos, hypot, max, min } = Math;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = innerWidth < 700 ? 44 : 66;
    let angle = -0.5,
      tilt = 0.42,
      held = false,
      lastX = 0,
      lastY = 0,
      frame = 0,
      last = 0,
      visible = false,
      auto = !reduced;
    function elevation(x: number, y: number) {
      const r = hypot(x, y),
        theta = Math.atan2(y, x);
      const crest =
        0.18 * cos(5 * theta + seed + r * 3) + 0.09 * sin(11 * theta - r * 6);
      let z = max(0, 1.08 - r * (1.13 + crest));
      for (let k = 4; k <= 90; k *= 2)
        z +=
          (0.58 / k) * sin(k * x + sin(k * y) + seed) * cos(k * y + sin(k * x));
      return max(0, z * (1 - min(1, r) ** 5)) + 0.015;
    }
    const pts = Array.from({ length: (count + 1) ** 2 }, (_, i) => {
      const x = ((i % (count + 1)) * 2) / count - 1,
        y = (Math.floor(i / (count + 1)) * 2) / count - 1;
      return { x, y, z: elevation(x, y), u: 0, v: 0, depth: 0 };
    });
    type P = (typeof pts)[number];
    const faces: { p: P[]; c: string; d: number }[] = [];
    function face(a: P, b: P, c: P) {
      const z = (a.z + b.z + c.z) / 3;
      if (z < 0.018) return;
      const dx = ((b.z - a.z) * count) / 2,
        dy = ((c.z - a.z) * count) / 2;
      const slope = hypot(dx, dy),
        lit = (0.4 + dx * 0.7 + dy * 0.2) / hypot(1, slope);
      const snow = min(1, max(0, (z - 0.3) * 2.6 + 0.5 - slope * 0.22));
      const l = max(13, min(98, 24 + snow * 36 + lit * 38 + z * 13));
      faces.push({
        p: [a, b, c],
        c:
          'hsl(' +
          (lit > 0.5 ? 31 : 208) +
          ', ' +
          (28 + snow * 14) +
          '%, ' +
          l +
          '%)',
        d: 0,
      });
    }
    for (let i = 0; i < pts.length - count - 1; i++)
      if (i % (count + 1) < count) {
        face(pts[i], pts[i + 1], pts[i + count + 1]);
        face(pts[i + count + 2], pts[i + count + 1], pts[i + 1]);
      }
    function draw() {
      const w = canvas.width,
        h = canvas.height,
        s = min(w * 0.5, h * 0.68);
      const project = (p: P) => {
        p.depth = p.x * sin(angle) + p.y * cos(angle);
        p.u = w * 0.5 + (p.x * cos(angle) - p.y * sin(angle)) * s;
        p.v = h * 0.67 + (p.depth * sin(tilt) - p.z * cos(tilt)) * s;
      };
      pts.forEach(project);
      faces.forEach((f) => {
        f.d = f.p[0].depth + f.p[1].depth + f.p[2].depth;
      });
      faces.sort((a, b) => a.d - b.d);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 0.85;
      for (const { p, c } of faces) {
        ctx.beginPath();
        ctx.moveTo(p[0].u, p[0].v);
        ctx.lineTo(p[1].u, p[1].v);
        ctx.lineTo(p[2].u, p[2].v);
        ctx.closePath();
        ctx.fillStyle = ctx.strokeStyle = c;
        ctx.fill();
        ctx.stroke();
      }
      const route = Array.from({ length: 101 }, (_, i) => {
        const y = (1 - i / 100) * 0.86,
          x = y * (0.22 * sin(y * 18) - 0.19);
        const p = { x, y, z: elevation(x, y) + 0.01, u: 0, v: 0, depth: 0 };
        project(p);
        return p;
      });
      ctx.beginPath();
      route.forEach((p) => ctx.lineTo(p.u, p.v));
      ctx.lineWidth = w * 0.007;
      ctx.strokeStyle = '#062e5180';
      ctx.stroke();
      ctx.strokeStyle = '#ffbc56';
      ctx.lineWidth = w * 0.004;
      ctx.stroke();
      for (const i of [0, 36, 73, 100]) {
        ctx.beginPath();
        ctx.arc(route[i].u, route[i].v, w * 0.009, 0, Math.PI * 2);
        ctx.fillStyle = '#ff9e38';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.stroke();
      }
    }
    function animate(now: number) {
      if (!visible || !auto) return;
      if (now - last > 65) {
        last = now;
        angle = 0.05 + 0.52 * sin(now * 0.00032);
        draw();
      }
      frame = requestAnimationFrame(animate);
    }
    const resize = new ResizeObserver(() => {
      canvas.width = min(1200, canvas.clientWidth * 1.6);
      canvas.height =
        (canvas.width * canvas.clientHeight) / max(1, canvas.clientWidth);
      draw();
    });
    resize.observe(canvas);
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(animate);
    });
    observer.observe(canvas);
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      held = true;
      auto = false;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    canvas.onpointermove = (e) => {
      if (held) {
        angle += (e.clientX - lastX) * 0.009;
        tilt = min(0.86, max(0.22, tilt + (e.clientY - lastY) * 0.005));
        lastX = e.clientX;
        lastY = e.clientY;
        draw();
      }
    };
    canvas.onlostpointercapture = () => {
      held = false;
    };
    canvas.onkeydown = (e) => {
      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        auto = false;
        angle += e.key === 'ArrowRight' ? 0.2 : -0.2;
        draw();
      }
    };
    return () => {
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [seed]);
  return (
    <div className="landscape">
      <canvas
        tabIndex={0}
        aria-label="Иллюстрация горы. Вращайте мышью или стрелками"
        ref={ref}
      />
      <small>Схема подъёма · Потяните для вращения</small>
    </div>
  );
}
