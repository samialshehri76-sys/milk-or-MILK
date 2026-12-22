import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Bell, CalendarClock, FileStack, Info, LayoutDashboard, Menu, BarChart3, Plus, Search, Settings2, Briefcase, CheckCheck, FileText } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { daysUntil, fmtDate, relTime } from '@/lib/labels';
import { cn } from '@/lib/utils';
import { TypeMark } from './bits';
import { RightFormSheet } from './right-form';

const NAV = [
  { href: '/app', label: 'لوحة التحكم', icon: LayoutDashboard },
  { href: '/app/rights', label: 'محفظة الحقوق', icon: Briefcase },
  { href: '/app/deadlines', label: 'المواعيد والتنبيهات', icon: CalendarClock },
  { href: '/app/documents', label: 'المستندات', icon: FileStack },
  { href: '/app/reports', label: 'التقارير', icon: BarChart3 },
  { href: '/app/settings', label: 'الإعدادات', icon: Settings2 },
  { href: '/app/about', label: 'عن مِلك', icon: Info },
];

function Logo({ onNav }: { onNav?: () => void }) {
  return (
    <Link href="/" onClick={onNav} data-testid="link-brand-splash" className="group flex items-center gap-3">
      <div className="relative grid size-10 place-items-center rounded-xl border border-[#C5A46D]/50 bg-[#C5A46D]/10 transition group-hover:border-[#C5A46D] group-hover:bg-[#C5A46D]/20">
        <span className="text-lg font-bold text-[#C5A46D] leading-none">م</span>
      </div>
      <div className="leading-tight">
        <p className="text-lg font-semibold text-[#F5F3EE]">مِلك</p>
        <p className="text-[10px] tracking-[0.35em] text-[#C5A46D]/80" dir="ltr">MILK</p>
      </div>
    </Link>
  );
}

