import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Code2,
  FilePlus2,
  FileStack,
  FolderGit2,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Lock,
  Menu,
  Paperclip,
  Shapes,
  ShieldCheck,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SECTIONS = [
  { id: 'hero', label: 'الرئيسية' },
  { id: 'why', label: 'لماذا مِلك' },
  { id: 'philosophy', label: 'الفلسفة' },
  { id: 'domains', label: 'المجالات' },
  { id: 'workflow', label: 'كيف يعمل' },
  { id: 'platform', label: 'المنصة' },
  { id: 'about-project', label: 'عن المشروع' },
] as const;

const DOMAINS = [
  {
    key: 'trademark',
    title: 'العلامات التجارية',
    icon: Award,
    desc: 'إدارة العلامات اللفظية والتصويرية والمركبة، وفئات نيس، وتواريخ التجديد والاعتراضات.',
    meta: 'فئات نيس · نوع العلامة · التجديد',
  },
  {
    key: 'patent',
    title: 'براءات الاختراع',
    icon: Lightbulb,
    desc: 'توثيق طلبات البراءات، وبيانات المخترعين، والمجال التقني، وأرقام النشر، ومواعيد الفحص.',
    meta: 'المخترع · المجال التقني · رقم النشر',
  },
  {
    key: 'copyright',
    title: 'حقوق المؤلف',
    icon: BookOpen,
    desc: 'حفظ بيانات المصنفات الأدبية والفنية والبرمجية، والمؤلفين، وإقرارات التنازل والترخيص.',
    meta: 'نوع المصنف · المؤلف · التراخيص',
  },
  {
    key: 'industrial_design',
    title: 'التصميمات الصناعية',
    icon: Shapes,
    desc: 'متابعة التصميمات الصناعية، وتصنيف لوكارنو، والمصممين، ومدد الحماية وتواريخ الانتهاء.',
    meta: 'تصنيف لوكارنو · المصمم · الحماية',
  },
  {
    key: 'trade_secret',
    title: 'الأسرار التجارية',
    icon: Lock,
    desc: 'تنظيم السجلات الداخلية للأسرار التجارية، ومستويات السرية، والإدارات المسؤولة، ومراجع عدم الإفصاح.',
    meta: 'مستوى السرية · الإدارة · NDA',
  },
];

const PHILOSOPHY_STAGES = [
  {
    num: '01',
    title: 'تسجيل الحق',
    desc: 'إنشاء ملف منظم لكل أصل من أصول الملكية الفكرية ببياناته الأساسية والتخصصية حسب نوع الحماية.',
    icon: FilePlus2,
  },
  {
    num: '02',
    title: 'إدارة التفاصيل',
    desc: 'ربط بيانات الحق بمستنداته الرسمية وسجل إجراءاته القانونية ضمن خط زمني واضح ومتكامل.',
    icon: Paperclip,
  },
  {
    num: '03',
    title: 'متابعة الالتزامات',
    desc: 'متابعة المواعيد والتنبيهات وإجراءات التجديد والمهل القادمة مع مراجعة يدوية دقيقة لكل تاريخ.',
    icon: CalendarClock,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'إنشاء ملف الحق',
    desc: 'تحديد نوع الحق وإدخال بيانات الإيداع والتسجيل والحقول التخصصية المرتبطة به.',
    icon: FilePlus2,
  },
  {
    step: '02',
    title: 'إضافة المستندات والإجراءات',
    desc: 'إرفاق الشهادات والوكالات والمراسلات وتوثيق كل إجراء قانوني في سجل الحق.',
    icon: FileStack,
  },
  {
    step: '03',
    title: 'تسجيل المواعيد',
    desc: 'إدخال مهل التجديد والاعتراضات والمتابعة ومراجعتها يدويًا لضبط الالتزامات.',
    icon: CalendarClock,
  },
  {
    step: '04',
    title: 'متابعة حالة الحق',
    desc: 'مراقبة المحفظة عبر لوحة التحكم والتقارير التفاعلية والبحث الفوري والتنبيهات.',
    icon: CheckCircle2,
  },
];

