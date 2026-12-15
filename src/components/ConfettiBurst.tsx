import { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  burstKey: number;
}

interface BurstParticle {
  kind: 'confetti' | 'snowflake';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  alpha: number;
  drag: number;
  gravity: number;
}

const CONFETTI_COLORS = ['#c41e3a', '#166533', '#e2b144', '#dc2626', '#15803d', '#f59e0b'];
const SNOW_COLORS = ['#7aa7d4', '#9ec0e0', '#5b8ec2'];

function drawSnowflake(ctx: CanvasRenderingContext2D, radius: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, radius * 0.16);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(-radius * 0.25, -radius * 0.78);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(radius * 0.25, -radius * 0.78);
    ctx.stroke();
    ctx.restore();
  }
}

export function ConfettiBurst({ burstKey }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey <= 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const total = 125;
    const particles: BurstParticle[] = [];

    const origins = [
      { x: w * 0.5, y: h * 0.48, angleMin: -Math.PI * 0.92, angleMax: -Math.PI * 0.08, speedBase: 9.8 },
      { x: w * 0.16, y: h * 0.72, angleMin: -Math.PI * 0.45, angleMax: -Math.PI * 0.18, speedBase: 11.8 },
      { x: w * 0.84, y: h * 0.72, angleMin: -Math.PI * 0.82, angleMax: -Math.PI * 0.55, speedBase: 11.8 },
    ];

    for (let i = 0; i < total; i++) {
      const origin = origins[i % origins.length];
      const angle =
        origin.angleMin + Math.random() * (origin.angleMax - origin.angleMin);
      const speed = origin.speedBase * (0.55 + Math.random() * 0.85);
      const isSnowflake = i % 3 === 0;

      particles.push({
        kind: isSnowflake ? 'snowflake' : 'confetti',
        x: origin.x + (Math.random() - 0.5) * 40,
        y: origin.y + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        size: isSnowflake ? 6 + Math.random() * 6 : 6 + Math.random() * 5,
        color: isSnowflake
          ? SNOW_COLORS[i % SNOW_COLORS.length]
          : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.12,
        alpha: 1,
        drag: isSnowflake ? 0.985 : 0.98,
        gravity: isSnowflake ? 0.12 : 0.24,
      });
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const frame = (now: number) => {
      const dtScale = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;
      const ageMs = now - startTime;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let activeCount = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0.01) continue;

        p.vx *= Math.pow(p.drag, dtScale);
        p.vy = p.vy * Math.pow(p.drag, dtScale) + p.gravity * dtScale;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.rotation += p.rotSpeed * dtScale;
        p.tilt += p.tiltSpeed * dtScale;

        if (ageMs > 2200) {
          p.alpha = Math.max(0, p.alpha - 0.018 * dtScale);
        }
        if (p.y > window.innerHeight + 30) {
          p.alpha = 0;
          continue;
        }

        activeCount += 1;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'snowflake') {
          drawSnowflake(ctx, p.size, p.color);
        } else {
          const scaleY = Math.cos(p.tilt);
          ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.3, p.size * 1.1, p.size * 0.6);
        }

        ctx.restore();
      }

      if (activeCount > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
}
