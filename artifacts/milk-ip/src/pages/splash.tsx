import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Award, BookOpen, Info, Lightbulb, Lock, Shapes, ShieldCheck } from 'lucide-react';

const PILLARS = [
  { label: 'العلامات التجارية', icon: Award },
  { label: 'براءات الاختراع', icon: Lightbulb },
  { label: 'حقوق المؤلف', icon: BookOpen },
  { label: 'التصميمات الصناعية', icon: Shapes },
  { label: 'الأسرار التجارية', icon: Lock },
];

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  gold: boolean;
}

function GeometricConstellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: width * 0.5, y: height * 0.45, active: false };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 24 : 42;
    const nodes: NodePt[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      r: i % 5 === 0 ? 2.4 : 1.5,
      gold: i % 3 === 0,
    }));

    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural grid arcs centered softly behind the focal area
      const cx = width * 0.5;
      const cy = height * 0.46;
      const baseR = Math.min(width, height) * 0.22;
      ctx.save();
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * i * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = i === 2 ? 'rgba(197, 164, 109, 0.08)' : 'rgba(245, 243, 238, 0.035)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      const maxDist = width < 640 ? 115 : 155;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;

        // Subtle attraction toward cursor
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180 && dist > 1) {
            n.x += (dx / dist) * 0.14;
            n.y += (dy / dist) * 0.14;
          }
        }
      }

      // Draw connecting lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.18;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.gold || b.gold
                ? `rgba(197, 164, 109, ${alpha})`
                : `rgba(143, 173, 160, ${alpha * 0.85})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const a = nodes[i];
          const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pDist < 170) {
            const alpha = (1 - pDist / 170) * 0.28;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(197, 164, 109, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.gold ? 'rgba(197, 164, 109, 0.55)' : 'rgba(245, 243, 238, 0.28)';
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}

export default function SplashPage() {
  const [, navigate] = useLocation();
  const [entering, setEntering] = useState(false);

  function handleEnter() {
    if (entering) return;
    setEntering(true);
    window.setTimeout(() => {
      navigate('/dashboard');
    }, 380);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={entering ? { opacity: 0, scale: 1.03, filter: 'blur(6px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: entering ? 0.36 : 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#172B28] text-[#F5F3EE]"
      >
        {/* Interactive geometric constellation canvas */}
        <GeometricConstellation />

        {/* Soft ambient golden radial illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(60% 45% at 50% 40%, rgba(197, 164, 109, 0.14) 0%, rgba(53, 73, 67, 0.12) 42%, rgba(23, 43, 40, 0) 76%)',
          }}
        />

        {/* Subtle fine architectural corner hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-4 z-0 rounded-[28px] border border-[#C5A46D]/[0.12] md:inset-7"
        />

        {/* Top navigation bar */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 pt-6 md:px-10 md:pt-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/25 bg-[#F5F3EE]/[0.04] px-3 py-1.5 text-[11px] text-[#F5F3EE]/80 backdrop-blur-md sm:px-3.5 sm:text-xs">
            <ShieldCheck className="size-3.5 shrink-0 text-[#C5A46D]" />
            <span>نموذج تطبيقي تفاعلي · إدارة الملكية الفكرية</span>
          </div>

          <Link
            href="/about"
            data-testid="link-splash-about"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#F5F3EE]/15 bg-[#F5F3EE]/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#F5F3EE]/85 backdrop-blur-md transition-all duration-300 hover:border-[#C5A46D]/50 hover:bg-[#C5A46D]/10 hover:text-[#F5F3EE]"
          >
            <Info className="size-3.5 text-[#C5A46D]" />
            <span>عن مِلك</span>
          </Link>
        </motion.header>

        {/* Center hero focal content */}
        <main className="relative z-10 mx-auto flex flex-1 w-full max-w-4xl flex-col items-center justify-center px-6 py-6 text-center md:px-10 md:py-8">
          {/* Animated emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-6 flex flex-col items-center md:mb-7"
          >
            <div className="relative grid size-20 place-items-center md:size-24">
              {/* Outer slow-rotating geometric ring */}
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
                viewBox="0 0 120 120"
                className="pointer-events-none absolute inset-0 size-full"
                fill="none"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  stroke="#C5A46D"
                  strokeOpacity="0.28"
                  strokeWidth="0.9"
                  strokeDasharray="3 5"
                />
                <circle cx="60" cy="4" r="2.2" fill="#C5A46D" fillOpacity="0.85" />
                <circle cx="60" cy="116" r="1.8" fill="#C5A46D" fillOpacity="0.5" />
              </motion.svg>

              {/* Rotated diamond inner frame */}
              <div className="pointer-events-none absolute inset-2.5 rotate-45 rounded-2xl border border-[#C5A46D]/30 bg-[#C5A46D]/[0.05] backdrop-blur-sm" />

              {/* Core glass monogram */}
              <div className="relative grid size-14 place-items-center rounded-2xl border border-[#C5A46D]/60 bg-[#172B28]/85 shadow-[0_0_40px_rgba(197,164,109,0.22)] backdrop-blur-md md:size-16">
                <span className="text-2xl font-bold leading-none text-[#C5A46D] md:text-3xl">م</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-l from-[#C5A46D]/70 to-transparent" />
              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-semibold tracking-tight text-[#F5F3EE] md:text-2xl">مِلك</span>
                <span className="text-[11px] font-medium tracking-[0.4em] text-[#C5A46D]" dir="ltr">
                  MILK
                </span>
              </div>
              <span className="h-px w-8 bg-gradient-to-r from-[#C5A46D]/70 to-transparent" />
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl text-3xl font-semibold leading-[1.35] tracking-tight text-[#F5F3EE] sm:text-4xl md:text-5xl"
          >
            كل حقّ له قيمة،{' '}
            <span className="text-[#C5A46D]">وكل قيمة تستحق الحماية.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F5F3EE]/75 sm:text-base md:text-lg"
          >
            منصة ذكية لإدارة ومتابعة حقوق الملكية الفكرية، تجمع الحقوق والمستندات والمواعيد والإجراءات في مساحة واحدة.
          </motion.p>

          {/* Primary Golden CTA */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-8"
          >
            <button
              type="button"
              data-testid="button-discover-milk"
              onClick={handleEnter}
              disabled={entering}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-[#C5A46D] px-8 py-3.5 text-base font-semibold text-[#172B28] shadow-[0_14px_38px_-10px_rgba(197,164,109,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d2b37d] hover:shadow-[0_18px_46px_-10px_rgba(197,164,109,0.7)] active:translate-y-0 disabled:opacity-80"
            >
              <span>اكتشف مِلك</span>
              <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </button>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#F5F3EE]/20 bg-[#F5F3EE]/[0.05] px-6 py-3.5 text-sm font-medium text-[#F5F3EE]/90 backdrop-blur-md transition-all duration-300 hover:border-[#C5A46D]/50 hover:bg-[#F5F3EE]/[0.09]"
            >
              <span>تعرّف على فكرة المشروع</span>
            </Link>
          </motion.div>
        </main>

        {/* Bottom refined IP domains glass strip */}
        <motion.footer
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto w-full max-w-5xl px-5 pb-6 md:px-10 md:pb-8"
        >
          <div className="rounded-2xl border border-[#F5F3EE]/[0.09] bg-[#F5F3EE]/[0.035] px-4 py-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
              {PILLARS.map((p) => (
                <div key={p.label} className="flex items-center gap-2 text-xs text-[#F5F3EE]/70">
                  <p.icon className="size-3.5 text-[#C5A46D]/85" />
                  <span>{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.footer>
      </motion.div>
    </AnimatePresence>
  );
}