const BASE = import.meta.env.BASE_URL;

const PREVIEWS = [
  {
    id: 'dashboard',
    label: 'لوحة التحكم',
    icon: LayoutDashboard,
    src: `${BASE}screenshots/dashboard.jpg`,
    caption: 'نظرة تنفيذية فورية على إجمالي الحقوق، وتوزيع المحفظة، والمواعيد القادمة، وآخر الأنشطة.',
  },
  {
    id: 'rights',
    label: 'محفظة الحقوق',
    icon: Briefcase,
    src: `${BASE}screenshots/rights.jpg`,
    caption: 'جدول احترافي وعرض بطاقات مع بحث فوري وتصفية حسب النوع والحالة وإدارة كاملة لكل حق.',
  },
  {
    id: 'deadlines',
    label: 'المواعيد والتنبيهات',
    icon: CalendarClock,
    src: `${BASE}screenshots/deadlines.jpg`,
    caption: 'تنظيم المواعيد القادمة والمتأخرة وإجراءات التجديد والمهل القانونية مع حالة مراجعة واضحة.',
  },
  {
    id: 'reports',
    label: 'التقارير والتحليلات',
    icon: BarChart3,
    src: `${BASE}screenshots/reports.jpg`,
    caption: 'رسوم بيانية تفاعلية لتحليل المحفظة حسب النوع والحالة وسنوات الانتهاء مع تصدير CSV والطباعة.',
  },
];

const TECH_STACK = [
  { name: 'React & TypeScript', desc: 'بناء واجهة تفاعلية حديثة وآمنة الأنواع.' },
  { name: 'Vite', desc: 'تطوير وبناء سريع وعالي الكفاءة.' },
  { name: 'Tailwind CSS', desc: 'هوية بصرية متسقة مع دعم كامل للغة العربية (RTL).' },
  { name: 'Framer Motion', desc: 'انتقالات سلسة وظهور تحريري متدرج للأقسام.' },
  { name: 'Recharts', desc: 'رسوم بيانية تفاعلية للوحة التحكم والتقارير.' },
  { name: 'Wouter & Lucide Icons', desc: 'توجيه خفيف بين الصفحات وأيقونات متناسقة.' },
  { name: 'localStorage', desc: 'تخزين محلي فوري للبيانات التجريبية داخل المتصفح.' },
];

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  gold: boolean;
}

function HeroConstellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: width * 0.5, y: height * 0.45, active: false };

    const resize = () => {
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 22 : 40;
    const nodes: NodePt[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: i % 5 === 0 ? 2.2 : 1.4,
      gold: i % 3 === 0,
    }));

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= height;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.46;
      const baseR = Math.min(width, height) * 0.22;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * i * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = i === 2 ? 'rgba(197, 164, 109, 0.08)' : 'rgba(245, 243, 238, 0.03)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const maxDist = width < 640 ? 110 : 150;
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16;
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
          if (pDist < 165) {
            const alpha = (1 - pDist / 165) * 0.25;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(197, 164, 109, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.gold ? 'rgba(197, 164, 109, 0.52)' : 'rgba(245, 243, 238, 0.24)';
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

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" />;
}

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function LandingPage() {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activePreview, setActivePreview] = useState<string>('dashboard');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  function scrollToSection(id: string) {
    setMobileMenu(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const currentPreview = PREVIEWS.find((p) => p.id === activePreview) ?? PREVIEWS[0];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F3EE] text-[#172B28]">
      {/* Sticky Institutional Navigation */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-all duration-300',
          scrolled
            ? 'border-b border-[#172B28]/10 bg-[#F5F3EE]/90 text-[#172B28] backdrop-blur-md shadow-[0_8px_30px_-18px_rgba(23,43,40,0.2)]'
            : 'bg-transparent text-[#F5F3EE]',
        )}
      >
        <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-5 md:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="flex items-center gap-3 text-right"
          >
            <span
              className={cn(
                'grid size-9 place-items-center rounded-xl border transition-colors',
                scrolled
                  ? 'border-[#C5A46D]/60 bg-[#172B28] text-[#C5A46D]'
                  : 'border-[#C5A46D]/50 bg-[#C5A46D]/10 text-[#C5A46D]',
              )}
            >
              <span className="text-base font-bold leading-none">م</span>
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold">مِلك</span>
              <span className="block text-[9px] tracking-[0.35em] text-[#C5A46D]" dir="ltr">
                MILK
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-6 lg:flex">
            {SECTIONS.slice(1).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                className={cn(
                  'relative py-1 text-sm transition-colors',
                  activeSection === s.id
                    ? scrolled
                      ? 'font-semibold text-[#172B28]'
                      : 'font-semibold text-[#C5A46D]'
                    : scrolled
                      ? 'text-[#354943] hover:text-[#172B28]'
                      : 'text-[#F5F3EE]/75 hover:text-[#F5F3EE]',
                )}
              >
                {s.label}
                {activeSection === s.id && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C5A46D]" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/app"
              data-testid="link-nav-enter-app"
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-300 sm:text-sm',
                scrolled
                  ? 'bg-[#172B28] text-[#F5F3EE] hover:bg-[#354943]'
                  : 'bg-[#C5A46D] text-[#172B28] hover:bg-[#d3b47e]',
              )}
            >
              <span>ادخل إلى المنصة</span>
              <ArrowLeft className="size-3.5" />
            </Link>
            <button
              type="button"
              aria-label="القائمة"
              data-testid="button-landing-menu"
              onClick={() => setMobileMenu((v) => !v)}
              className={cn(
                'grid size-9 place-items-center rounded-xl border lg:hidden',
                scrolled
                  ? 'border-[#172B28]/15 bg-white text-[#172B28]'
                  : 'border-[#F5F3EE]/20 bg-[#F5F3EE]/5 text-[#F5F3EE]',
              )}
            >
              {mobileMenu ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#C5A46D]/20 bg-[#172B28] text-[#F5F3EE] lg:hidden"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSection(s.id)}
                    className={cn(
                      'rounded-xl px-3.5 py-2.5 text-right text-sm transition',
                      activeSection === s.id
                        ? 'bg-[#354943] font-medium text-[#C5A46D]'
                        : 'text-[#F5F3EE]/80 hover:bg-[#354943]/50',
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Side Diamond Chapter-Progress Rail (Desktop) */}
      <aside
        aria-label="التنقل بين أقسام الصفحة"
        className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3.5 xl:flex"
      >
        {SECTIONS.map((s) => {
          const isActive = activeSection === s.id;
          const onDark = activeSection === 'hero' || activeSection === 'workflow';
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              title={s.label}
              className="group relative flex items-center justify-center p-1"
            >
              <span
                className={cn(
                  'block size-2.5 rotate-45 border transition-all duration-300',
                  isActive
                    ? 'scale-125 border-[#C5A46D] bg-[#C5A46D]'
                    : onDark
                      ? 'border-[#F5F3EE]/40 bg-transparent group-hover:border-[#C5A46D]'
                      : 'border-[#172B28]/35 bg-transparent group-hover:border-[#C5A46D]',
                )}
              />
              <span className="pointer-events-none absolute left-7 whitespace-nowrap rounded-lg bg-[#172B28] px-2.5 py-1 text-[11px] text-[#F5F3EE] opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {s.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* ===================================================================== */}
      {/* 1. HERO SECTION                                                       */}
      {/* ===================================================================== */}
      <section
        id="hero"
        className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#172B28] px-5 pt-24 pb-10 text-[#F5F3EE] md:px-8"
      >
        <HeroConstellation />

        {/* Soft ambient golden light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(58% 46% at 50% 42%, rgba(197, 164, 109, 0.14) 0%, rgba(53, 73, 67, 0.1) 46%, rgba(23, 43, 40, 0) 78%)',
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center py-8 text-center">
          {/* Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-7 flex flex-col items-center"
          >
            <div className="relative grid size-24 place-items-center md:size-28">
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                viewBox="0 0 120 120"
                className="pointer-events-none absolute inset-0 size-full"
                fill="none"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  stroke="#C5A46D"
                  strokeOpacity="0.3"
                  strokeWidth="0.9"
                  strokeDasharray="3 5"
                />
                <circle cx="60" cy="4" r="2.2" fill="#C5A46D" fillOpacity="0.85" />
                <circle cx="60" cy="116" r="1.8" fill="#C5A46D" fillOpacity="0.45" />
              </motion.svg>
              <div className="pointer-events-none absolute inset-3 rotate-45 rounded-2xl border border-[#C5A46D]/30 bg-[#C5A46D]/[0.05] backdrop-blur-sm" />
              <div className="relative grid size-16 place-items-center rounded-2xl border border-[#C5A46D]/60 bg-[#172B28]/85 shadow-[0_0_40px_rgba(197,164,109,0.22)] backdrop-blur-md md:size-[70px]">
                <span className="text-3xl font-bold leading-none text-[#C5A46D] md:text-4xl">م</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-l from-[#C5A46D]/70 to-transparent" />
              <span className="text-xs font-medium text-[#C5A46D]">مِلك · منظومة إدارة الملكية الفكرية</span>
              <span className="h-px w-8 bg-gradient-to-r from-[#C5A46D]/70 to-transparent" />
            </div>
          </motion.div>

          {/* Exact Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl text-3xl font-semibold leading-[1.35] tracking-tight text-[#F5F3EE] sm:text-4xl md:text-5xl lg:text-[54px]"
          >
            الحقوق الفكرية لا تُدار بالتشتت،{' '}
            <span className="text-[#C5A46D]">بل بمنظومة متكاملة.</span>
          </motion.h1>

          {/* Exact Description */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[#F5F3EE]/75 sm:text-lg"
          >
            مِلك، نموذج رقمي لإدارة حقوق الملكية الفكرية، وتنظيم ملفاتها ومتابعة إجراءاتها ومواعيدها في مساحة واحدة.
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <button
              type="button"
              data-testid="button-explore-milk"
              onClick={() => scrollToSection('why')}
              className="group inline-flex items-center gap-3 rounded-2xl bg-[#C5A46D] px-7 py-3.5 text-sm font-semibold text-[#172B28] shadow-[0_14px_38px_-10px_rgba(197,164,109,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d3b47e] sm:px-8 sm:text-base"
            >
              <span>استكشف مِلك</span>
              <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>

            <Link
              href="/app"
              data-testid="link-hero-enter-app"
              className="group inline-flex items-center gap-2.5 rounded-2xl border border-[#F5F3EE]/25 bg-[#F5F3EE]/[0.05] px-7 py-3.5 text-sm font-medium text-[#F5F3EE] backdrop-blur-md transition-all duration-300 hover:border-[#C5A46D]/60 hover:bg-[#F5F3EE]/[0.1] sm:text-base"
            >
              <span>ادخل إلى المنصة</span>
              <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>
          </motion.div>
        </div>

        {/* Bottom subtle scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="relative z-10 mx-auto flex flex-col items-center gap-2 text-[#F5F3EE]/45"
        >
          <span className="text-[11px]">مرّر لاستكشاف القصة</span>
          <span className="block h-7 w-px bg-gradient-to-b from-[#C5A46D]/70 to-transparent" />
        </motion.div>
      </section>

      {/* ===================================================================== */}
      {/* 2. WHY MILK — PROBLEM VS INTEGRATED ARCHITECTURE                      */}
      {/* ===================================================================== */}
      <section id="why" className="relative bg-[#F5F3EE] px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-3xl"
          >
            <p className="text-xs font-semibold tracking-wide text-[#9C8763]">01 · لماذا مِلك؟</p>
            <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#172B28] md:text-4xl">
              كل حق يحمل تفاصيل تستحق أن تبقى مترابطة.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#354943]/85">
              عندما تتسع محفظة الملكية الفكرية، يصبح تتبّع العلامات والبراءات والمصنفات عبر جداول متفرقة ومجلدات منفصلة
              مصدرًا مباشرًا للمخاطر التشغيلية وفوات المهل القانونية.
            </p>
          </motion.div>

          {/* Visual Problem vs Solution Comparison */}
          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            {/* Problem Side: Fragmentation */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-3xl border border-[#172B28]/10 bg-white p-7 md:p-9 lg:col-span-6"
            >
              <div className="flex items-center justify-between border-b border-[#172B28]/10 pb-5">
                <div>
                  <span className="text-[11px] font-medium text-[#9A4033]">التحدي العملي</span>
                  <h3 className="mt-1 text-xl font-semibold text-[#172B28]">إدارة متفرقة بلا رابط موحّد</h3>
                </div>
                <span className="grid size-10 place-items-center rounded-xl bg-[#B5503F]/10 text-[#9A4033]">
                  <FolderGit2 className="size-5" />
                </span>
              </div>

              <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    title: 'تعدد الحقوق وتنوعها',
                    body: 'اختلاف البيانات المطلوبة بين العلامات والبراءات والمصنفات والتصميمات والأسرار التجارية.',
                  },
                  {
                    title: 'تشتت المستندات',
                    body: 'الشهادات والوكالات والمراسلات الرسمية موزّعة بين البريد والمجلدات المحلية.',
                  },
                  {
                    title: 'تراكم المواعيد والمهل',
                    body: 'صعوبة تمييز مهل التجديد والاعتراضات العاجلة قبل فوات موعدها.',
                  },
                  {
                    title: 'انقطاع تتبع الإجراءات',
                    body: 'غياب خط زمني موحّد يربط حالة الحق بكل إجراء قانوني تم اتخاذه عليه.',
                  },
                ].map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-dashed border-[#172B28]/15 bg-[#F5F3EE]/60 p-4"
                  >
                    <span className="num text-[11px] font-semibold text-[#9C8763]">0{idx + 1}</span>
                    <h4 className="mt-1.5 text-sm font-semibold text-[#172B28]">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#354943]/80">{item.body}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Solution Side: Connected Milk Architecture */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="relative overflow-hidden rounded-3xl bg-[#172B28] p-7 text-[#F5F3EE] md:p-9 lg:col-span-6"
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -bottom-16 size-80 opacity-[0.09]"
                viewBox="0 0 200 200"
                fill="none"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <circle key={i} cx="100" cy="100" r={i * 18} stroke="#C5A46D" strokeWidth="0.7" />
                ))}
              </svg>

              <div className="relative flex items-center justify-between border-b border-[#F5F3EE]/12 pb-5">
                <div>
                  <span className="text-[11px] font-medium text-[#C5A46D]">منهجية مِلك</span>
                  <h3 className="mt-1 text-xl font-semibold text-[#F5F3EE]">ملف واحد مترابط لكل حق</h3>
                </div>
                <span className="grid size-10 place-items-center rounded-xl border border-[#C5A46D]/40 bg-[#C5A46D]/10 text-[#C5A46D]">
                  <Layers className="size-5" />
                </span>
              </div>

              <div className="relative mt-7 space-y-3.5">
                {[
                  {
                    label: 'سجل موحّد بحقول تخصصية',
                    detail: 'يتكيّف النموذج تلقائيًا مع كل نوع من الأنواع الخمسة دون حشو أو نقص.',
                  },
                  {
                    label: 'مستندات مربوطة مباشرة بالحق',
                    detail: 'أرشفة منظمة لكل شهادة أو وكالة أو مراسلة مع إمكانية البحث والوصول الفوري.',
                  },
                  {
                    label: 'مواعيد قابلة للإدخال والمراجعة',
                    detail: 'عرض واضح للمواعيد القادمة والمتأخرة وإجراءات التجديد دون افتراضات آلية غير مدققة.',
                  },
                  {
                    label: 'خط زمني وسجل إجراءات حيّ',
                    detail: 'تسلسل زمني واضح يوثّق رحلة الحق من الإيداع وحتى التسجيل والتجديد.',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#F5F3EE]/10 bg-[#354943]/35 p-4 transition-colors hover:border-[#C5A46D]/40"
                  >
                    <span className="mt-1 size-2 shrink-0 rotate-45 bg-[#C5A46D]" />
                    <div>
                      <h4 className="text-sm font-semibold text-[#F5F3EE]">{row.label}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#F5F3EE]/70">{row.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. PHILOSOPHY — 3-STAGE PROGRESSIVE JOURNEY                           */}
      {/* ===================================================================== */}
      <section id="philosophy" className="border-y border-[#172B28]/8 bg-white px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="text-xs font-semibold tracking-wide text-[#9C8763]">02 · فلسفة مِلك</p>
            <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#172B28] md:text-4xl">
              من ملفات متفرقة إلى محفظة حقوق متكاملة.
            </h2>
          </motion.div>

          <div className="relative mt-16 grid gap-6 md:grid-cols-3">
            {/* Golden connecting horizontal line on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-11 right-[16%] left-[16%] hidden h-px bg-gradient-to-l from-[#C5A46D]/25 via-[#C5A46D] to-[#C5A46D]/25 md:block"
            />

            {PHILOSOPHY_STAGES.map((stage, idx) => (
              <motion.div
                key={stage.num}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.1 }}
                className={cn(
                  'group relative rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-24px_rgba(23,43,40,0.22)]',
                  idx === 0 && 'border-[#172B28]/10 bg-[#F5F3EE]/55',
                  idx === 1 && 'border-[#C5A46D]/35 bg-[#F5F3EE]',
                  idx === 2 && 'border-[#172B28] bg-[#172B28] text-[#F5F3EE]',
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      'grid size-12 place-items-center rounded-2xl border transition-transform duration-300 group-hover:scale-105',
                      idx === 2
                        ? 'border-[#C5A46D]/50 bg-[#C5A46D]/15 text-[#C5A46D]'
                        : 'border-[#C5A46D]/40 bg-white text-[#172B28]',
                    )}
                  >
                    <stage.icon className="size-5 stroke-[1.7]" />
                  </span>
                  <span
                    className={cn(
                      'num text-3xl font-semibold',
                      idx === 2 ? 'text-[#C5A46D]/45' : 'text-[#172B28]/15',
                    )}
                  >
                    {stage.num}
                  </span>
                </div>

                <h3
                  className={cn(
                    'mt-7 text-xl font-semibold',
                    idx === 2 ? 'text-[#F5F3EE]' : 'text-[#172B28]',
                  )}
                >
                  {stage.title}
                </h3>
                <p
                  className={cn(
                    'mt-3 text-sm leading-relaxed',
                    idx === 2 ? 'text-[#F5F3EE]/75' : 'text-[#354943]/85',
                  )}
                >
                  {stage.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. FIVE IP DOMAINS                                                    */}
      {/* ===================================================================== */}
      <section id="domains" className="bg-[#F5F3EE] px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#9C8763]">03 · مجالات الملكية الفكرية</p>
              <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#172B28] md:text-4xl">
                خمسة مجالات، في منصة واحدة.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#354943]/80">
              لكل مجال طبيعته القانونية وحقوله الخاصة؛ صُمّم مِلك ليستوعبها جميعًا بسلاسة واتساق.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((d, idx) => (
              <motion.div
                key={d.key}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.06 }}
                className={cn(
                  'group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#172B28]/10 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A46D]/70 hover:shadow-[0_18px_40px_-22px_rgba(23,43,40,0.2)]',
                  idx === 4 && 'sm:col-span-2 lg:col-span-1',
                )}
              >
                <div className="pointer-events-none absolute top-0 right-0 h-1 w-0 bg-[#C5A46D] transition-all duration-300 group-hover:w-full" />
                <div>
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#172B28] text-[#C5A46D] transition-transform duration-300 group-hover:scale-105">
                    <d.icon className="size-5 stroke-[1.7]" />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-[#172B28]">{d.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#354943]/85">{d.desc}</p>
                </div>
                <p className="mt-6 border-t border-[#172B28]/8 pt-4 text-[11px] font-medium text-[#9C8763]">
                  {d.meta}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. HOW MILK WORKS — 4-STEP VISUAL JOURNEY                             */}
      {/* ===================================================================== */}
      <section id="workflow" className="relative overflow-hidden bg-[#172B28] px-5 py-24 text-[#F5F3EE] md:px-8 md:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(50% 45% at 20% 20%, rgba(197, 164, 109, 0.1) 0%, rgba(23, 43, 40, 0) 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold tracking-wide text-[#C5A46D]">04 · كيف يعمل مِلك؟</p>
            <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#F5F3EE] md:text-4xl">
              رحلة استخدام واضحة من أول إيداع حتى المتابعة الدورية.
            </h2>
          </motion.div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((w, idx) => (
              <motion.div
                key={w.step}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.08 }}
                className="group relative rounded-3xl border border-[#F5F3EE]/12 bg-[#354943]/30 p-6 backdrop-blur-sm transition-all duration-300 hover:border-[#C5A46D]/60 hover:bg-[#354943]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl border border-[#C5A46D]/40 bg-[#172B28] text-[#C5A46D]">
                    <w.icon className="size-5 stroke-[1.6]" />
                  </span>
                  <span className="num text-xs font-semibold tracking-widest text-[#C5A46D]">{w.step}</span>
                </div>
                <h3 className="mt-6 text-base font-semibold text-[#F5F3EE]">{w.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F5F3EE]/70">{w.desc}</p>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ArrowLeft
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-3.5 top-1/2 hidden size-4 -translate-y-1/2 text-[#C5A46D]/70 lg:block"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. EXPLORE THE PLATFORM — REAL APP SCREENSHOTS                        */}
      {/* ===================================================================== */}
      <section id="platform" className="bg-[#F5F3EE] px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="text-xs font-semibold tracking-wide text-[#9C8763]">05 · استكشف المنصة</p>
            <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#172B28] md:text-4xl">
              اكتشف مِلك عن قرب.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#354943]/85">
              لقطات حقيقية من واجهة التطبيق الحالي — يمكنك استعراض الصفحات ثم الدخول مباشرة لتجربة كافة الوظائف عمليًا.
            </p>
          </motion.div>

          {/* Interactive Screenshot Tabs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {PREVIEWS.map((p) => {
              const active = p.id === activePreview;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`button-preview-${p.id}`}
                  onClick={() => setActivePreview(p.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                    active
                      ? 'border-[#172B28] bg-[#172B28] text-[#F5F3EE] shadow-sm'
                      : 'border-[#172B28]/12 bg-white text-[#354943] hover:border-[#C5A46D]/70 hover:text-[#172B28]',
                  )}
                >
                  <p.icon className={cn('size-4', active ? 'text-[#C5A46D]' : 'text-[#9C8763]')} />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>

          {/* Real App Browser Frame */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-8 overflow-hidden rounded-3xl border border-[#172B28]/15 bg-[#172B28] p-2 shadow-[0_30px_70px_-30px_rgba(23,43,40,0.45)] sm:p-3"
          >
            <div className="flex items-center justify-between px-3 py-2 text-[#F5F3EE]/60">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#C5A46D]/70" />
                <span className="size-2.5 rounded-full bg-[#F5F3EE]/25" />
                <span className="size-2.5 rounded-full bg-[#F5F3EE]/25" />
              </div>
              <span className="text-[11px] text-[#C5A46D]/90" dir="ltr">
                milk / app / {currentPreview.id}
              </span>
              <span className="text-[11px]">{currentPreview.label}</span>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#F5F3EE]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentPreview.id}
                  src={currentPreview.src}
                  alt={`لقطة حقيقية من شاشة ${currentPreview.label} في تطبيق مِلك`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="block h-auto w-full object-cover"
                />
              </AnimatePresence>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:text-right">
              <p className="text-xs leading-relaxed text-[#F5F3EE]/80 sm:text-sm">{currentPreview.caption}</p>
              <Link
                href="/app"
                data-testid="link-platform-enter-app"
                className="inline-flex shrink-0 items-center gap-2.5 rounded-xl bg-[#C5A46D] px-6 py-3 text-sm font-semibold text-[#172B28] transition hover:bg-[#d3b47e]"
              >
                <span>الدخول إلى المنصة</span>
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. ABOUT THE PROJECT                                                  */}
      {/* ===================================================================== */}
      <section id="about-project" className="border-t border-[#172B28]/8 bg-white px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-12">
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-5"
            >
              <p className="text-xs font-semibold tracking-wide text-[#9C8763]">06 · عن المشروع</p>
              <h2 className="mt-3 text-3xl font-semibold leading-snug text-[#172B28]">
                نموذج تطبيقي مستقل في تقنية القانون.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#354943]/85 md:text-base">
                «مِلك | MILK» هو مشروع تطبيقي مستقل ضمن ملف أعمال مطوّره، يهدف إلى استكشاف توظيف التقنية الحديثة في
                تنظيم وإدارة حقوق الملكية الفكرية وتقديم تجربة استخدام عربية راقية وواضحة.
              </p>

              {/* Disclaimer Callout */}
              <div className="mt-7 rounded-2xl border border-[#C5A46D]/45 bg-[#F5F3EE] p-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-[#172B28] text-[#C5A46D]">
                    <AlertCircle className="size-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#172B28]">تنويه واستقلالية المشروع</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#7D6334]">
                        <ShieldCheck className="size-3" />
                        نموذج أولي
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#354943]">
                      هذا المشروع نموذج أولي مستقل ببيانات تجريبية عامة لأغراض العرض والتجربة، وليس منصة رسمية ولا يتبع
                      للهيئة السعودية للملكية الفكرية أو لأي جهة حكومية.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Actual Tech Stack */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-7"
            >
              <div className="rounded-3xl border border-[#172B28]/10 bg-[#F5F3EE]/60 p-7 md:p-8">
                <div className="flex items-center gap-2.5">
                  <Code2 className="size-5 text-[#9C8763]" />
                  <h3 className="text-lg font-semibold text-[#172B28]">التقنيات المستخدمة فعليًا في البناء</h3>
                </div>
                <p className="mt-1.5 text-xs text-[#354943]/80">
                  التطبيق يعمل بالكامل على الواجهة الأمامية مع حفظ محلي فوري للتعديلات داخل المتصفح.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {TECH_STACK.map((t) => (
                    <div
                      key={t.name}
                      className="rounded-2xl border border-[#172B28]/8 bg-white px-4 py-3.5 transition-colors hover:border-[#C5A46D]/60"
                    >
                      <p className="text-sm font-semibold text-[#172B28]" dir="ltr" style={{ textAlign: 'right' }}>
                        {t.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#354943]/80">{t.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* FOOTER                                                                */}
      {/* ===================================================================== */}
      <footer className="bg-[#172B28] px-5 py-14 text-[#F5F3EE] md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 border-b border-[#F5F3EE]/10 pb-10 text-center md:flex-row md:text-right">
          <div>
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <span className="grid size-10 place-items-center rounded-xl border border-[#C5A46D]/50 bg-[#C5A46D]/10 text-[#C5A46D]">
                <span className="text-lg font-bold leading-none">م</span>
              </span>
              <div className="leading-tight">
                <p className="text-lg font-semibold">مِلك</p>
                <p className="text-[10px] tracking-[0.35em] text-[#C5A46D]" dir="ltr">
                  MILK
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#F5F3EE]/65">
              نموذج رقمي مستقل لإدارة حقوق الملكية الفكرية — صُمّم لإبراز تكامل الفهم القانوني مع جودة التنفيذ التقني.
            </p>
          </div>

          <Link
            href="/app"
            data-testid="link-footer-enter-app"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-[#C5A46D] px-7 py-3.5 text-sm font-semibold text-[#172B28] transition hover:bg-[#d3b47e]"
          >
            <span>الدخول إلى المنصة</span>
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        <div className="mx-auto mt-6 flex max-w-6xl flex-col items-center justify-between gap-3 text-[11px] text-[#F5F3EE]/50 sm:flex-row">
          <p>مِلك | MILK — نموذج أولي تطبيقي ضمن ملف الأعمال</p>
          <p>بيانات تجريبية · غير تابع للهيئة السعودية للملكية الفكرية</p>
        </div>
      </footer>
    </div>
  );
}
