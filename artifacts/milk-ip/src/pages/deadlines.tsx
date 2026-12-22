import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { AlertOctagon, CalendarClock, CalendarPlus, Check, CircleDashed, Info, Pencil, RefreshCw, Scale, ShieldCheck, Trash2, Flag } from 'lucide-react';
import { useStore } from '@/lib/store';
import { DEADLINE_CATS, daysUntil, fmtDate, parseLocalDate, relDays, TYPE_LABELS } from '@/lib/labels';
import type { Deadline } from '@/lib/types';
import { PageHeader, EmptyState, ConfirmDialog, StatusBadge, TypeMark } from '@/components/bits';
import { DeadlineDialog } from '@/components/dialogs';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type View = 'upcoming' | 'overdue' | 'renewal' | 'legal' | 'followup';
const VIEWS: { key: View; label: string; icon: typeof CalendarClock }[] = [
  { key: 'upcoming', label: 'المواعيد القادمة', icon: CalendarClock },
  { key: 'overdue', label: 'المواعيد المتأخرة', icon: AlertOctagon },
  { key: 'renewal', label: 'إجراءات التجديد', icon: RefreshCw },
  { key: 'legal', label: 'المهل والإجراءات القانونية', icon: Scale },
  { key: 'followup', label: 'حقوق تتطلب متابعة', icon: Flag },
];

