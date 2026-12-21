import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, AlertTriangle, Award, BookOpen, CalendarClock, Layers, Lightbulb, Activity as ActivityIcon, CalendarCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '@/lib/store';
import { STATUSES, STATUS_DOT, STATUS_LABELS, TYPES, TYPE_COLORS, TYPE_PLURAL, daysUntil, fmtDate, relDays, relTime, TODAY } from '@/lib/labels';
import { Panel, EmptyState } from '@/components/bits';
import { cn } from '@/lib/utils';

const fullDate = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function Dashboard() {
  const { rights, deadlines, activities, settings, rightById } = useStore();
  const [mode, setMode] = useState<'type' | 'status'>('type');

  const upcoming = useMemo(() => deadlines.filter((d) => !d.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [deadlines]);
  const soon = upcoming.filter((d) => daysUntil(d.dueDate) >= 0 && daysUntil(d.dueDate) <= 90);
  const needAction = rights.filter((r) => r.status === 'action_required').length;
  const count = (t: string) => rights.filter((r) => r.type === t).length;

  const kpis = [
    { label: 'إجمالي الحقوق', value: rights.length, icon: Layers, href: '/rights', hero: true },
    { label: 'العلامات التجارية', value: count('trademark'), icon: Award, href: '/rights?type=trademark' },
    { label: 'براءات الاختراع', value: count('patent'), icon: Lightbulb, href: '/rights?type=patent' },
    { label: 'حقوق المؤلف', value: count('copyright'), icon: BookOpen, href: '/rights?type=copyright' },
    { label: 'تتطلب إجراءً', value: needAction, icon: AlertTriangle, href: '/rights?status=action_required', warn: true },
    { label: 'مواعيد قادمة (90 يومًا)', value: soon.length, icon: CalendarClock, href: '/deadlines' },
  ];

  const chartData = mode === 'type'
    ? TYPES.map((t) => ({ name: TYPE_PLURAL[t], value: count(t), color: TYPE_COLORS[t] }))
    : STATUSES.map((s) => ({ name: STATUS_LABELS[s], value: rights.filter((r) => r.status === s).length, color: STATUS_DOT[s] }));

  const firstName = settings.lawyerName.split(' ').slice(0, 2).join(' ');

  return (
    <div>
      <section className="rise relative mb-8 overflow-hidden rounded-3xl bg-[#172B28] px-7 py-9 text-[#F5F3EE] md:px-10">
        <svg className="pointer-events-none absolute -left-10 -top-10 h-[130%] opacity-[0.09]" viewBox="0 0 200 200" fill="none">
          {[...Array(7)].map((_, i) => <circle key={i} cx="100" cy="100" r={20 + i * 14} stroke="#C5A46D" strokeWidth="0.6" />)}
          <path d="M100 0 L100 200 M0 100 L200 100" stroke="#C5A46D" strokeWidth="0.4" />
        </svg>
        <p className="text-xs text-[#C5A46D]">{fullDate.format(TODAY)}</p>
        <h1 className="mt-3 text-2xl font-semibold md:text-3xl">مساء الخير، {firstName}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F5F3EE]/70">{settings.firmName} — لديك <span className="text-[#C5A46D] font-medium">{soon.length}</span> مواعيد خلال الأشهر الثلاثة القادمة و<span className="text-[#C5A46D] font-medium">{needAction}</span> حقوق تستدعي متابعتك.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/deadlines" className="inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-4 py-2 text-sm font-medium text-[#172B28] transition hover:bg-[#d3b47f]">مراجعة المواعيد <ArrowLeft className="size-4" /></Link>
          <Link href="/rights" className="inline-flex items-center gap-2 rounded-xl border border-[#F5F3EE]/20 px-4 py-2 text-sm transition hover:bg-[#F5F3EE]/10">فتح المحفظة</Link>
        </div>
      </section>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k, i) => (
          <Link key={k.label} href={k.href} data-testid={`kpi-${i}`} style={{ animationDelay: `${i * 50}ms` }}
            className={cn('rise group rounded-2xl border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]',
              k.warn ? 'border-[#C5A46D]/40' : 'border-card-border')}>
            <div className="flex items-center justify-between">
              <k.icon className={cn('size-[18px] stroke-[1.6]', k.warn ? 'text-[#B5503F]' : 'text-[#C5A46D]')} />
              <ArrowLeft className="size-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
            </div>
            <p className="num mt-5 text-3xl font-semibold text-foreground text-right">{k.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{k.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel className="xl:col-span-3" title="توزيع المحفظة" action={
          <div className="flex rounded-lg bg-muted p-0.5 text-xs">
            {(['type', 'status'] as const).map((m) => (
              <button key={m} data-testid={`button-chart-${m}`} onClick={() => setMode(m)} className={cn('rounded-md px-3 py-1.5 transition', mode === m ? 'bg-card shadow-sm font-medium' : 'text-muted-foreground')}>{m === 'type' ? 'حسب النوع' : 'حسب الحالة'}</button>
            ))}
          </div>}>
          <div className="grid items-center gap-4 px-6 pb-6 md:grid-cols-2">
            <div className="h-60">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={2} stroke="none">
                    {chartData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e0d4', fontFamily: 'inherit', direction: 'rtl' }} formatter={(v: number) => [`${v} حق`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2.5">
              {chartData.map((d) => (
                <li key={d.name} className="flex items-center gap-3 text-sm">
                  <span className="size-2.5 rounded-sm" style={{ background: d.color }} />
                  <span className="flex-1 text-foreground/80">{d.name}</span>
                  <span className="num font-medium">{d.value}</span>
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${rights.length ? (d.value / rights.length) * 100 : 0}%`, background: d.color }} /></span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel className="xl:col-span-2" title="المواعيد القادمة" icon={CalendarCheck} action={<Link href="/deadlines" className="text-xs text-[#7D6334] hover:underline">عرض الكل</Link>}>
          <div className="px-6 pb-6">
            {upcoming.length === 0 ? <EmptyState icon={CalendarCheck} title="لا مواعيد مفتوحة" desc="أضف مواعيد الحقوق لتظهر هنا مرتبة زمنيًا." /> : (
              <div className="max-h-[340px] overflow-y-auto pl-1">
                <ol className="relative space-y-1 border-r border-dashed border-border pr-5">
                  {upcoming.map((d) => {
                    const n = daysUntil(d.dueDate);
                    return (
                      <li key={d.id} className="relative">
                        <span className={cn('absolute -right-[25px] top-4 size-2.5 rounded-full ring-4 ring-card', n < 0 ? 'bg-[#B5503F]' : n <= 14 ? 'bg-[#C5A46D]' : 'bg-[#354943]')} />
                        <Link href={`/rights/${d.rightId}`} className="block rounded-xl px-3 py-2.5 transition hover:bg-muted/60">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium">{d.title}</p>
                            <span className={cn('shrink-0 text-[11px]', n < 0 ? 'text-[#9A4033] font-medium' : 'text-muted-foreground')}>{relDays(d.dueDate)}</span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{rightById(d.rightId)?.name} · {fmtDate(d.dueDate)}</p>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </Panel>

        <Panel className="xl:col-span-3" title="الحقوق حسب سنة الانتهاء">
          <div className="h-56 px-4 pb-5">
            <ResponsiveContainer>
              <BarChart data={(() => { const m: Record<string, number> = {}; rights.forEach((r) => { if (r.expiryDate) { const y = r.expiryDate.slice(0, 4); m[y] = (m[y] ?? 0) + 1; } }); return Object.keys(m).sort().map((y) => ({ y, n: m[y] })); })()}>
                <CartesianGrid vertical={false} stroke="#ebe6da" />
                <XAxis dataKey="y" tickLine={false} axisLine={false} fontSize={12} reversed />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} orientation="right" width={28} />
                <Tooltip cursor={{ fill: '#F5F3EE' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5e0d4', direction: 'rtl' }} formatter={(v: number) => [`${v} حق`, 'ينتهي']} />
                <Bar dataKey="n" fill="#354943" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="xl:col-span-2" title="نشاط المحفظة" icon={ActivityIcon}>
          <ul className="max-h-[260px] space-y-0.5 overflow-y-auto px-4 pb-5">
            {activities.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">لا يوجد نشاط بعد</p>}
            {activities.slice(0, 12).map((a) => (
              <li key={a.id} className="flex gap-3 rounded-xl px-2 py-2.5 hover:bg-muted/50">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C5A46D]" />
                <div className="min-w-0">
                  {a.rightId && rightById(a.rightId) ? <Link href={`/rights/${a.rightId}`} className="text-sm leading-relaxed hover:text-[#7D6334]">{a.message}</Link> : <p className="text-sm leading-relaxed">{a.message}</p>}
                  <p className="text-[11px] text-muted-foreground">{relTime(a.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