function NavList({ onNav }: { onNav?: () => void }) {
  const [loc] = useLocation();
  const { deadlines } = useStore();
  const overdue = deadlines.filter((d) => !d.completed && daysUntil(d.dueDate) < 0).length;
  return (
    <nav className="space-y-1">
      {NAV.map((n) => {
        const active = n.href === '/app' ? loc === '/app' : loc.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={onNav} data-testid={`link-nav-${n.href.replace(/^\/app\/?/, '') || 'home'}`}
            className={cn('group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200',
              active ? 'bg-[#354943] text-[#F5F3EE]' : 'text-[#F5F3EE]/65 hover:bg-[#354943]/50 hover:text-[#F5F3EE]')}>
            {active && <span className="absolute right-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-l-full bg-[#C5A46D]" />}
            <n.icon className={cn('size-[18px] stroke-[1.6]', active ? 'text-[#C5A46D]' : 'opacity-80')} />
            <span className="flex-1">{n.label}</span>
            {n.href === '/app/deadlines' && overdue > 0 && <span className="num rounded-full bg-[#C5A46D] px-1.5 text-[10px] font-semibold text-[#172B28]">{overdue}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ onNav }: { onNav?: () => void }) {
  const { settings } = useStore();
  return (
    <div className="flex h-full flex-col bg-[#172B28] px-5 py-7">
      <Logo onNav={onNav} />
      <div className="my-7 h-px bg-gradient-to-l from-transparent via-[#C5A46D]/30 to-transparent" />
      <p className="mb-3 px-3 text-[11px] text-[#F5F3EE]/40">مساحة العمل</p>
      <NavList onNav={onNav} />
      <div className="mt-auto rounded-2xl border border-[#354943] bg-[#354943]/40 p-4">
        <p className="text-[11px] text-[#C5A46D]">المكتب</p>
        <p className="mt-1 text-sm leading-snug text-[#F5F3EE]/90 line-clamp-2">{settings.firmName}</p>
        <p className="mt-2 text-[11px] text-[#F5F3EE]/45">{settings.city} · بيانات محفوظة محليًا</p>
      </div>
    </div>
  );
}

function GlobalSearch() {
  const { rights, deadlines, documents, rightById } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); ref.current?.querySelector('input')?.focus(); } };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, []);

  const res = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    const m = (x: string) => x.toLowerCase().includes(s);
    return {
      rights: rights.filter((r) => m(r.name) || m(r.regNumber) || m(r.owner)).slice(0, 6),
      deadlines: deadlines.filter((d) => m(d.title) || m(rightById(d.rightId)?.name ?? '')).slice(0, 4),
      docs: documents.filter((d) => m(d.name)).slice(0, 4),
    };
  }, [q, rights, deadlines, documents, rightById]);

  const go = (href: string) => { navigate(href); setOpen(false); setQ(''); };
  const total = res ? res.rights.length + res.deadlines.length + res.docs.length : 0;

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input data-testid="input-global-search" value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        placeholder="ابحث في الحقوق، أرقام التسجيل، الملاك، المستندات..."
        className="h-10 w-full rounded-xl border border-border bg-background/70 pr-10 pl-14 text-sm outline-none transition focus:border-[#C5A46D] focus:bg-card focus:ring-4 focus:ring-[#C5A46D]/10" />
      <kbd className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-card px-1.5 text-[10px] text-muted-foreground md:block" dir="ltr">Ctrl K</kbd>
      {open && res && (
        <div className="rise absolute inset-x-0 top-12 z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-popover p-2 shadow-[var(--shadow-xl)]">
          {total === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">لا توجد نتائج مطابقة لـ«{q}»</p>}
          {res.rights.length > 0 && <Group label="الحقوق">{res.rights.map((r) => (
            <button key={r.id} onClick={() => go(`/app/rights/${r.id}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right hover:bg-muted">
              <TypeMark type={r.type} size="sm" />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block truncate text-xs text-muted-foreground">{r.owner} · <span className="num">{r.regNumber}</span></span></span>
            </button>))}</Group>}
          {res.deadlines.length > 0 && <Group label="المواعيد">{res.deadlines.map((d) => (
            <button key={d.id} onClick={() => go(`/app/rights/${d.rightId}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right hover:bg-muted">
              <CalendarClock className="size-4 text-[#C5A46D]" /><span className="flex-1 truncate text-sm">{d.title}</span><span className="text-xs text-muted-foreground">{fmtDate(d.dueDate)}</span>
            </button>))}</Group>}
          {res.docs.length > 0 && <Group label="المستندات">{res.docs.map((d) => (
            <button key={d.id} onClick={() => go(`/app/rights/${d.rightId}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right hover:bg-muted">
              <FileText className="size-4 text-[#354943]" /><span className="flex-1 truncate text-sm">{d.name}</span>
            </button>))}</Group>}
        </div>
      )}
    </div>
  );
}
function Group({ label, children }: { label: string; children: ReactNode }) {
  return <div className="py-1"><p className="px-3 py-1.5 text-[11px] font-medium text-[#9C8763]">{label}</p>{children}</div>;
}

function Notifications() {
  const { notices, markRead, markAllRead } = useStore();
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const unread = notices.filter((n) => !n.read).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button data-testid="button-notifications" className="relative grid size-10 place-items-center rounded-xl border border-border bg-card text-foreground/80 transition hover:border-[#C5A46D]/60 hover:text-foreground">
          <Bell className="size-[18px] stroke-[1.6]" />
          {unread > 0 && <span className="num absolute -top-1 -left-1 grid min-w-5 place-items-center rounded-full bg-[#C5A46D] px-1 text-[10px] font-bold text-[#172B28] ring-2 ring-background">{unread}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" dir="rtl" className="w-[360px] rounded-2xl p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div><p className="font-semibold text-sm">الإشعارات</p><p className="text-xs text-muted-foreground">{unread ? `${unread} غير مقروءة` : 'كل شيء مقروء'}</p></div>
          <button data-testid="button-mark-all-read" disabled={!unread} onClick={markAllRead} className="flex items-center gap-1 text-xs text-[#7D6334] hover:underline disabled:opacity-40 disabled:no-underline"><CheckCheck className="size-3.5" /> تعليم الكل كمقروء</button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {notices.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">لا توجد إشعارات</p>}
          {notices.map((n) => (
            <div key={n.id} className={cn('group flex gap-3 rounded-xl px-3 py-3 transition hover:bg-muted cursor-pointer', !n.read && 'bg-[#C5A46D]/[0.07]')}
              onClick={() => { markRead(n.id); setOpen(false); navigate(n.link); }} data-testid={`notice-${n.id}`}>
              <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-border' : 'bg-[#C5A46D]')} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">{relTime(n.at)}</p>
              </div>
              {!n.read && <button onClick={(e) => { e.stopPropagation(); markRead(n.id); }} className="self-start text-[11px] text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground">مقروء</button>}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { settings, openRightForm } = useStore();
  const [mobile, setMobile] = useState(false);
  const initials = settings.lawyerName.replace(/^أ\.\s*|^د\.\s*/, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join(' ');
  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-background">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[268px] lg:block"><SidebarBody /></aside>
      <Sheet open={mobile} onOpenChange={setMobile}>
        <SheetContent side="right" className="w-[280px] border-0 p-0"><SheetTitle className="sr-only">القائمة</SheetTitle><SidebarBody onNav={() => setMobile(false)} /></SheetContent>
      </Sheet>
      <div className="lg:pr-[268px]">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md">
          <div className="flex h-[68px] items-center gap-3 px-4 md:px-8">
            <button data-testid="button-menu" onClick={() => setMobile(true)} className="grid size-10 place-items-center rounded-xl border border-border bg-card lg:hidden"><Menu className="size-5" /></button>
            <div className="hidden flex-1 sm:block"><GlobalSearch /></div>
            <div className="flex-1 sm:hidden" />
            <Notifications />
            <Button data-testid="button-add-right" onClick={() => openRightForm()} className="h-10 gap-2 rounded-xl px-4">
              <Plus className="size-4" /><span className="hidden md:inline">إضافة حق جديد</span>
            </Button>
            <Link href="/app/settings" data-testid="link-profile" className="hidden items-center gap-3 rounded-xl py-1 pl-1 pr-3 transition hover:bg-card md:flex">
              <div className="text-left leading-tight" dir="rtl">
                <p className="text-sm font-medium text-right">{settings.lawyerName}</p>
                <p className="max-w-[180px] truncate text-[11px] text-muted-foreground text-right">{settings.jobTitle}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-[#172B28] text-xs font-semibold text-[#C5A46D] ring-2 ring-[#C5A46D]/30">{initials}</span>
            </Link>
          </div>
          <div className="px-4 pb-3 sm:hidden"><GlobalSearch /></div>
        </header>
        <main className="mx-auto min-w-0 max-w-[1400px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
      <RightFormSheet />
    </div>
  );
}