export default function Deadlines() {
  const { deadlines, rights, rightById, updateDeadline, deleteDeadline, settings } = useStore();
  const { toast } = useToast();
  const [view, setView] = useState<View>('upcoming');
  const [showDone, setShowDone] = useState(false);
  const [unreviewedOnly, setUnreviewedOnly] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Deadline | undefined>();
  const [del, setDel] = useState<Deadline | null>(null);

  const follow = rights.filter((r) => r.status === 'action_required' || r.status === 'expiring_soon');
  const counts = useMemo(() => {
    const open = deadlines.filter((d) => !d.completed);
    return {
      upcoming: open.filter((d) => daysUntil(d.dueDate) >= 0).length,
      overdue: open.filter((d) => daysUntil(d.dueDate) < 0).length,
      renewal: open.filter((d) => d.category === 'renewal').length,
      legal: open.filter((d) => d.category === 'legal').length,
      followup: follow.length,
    };
  }, [deadlines, follow.length]);

  const list = useMemo(() => {
    let l = deadlines.filter((d) => showDone || !d.completed);
    if (view === 'upcoming') l = l.filter((d) => d.completed || daysUntil(d.dueDate) >= 0);
    if (view === 'overdue') l = l.filter((d) => !d.completed && daysUntil(d.dueDate) < 0);
    if (view === 'renewal') l = l.filter((d) => d.category === 'renewal');
    if (view === 'legal') l = l.filter((d) => d.category === 'legal');
    if (unreviewedOnly) l = l.filter((d) => !d.reviewed);
    return l.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [deadlines, view, showDone, unreviewedOnly]);

  const unreviewed = deadlines.filter((d) => !d.reviewed && !d.completed).length;

  return (
    <div>
      <PageHeader eyebrow="المتابعة" title="المواعيد والتنبيهات" desc={`تُعرض التنبيهات المسبقة قبل ${settings.alertDays} يومًا من الاستحقاق. جميع المواعيد يُدخلها الفريق يدويًا ويراجعها.`}
        actions={<Button data-testid="button-new-deadline" onClick={() => { setEditing(undefined); setOpen(true); }} className="gap-2 rounded-xl"><CalendarPlus className="size-4" /> إضافة موعد</Button>} />

      <div className="rise mb-6 flex items-start gap-3 rounded-2xl border border-[#C5A46D]/40 bg-[#C5A46D]/[0.08] px-5 py-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-[#7D6334]" />
        <p className="leading-relaxed text-foreground/80">لا تحتسب «مِلك» المهل النظامية آليًا. تحقّق من كل تاريخ وفق الإشعار الرسمي أو النظام المعمول به ثم علّمه كمُراجَع. {unreviewed > 0 && <span className="font-medium text-[#7D6334]">يوجد {unreviewed} مواعيد بانتظار المراجعة.</span>}</p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2 md:grid-cols-5">
        {VIEWS.map((v) => (
          <button key={v.key} data-testid={`tab-deadlines-${v.key}`} onClick={() => setView(v.key)}
            className={cn('flex flex-col items-start gap-3 rounded-2xl border p-4 text-right transition-all duration-200',
              view === v.key ? 'border-[#172B28] bg-[#172B28] text-[#F5F3EE] shadow-[var(--shadow-md)]' : 'border-card-border bg-card hover:border-[#C5A46D]/50')}>
            <v.icon className={cn('size-4 stroke-[1.7]', view === v.key ? 'text-[#C5A46D]' : v.key === 'overdue' && counts.overdue ? 'text-[#B5503F]' : 'text-muted-foreground')} />
            <div><p className="num text-2xl font-semibold text-right">{counts[v.key]}</p><p className={cn('text-xs', view === v.key ? 'text-[#F5F3EE]/70' : 'text-muted-foreground')}>{v.label}</p></div>
          </button>
        ))}
      </div>

      {view === 'followup' ? (
        <div className="rounded-2xl border border-card-border bg-card">
          {follow.length === 0 ? <EmptyState icon={ShieldCheck} title="المحفظة مستقرة" desc="لا توجد حقوق تتطلب إجراءً أو قريبة من الانتهاء حاليًا." /> : (
            <ul className="divide-y divide-border">
              {follow.map((r) => {
                const next = deadlines.filter((d) => d.rightId === r.id && !d.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
                return (
                  <li key={r.id}>
                    <Link href={`/app/rights/${r.id}`} className="flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-[#F5F3EE]/60">
                      <TypeMark type={r.type} size="sm" />
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{TYPE_LABELS[r.type]} · {r.owner}</p></div>
                      <p className="text-xs text-muted-foreground">{next ? `الموعد التالي: ${fmtDate(next.dueDate)}` : 'لا يوجد موعد مسجل'}</p>
                      <StatusBadge status={r.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-card-border bg-card">
          <div className="flex flex-wrap items-center gap-5 border-b border-border px-5 py-3 text-xs text-muted-foreground">
            <label className="flex items-center gap-2"><Switch checked={showDone} onCheckedChange={setShowDone} data-testid="switch-show-done" /> عرض المنجز</label>
            <label className="flex items-center gap-2"><Switch checked={unreviewedOnly} onCheckedChange={setUnreviewedOnly} data-testid="switch-unreviewed" /> غير المُراجَع فقط</label>
          </div>
          {list.length === 0 ? <EmptyState icon={CalendarClock} title="لا مواعيد في هذا العرض" desc="أضف موعدًا مرتبطًا بأحد الحقوق، أو غيّر العرض." action={<Button variant="outline" onClick={() => setOpen(true)}>إضافة موعد</Button>} /> : (
            <ul className="divide-y divide-border">
              {list.map((d) => {
                const n = daysUntil(d.dueDate);
                const r = rightById(d.rightId);
                const late = !d.completed && n < 0;
                const near = !d.completed && n >= 0 && n <= settings.alertDays;
                return (
                  <li key={d.id} data-testid={`row-deadline-${d.id}`} className={cn('flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-[#F5F3EE]/50', d.completed && 'opacity-60')}>
                    <div className={cn('w-16 shrink-0 rounded-xl border py-2 text-center', late ? 'border-[#B5503F]/30 bg-[#B5503F]/[0.05]' : near ? 'border-[#C5A46D]/50 bg-[#C5A46D]/10' : 'border-border')}>
                      <p className="num text-lg font-semibold leading-none">{parseLocalDate(d.dueDate).getDate()}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { month: 'short' }).format(parseLocalDate(d.dueDate))} <span className="num">{d.dueDate.slice(2, 4)}</span></p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm font-medium', d.completed && 'line-through')}>{d.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        <Link href={`/app/rights/${d.rightId}`} className="hover:text-[#7D6334]">{r?.name ?? 'حق محذوف'}</Link> · {DEADLINE_CATS[d.category]}
                      </p>
                    </div>
                    <span className={cn('text-xs', late ? 'font-medium text-[#9A4033]' : near ? 'text-[#7D6334]' : 'text-muted-foreground')}>{d.completed ? 'منجز' : relDays(d.dueDate)}</span>
                    {d.reviewed ? <span className="flex items-center gap-1 text-[11px] text-[#354943]"><ShieldCheck className="size-3.5" /> مُراجَع</span>
                      : <button data-testid={`button-review-${d.id}`} onClick={() => { updateDeadline(d.id, { reviewed: true }); toast({ title: 'تمت مراجعة الموعد' }); }} className="flex items-center gap-1 rounded-full border border-[#C5A46D]/50 px-2 py-0.5 text-[11px] text-[#7D6334] hover:bg-[#C5A46D]/10"><CircleDashed className="size-3" /> تأكيد المراجعة</button>}
                    <div className="flex items-center gap-1">
                      <button data-testid={`button-complete-${d.id}`} onClick={() => { updateDeadline(d.id, { completed: !d.completed }); toast({ title: d.completed ? 'أُعيد فتح الموعد' : 'أُنجز الموعد' }); }} title={d.completed ? 'إعادة فتح' : 'تعليم كمنجز'}
                        className={cn('grid size-8 place-items-center rounded-lg border transition', d.completed ? 'border-[#172B28] bg-[#172B28] text-[#C5A46D]' : 'border-border text-muted-foreground hover:border-[#C5A46D] hover:text-foreground')}><Check className="size-4" /></button>
                      <button onClick={() => { setEditing(d); setOpen(true); }} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><Pencil className="size-3.5" /></button>
                      <button onClick={() => setDel(d)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-3.5" /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <DeadlineDialog open={open} onOpenChange={setOpen} editing={editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title="حذف الموعد؟" desc={`سيُحذف «${del?.title ?? ''}» من جدول المواعيد.`}
        onConfirm={() => { if (del) { deleteDeadline(del.id); toast({ title: 'حُذف الموعد' }); setDel(null); } }} />
    </div>
  );
}
