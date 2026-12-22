import { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { ArrowRight, CalendarPlus, Check, CircleDashed, FileQuestion, FilePlus2, Pencil, Plus, Trash2, Undo2, FileStack, CalendarClock, ScrollText, ShieldCheck } from 'lucide-react';
import { useStore } from '@/lib/store';
import { DEADLINE_CATS, EXTRA_FIELDS, TYPE_LABELS, daysUntil, fmtDate, fmtSize, relDays, TODAY_ISO } from '@/lib/labels';
import type { Deadline } from '@/lib/types';
import { StatusBadge, TypeMark, Panel, EmptyState, ConfirmDialog, DocIcon, DocActions } from '@/components/bits';
import { DeadlineDialog, UploadDialog } from '@/components/dialogs';
import { Field } from '@/components/right-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function RightDetail() {
  const { id } = useParams<{ id: string }>();
  const store = useStore();
  const { rightById, documents, deadlines, actions, openRightForm, deleteRight, deleteDocument, updateDeadline, deleteDeadline, addAction, deleteAction } = store;
  const right = rightById(id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState<null | { kind: 'right' | 'doc' | 'deadline'; id: string; name: string }>(null);
  const [dlOpen, setDlOpen] = useState(false);
  const [dlEdit, setDlEdit] = useState<Deadline | undefined>();
  const [upOpen, setUpOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const [act, setAct] = useState({ date: TODAY_ISO, title: '', description: '' });

  const docs = documents.filter((d) => d.rightId === id);
  const dls = deadlines.filter((d) => d.rightId === id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const acts = actions.filter((a) => a.rightId === id).sort((a, b) => b.date.localeCompare(a.date));

  const timeline = useMemo(() => {
    if (!right) return [];
    const ev: { date: string; title: string; sub?: string; kind: 'milestone' | 'action' | 'deadline' | 'future' }[] = [];
    ev.push({ date: right.filingDate, title: 'إيداع الطلب', sub: right.regNumber, kind: 'milestone' });
    if (right.status === 'under_examination' || right.registrationDate) ev.push({ date: right.registrationDate ? right.filingDate : TODAY_ISO, title: right.registrationDate ? 'الفحص' : 'قيد الفحص حاليًا', kind: 'milestone' });
    if (right.registrationDate) ev.push({ date: right.registrationDate, title: 'التسجيل والمنح', kind: 'milestone' });
    acts.forEach((a) => ev.push({ date: a.date, title: a.title, sub: a.description, kind: 'action' }));
    dls.forEach((d) => ev.push({ date: d.dueDate, title: d.title, sub: d.completed ? 'منجز' : DEADLINE_CATS[d.category], kind: d.dueDate > TODAY_ISO ? 'future' : 'deadline' }));
    if (right.expiryDate) ev.push({ date: right.expiryDate, title: 'انتهاء مدة الحماية', kind: right.expiryDate > TODAY_ISO ? 'future' : 'milestone' });
    return ev.sort((a, b) => a.date.localeCompare(b.date));
  }, [right, acts, dls]);

  if (!right) {
    return (
      <div className="rounded-2xl border border-card-border bg-card">
        <EmptyState icon={FileQuestion} title="الحق غير موجود" desc="ربما حُذف هذا الحق أو أن الرابط غير صحيح." action={<Link href="/app/rights" className="text-sm text-[#7D6334] hover:underline">العودة إلى المحفظة</Link>} />
      </div>
    );
  }

  const lifePct = right.expiryDate ? Math.min(100, Math.max(0, ((new Date(TODAY_ISO).getTime() - new Date(right.filingDate).getTime()) / (new Date(right.expiryDate).getTime() - new Date(right.filingDate).getTime())) * 100)) : null;

  function onConfirm() {
    if (!confirm) return;
    if (confirm.kind === 'right') { deleteRight(confirm.id); toast({ title: 'حُذف الحق', description: confirm.name }); navigate('/app/rights'); }
    if (confirm.kind === 'doc') { deleteDocument(confirm.id); toast({ title: 'حُذف المستند' }); }
    if (confirm.kind === 'deadline') { deleteDeadline(confirm.id); toast({ title: 'حُذف الموعد' }); }
    setConfirm(null);
  }

  function logAction() {
    if (!act.title.trim()) return;
    addAction({ rightId: right!.id, date: act.date, title: act.title.trim(), description: act.description.trim() });
    setAct({ date: TODAY_ISO, title: '', description: '' });
    toast({ title: 'سُجّل الإجراء' });
  }

  const missing = () => toast({ title: 'المحتوى غير متاح', description: 'حُفظت البيانات الوصفية لهذا المستند فقط.' });

  return (
    <div>
      <Link href="/app/rights" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"><ArrowRight className="size-4" /> محفظة الحقوق</Link>

      <section className="rise mb-6 rounded-3xl border border-card-border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-5">
            <TypeMark type={right.type} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-[#9C8763]">{TYPE_LABELS[right.type]}</span><StatusBadge status={right.status} /></div>
              <h1 data-testid="text-right-name" className="mt-2 text-2xl font-semibold leading-snug md:text-[1.7rem]">{right.name}</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">المالك: <span className="text-foreground">{right.owner}</span></p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button data-testid="button-edit-right" variant="outline" onClick={() => openRightForm(right)} className="gap-2 rounded-xl"><Pencil className="size-4" /> تعديل</Button>
            <Button data-testid="button-add-deadline" variant="outline" onClick={() => { setDlEdit(undefined); setDlOpen(true); }} className="gap-2 rounded-xl"><CalendarPlus className="size-4" /> إضافة موعد</Button>
            <Button data-testid="button-attach-doc" variant="outline" onClick={() => setUpOpen(true)} className="gap-2 rounded-xl"><FilePlus2 className="size-4" /> إرفاق مستند</Button>
            <Button data-testid="button-delete-right" variant="ghost" onClick={() => setConfirm({ kind: 'right', id: right.id, name: right.name })} className="gap-2 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /> حذف</Button>
          </div>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {[['رقم التسجيل / الطلب', right.regNumber || '—', true], ['تاريخ الإيداع', fmtDate(right.filingDate)], ['تاريخ التسجيل', fmtDate(right.registrationDate)], ['تاريخ الانتهاء', fmtDate(right.expiryDate)]].map(([l, v, mono]) => (
            <div key={String(l)} className="bg-[#F5F3EE]/60 px-5 py-4"><p className="text-[11px] text-muted-foreground">{l}</p><p className={cn('mt-1 text-sm font-medium', mono && 'num')}>{v}</p></div>
          ))}
        </div>
        {lifePct !== null && (
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground"><span>مدة الحماية المنقضية</span><span className="num">{Math.round(lifePct)}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-l from-[#C5A46D] to-[#354943] transition-all duration-700" style={{ width: `${lifePct}%` }} /></div>
          </div>
        )}
      </section>

      <Tabs value={tab} onValueChange={setTab} dir="rtl">
        <TabsList className="mb-5 h-auto w-full justify-start gap-1 overflow-x-auto rounded-2xl bg-card p-1.5 border border-card-border">
          {[['overview', 'نظرة عامة'], ['docs', `المستندات (${docs.length})`], ['deadlines', `المواعيد (${dls.filter((d) => !d.completed).length})`], ['log', 'سجل الإجراءات'], ['timeline', 'الخط الزمني']].map(([v, l]) => (
            <TabsTrigger key={v} value={v} data-testid={`tab-${v}`} className="rounded-xl px-4 py-2 data-[state=active]:bg-[#172B28] data-[state=active]:text-[#F5F3EE] data-[state=active]:shadow-none">{l}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="rise">
          <div className="grid gap-6 lg:grid-cols-3">
            <Panel title="البيانات الأساسية" className="lg:col-span-2">
              <dl className="grid gap-x-8 gap-y-5 px-6 pb-6 sm:grid-cols-2">
                <Item k="اسم الحق" v={right.name} /><Item k="نوع الحماية" v={TYPE_LABELS[right.type]} />
                <Item k="المالك" v={right.owner} /><Item k="رقم التسجيل أو الطلب" v={right.regNumber || '—'} />
                {EXTRA_FIELDS[right.type].map((f) => <Item key={f.key} k={f.label} v={right.extra[f.key] || '—'} gold />)}
              </dl>
            </Panel>
            <Panel title="ملاحظات">
              <p className="whitespace-pre-wrap px-6 pb-6 text-sm leading-loose text-foreground/80">{right.notes || <span className="text-muted-foreground">لا توجد ملاحظات مسجلة.</span>}</p>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="docs" className="rise">
          <Panel title="المستندات المرتبطة" icon={FileStack} action={<Button size="sm" onClick={() => setUpOpen(true)} className="gap-1.5 rounded-lg"><Plus className="size-3.5" /> رفع مستند</Button>}>
            {docs.length === 0 ? <EmptyState icon={FileStack} title="لا مستندات بعد" desc="أرفق شهادات التسجيل والمراسلات والوكالات لتبقى في متناول الفريق." /> : (
              <ul className="divide-y divide-border px-3 pb-3">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-4 rounded-xl px-3 py-3 hover:bg-muted/40">
                    <DocIcon mime={d.mime} />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.category} · {fmtSize(d.size)} · {fmtDate(d.uploadedAt)}</p></div>
                    <DocActions doc={d} onMissing={missing} />
                    <button data-testid={`button-delete-doc-${d.id}`} onClick={() => setConfirm({ kind: 'doc', id: d.id, name: d.name })} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="deadlines" className="rise">
          <Panel title="المواعيد المرتبطة" icon={CalendarClock} action={<Button size="sm" onClick={() => { setDlEdit(undefined); setDlOpen(true); }} className="gap-1.5 rounded-lg"><Plus className="size-3.5" /> إضافة موعد</Button>}>
            {dls.length === 0 ? <EmptyState icon={CalendarClock} title="لا توجد مواعيد" desc="لا تُحتسب المهل تلقائيًا. أضف المواعيد يدويًا وفق الإشعارات الرسمية." /> : (
              <ul className="space-y-2 px-4 pb-4">
                {dls.map((d) => {
                  const n = daysUntil(d.dueDate);
                  return (
                    <li key={d.id} className={cn('flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3 transition', d.completed ? 'border-border bg-muted/30 opacity-70' : n < 0 ? 'border-[#B5503F]/30 bg-[#B5503F]/[0.03]' : 'border-border')}>
                      <button data-testid={`button-toggle-deadline-${d.id}`} onClick={() => updateDeadline(d.id, { completed: !d.completed })} className={cn('grid size-7 place-items-center rounded-full border transition', d.completed ? 'border-[#172B28] bg-[#172B28] text-[#C5A46D]' : 'border-input hover:border-[#C5A46D]')}>{d.completed && <Check className="size-3.5" />}</button>
                      <div className="min-w-0 flex-1">
                        <p className={cn('text-sm font-medium', d.completed && 'line-through')}>{d.title}</p>
                        <p className="text-xs text-muted-foreground">{DEADLINE_CATS[d.category]} · {fmtDate(d.dueDate)} · <span className={cn(!d.completed && n < 0 && 'text-[#9A4033]')}>{d.completed ? 'منجز' : relDays(d.dueDate)}</span></p>
                      </div>
                      {d.reviewed ? <span className="flex items-center gap-1 text-[11px] text-[#354943]"><ShieldCheck className="size-3.5" /> مُراجَع</span> : <button onClick={() => updateDeadline(d.id, { reviewed: true })} className="flex items-center gap-1 rounded-full border border-[#C5A46D]/50 px-2 py-0.5 text-[11px] text-[#7D6334] hover:bg-[#C5A46D]/10"><CircleDashed className="size-3" /> بانتظار المراجعة</button>}
                      <button onClick={() => { setDlEdit(d); setDlOpen(true); }} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><Pencil className="size-3.5" /></button>
                      <button onClick={() => setConfirm({ kind: 'deadline', id: d.id, name: d.title })} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-3.5" /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="log" className="rise">
          <div className="grid gap-6 lg:grid-cols-5">
            <Panel title="تسجيل إجراء جديد" className="lg:col-span-2 h-fit">
              <div className="space-y-4 px-6 pb-6">
                <Field label="التاريخ"><Input type="date" value={act.date} onChange={(e) => setAct({ ...act, date: e.target.value })} /></Field>
                <Field label="الإجراء"><Input data-testid="input-action-title" value={act.title} onChange={(e) => setAct({ ...act, title: e.target.value })} placeholder="مثال: تقديم مذكرة رد" /></Field>
                <Field label="التفاصيل"><Textarea rows={3} value={act.description} onChange={(e) => setAct({ ...act, description: e.target.value })} /></Field>
                <Button data-testid="button-log-action" disabled={!act.title.trim()} onClick={logAction} className="w-full rounded-xl">تسجيل الإجراء</Button>
              </div>
            </Panel>
            <Panel title="سجل الإجراءات" icon={ScrollText} className="lg:col-span-3">
              {acts.length === 0 ? <EmptyState icon={ScrollText} title="السجل فارغ" desc="وثّق كل خطوة قانونية لتبني تاريخًا موثوقًا لهذا الحق." /> : (
                <ul className="px-6 pb-6">
                  {acts.map((a) => (
                    <li key={a.id} className="group flex gap-4 border-b border-border/60 py-4 last:border-0">
                      <span className="w-24 shrink-0 text-xs text-muted-foreground">{fmtDate(a.date)}</span>
                      <div className="flex-1"><p className="text-sm font-medium">{a.title}</p>{a.description && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{a.description}</p>}</div>
                      <button onClick={() => deleteAction(a.id)} className="opacity-0 transition group-hover:opacity-100 text-muted-foreground hover:text-destructive" title="حذف"><Undo2 className="size-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="rise">
          <Panel title="الخط الزمني لحياة الحق">
            <ol className="relative mx-6 mb-8 mt-2 border-r-2 border-border pr-8">
              {timeline.map((e, i) => {
                const isToday = i > 0 && timeline[i - 1].date <= TODAY_ISO && e.date > TODAY_ISO;
                return (
                  <li key={i} className="relative pb-7 last:pb-0">
                    {isToday && <div className="relative -mr-8 mb-7 flex items-center gap-2"><span className="absolute -right-[7px] size-3 rounded-full bg-[#C5A46D] ring-4 ring-[#C5A46D]/20" /><span className="mr-6 rounded-full bg-[#C5A46D]/15 px-3 py-0.5 text-[11px] font-medium text-[#7D6334]">اليوم · {fmtDate(TODAY_ISO)}</span></div>}
                    <span className={cn('absolute -right-[41px] top-1 grid size-4 place-items-center rounded-full ring-4 ring-card',
                      e.kind === 'milestone' ? 'bg-[#172B28]' : e.kind === 'action' ? 'bg-[#5E7A70]' : e.kind === 'future' ? 'border-2 border-dashed border-[#C5A46D] bg-card' : 'bg-[#C5A46D]')} />
                    <p className="text-xs text-muted-foreground">{fmtDate(e.date)}</p>
                    <p className={cn('mt-0.5 text-sm font-medium', e.kind === 'future' && 'text-foreground/70')}>{e.title}</p>
                    {e.sub && <p className="mt-0.5 text-xs text-muted-foreground">{e.sub}</p>}
                  </li>
                );
              })}
            </ol>
          </Panel>
        </TabsContent>
      </Tabs>

      <DeadlineDialog open={dlOpen} onOpenChange={setDlOpen} rightId={right.id} editing={dlEdit} />
      <UploadDialog open={upOpen} onOpenChange={setUpOpen} rightId={right.id} />
      <ConfirmDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.kind === 'right' ? 'حذف الحق نهائيًا؟' : confirm?.kind === 'doc' ? 'حذف المستند؟' : 'حذف الموعد؟'}
        desc={confirm?.kind === 'right' ? `سيُحذف «${confirm.name}» مع جميع مستنداته ومواعيده وسجل إجراءاته.` : `سيُحذف «${confirm?.name ?? ''}» ولا يمكن استعادته.`}
        onConfirm={onConfirm} />
    </div>
  );
}

function Item({ k, v, gold }: { k: string; v: string; gold?: boolean }) {
  return (
    <div className={cn(gold && 'border-r-2 border-[#C5A46D]/50 pr-3')}>
      <dt className="text-[11px] text-muted-foreground">{k}</dt>
      <dd className="mt-1 text-sm font-medium">{v}</dd>
    </div>
  );
}
