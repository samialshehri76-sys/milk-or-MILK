import { useMemo, useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import { ArrowUpDown, Eye, LayoutGrid, MoreHorizontal, Pencil, Plus, Rows3, Search, SearchX, Trash2, Briefcase } from 'lucide-react';
import { useStore } from '@/lib/store';
import { STATUSES, STATUS_LABELS, TYPES, TYPE_LABELS, TYPE_PLURAL, fmtDate } from '@/lib/labels';
import type { IPRight, RightStatus, RightType } from '@/lib/types';
import { PageHeader, StatusBadge, TypeMark, EmptyState, ConfirmDialog } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type SortKey = 'name' | 'filing' | 'expiry' | 'status';
const SORTS: Record<SortKey, string> = { name: 'الاسم', filing: 'تاريخ الإيداع', expiry: 'تاريخ الانتهاء', status: 'الحالة' };

export default function Rights() {
  const { rights, openRightForm, deleteRight } = useStore();
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [q, setQ] = useState('');
  const [type, setType] = useState<RightType | 'all'>((params.get('type') as RightType) || 'all');
  const [status, setStatus] = useState<RightStatus | 'all'>((params.get('status') as RightStatus) || 'all');
  const [sort, setSort] = useState<SortKey>('filing');
  const [dir, setDir] = useState<1 | -1>(-1);
  const [view, setView] = useState<'table' | 'grid'>(() => (localStorage.getItem('milk-view') as 'table' | 'grid') || 'table');
  const [toDelete, setToDelete] = useState<IPRight | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = rights.filter((r) => (type === 'all' || r.type === type) && (status === 'all' || r.status === status) &&
      (!s || r.name.toLowerCase().includes(s) || r.owner.toLowerCase().includes(s) || r.regNumber.toLowerCase().includes(s)));
    const val = (r: IPRight) => sort === 'name' ? r.name : sort === 'filing' ? r.filingDate : sort === 'expiry' ? (r.expiryDate ?? '9999') : String(STATUSES.indexOf(r.status));
    return out.sort((a, b) => val(a).localeCompare(val(b), 'ar') * dir);
  }, [rights, q, type, status, sort, dir]);

  const setV = (v: 'table' | 'grid') => { setView(v); localStorage.setItem('milk-view', v); };
  const filtered = q || type !== 'all' || status !== 'all';
  const clear = () => { setQ(''); setType('all'); setStatus('all'); };

  const Actions = ({ r }: { r: IPRight }) => (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button data-testid={`button-actions-${r.id}`} onClick={(e) => e.stopPropagation()} className="grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"><MoreHorizontal className="size-4" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 rounded-xl" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => navigate(`/app/rights/${r.id}`)} className="gap-2"><Eye className="size-4" /> عرض التفاصيل</DropdownMenuItem>
        <DropdownMenuItem onClick={() => openRightForm(r)} className="gap-2"><Pencil className="size-4" /> تعديل</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setToDelete(r)} className="gap-2 text-destructive focus:text-destructive"><Trash2 className="size-4" /> حذف</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div>
      <PageHeader eyebrow="المحفظة" title="محفظة الحقوق" desc="سجل موحد لجميع حقوق الملكية الفكرية التي يديرها المكتب، بأنواعها الخمسة."
        actions={<Button data-testid="button-new-right" onClick={() => openRightForm()} className="gap-2 rounded-xl"><Plus className="size-4" /> إضافة حق</Button>} />

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {(['all', ...TYPES] as const).map((t) => {
          const n = t === 'all' ? rights.length : rights.filter((r) => r.type === t).length;
          return (
            <button key={t} data-testid={`filter-type-${t}`} onClick={() => setType(t)}
              className={cn('shrink-0 rounded-full border px-4 py-1.5 text-sm transition', type === t ? 'border-[#172B28] bg-[#172B28] text-[#F5F3EE]' : 'border-border bg-card text-muted-foreground hover:text-foreground hover:border-[#C5A46D]/50')}>
              {t === 'all' ? 'الكل' : TYPE_PLURAL[t]} <span className={cn('num mr-1 text-xs', type === t ? 'text-[#C5A46D]' : 'opacity-60')}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-card-border bg-card p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input data-testid="input-search-rights" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالاسم أو المالك أو رقم التسجيل" className="h-10 w-full rounded-xl bg-muted/50 pr-10 pl-3 text-sm outline-none transition focus:bg-background focus:ring-2 focus:ring-[#C5A46D]/30" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={status} onValueChange={(v) => setStatus(v as RightStatus | 'all')}>
            <SelectTrigger data-testid="select-filter-status" className="h-10 w-40 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent dir="rtl"><SelectItem value="all">جميع الحالات</SelectItem>{STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger data-testid="select-sort" className="h-10 w-40 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent dir="rtl">{(Object.keys(SORTS) as SortKey[]).map((s) => <SelectItem key={s} value={s}>ترتيب: {SORTS[s]}</SelectItem>)}</SelectContent>
          </Select>
          <button data-testid="button-sort-dir" onClick={() => setDir((d) => (d === 1 ? -1 : 1))} title={dir === 1 ? 'تصاعدي' : 'تنازلي'} className="grid size-10 place-items-center rounded-xl border border-border transition hover:bg-muted"><ArrowUpDown className={cn('size-4 transition', dir === 1 && 'rotate-180')} /></button>
          <div className="flex rounded-xl border border-border p-0.5">
            <button data-testid="button-view-table" onClick={() => setV('table')} className={cn('grid size-9 place-items-center rounded-lg transition', view === 'table' ? 'bg-[#172B28] text-[#F5F3EE]' : 'text-muted-foreground')}><Rows3 className="size-4" /></button>
            <button data-testid="button-view-grid" onClick={() => setV('grid')} className={cn('grid size-9 place-items-center rounded-lg transition', view === 'grid' ? 'bg-[#172B28] text-[#F5F3EE]' : 'text-muted-foreground')}><LayoutGrid className="size-4" /></button>
          </div>
        </div>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">عرض <span className="num">{list.length}</span> من <span className="num">{rights.length}</span> حقًا{filtered && <button onClick={clear} className="mr-2 text-[#7D6334] hover:underline">مسح عوامل التصفية</button>}</p>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-card">
          {rights.length === 0
            ? <EmptyState icon={Briefcase} title="المحفظة فارغة" desc="ابدأ بإضافة أول حق ملكية فكرية لعملائك؛ ستظهر هنا جميع العلامات والبراءات والمصنفات." action={<Button onClick={() => openRightForm()} className="gap-2"><Plus className="size-4" /> إضافة أول حق</Button>} />
            : <EmptyState icon={SearchX} title="لا توجد حقوق مطابقة" desc="جرّب تعديل كلمات البحث أو إزالة بعض عوامل التصفية." action={<Button variant="outline" onClick={clear}>مسح عوامل التصفية</Button>} />}
        </div>
      ) : view === 'table' ? (
        <div className="overflow-x-auto rounded-2xl border border-card-border bg-card">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="px-5 py-3.5 text-right font-medium">الحق</th>
                <th className="px-3 py-3.5 text-right font-medium">النوع</th>
                <th className="px-3 py-3.5 text-right font-medium">رقم التسجيل / الطلب</th>
                <th className="px-3 py-3.5 text-right font-medium">تاريخ الإيداع</th>
                <th className="px-3 py-3.5 text-right font-medium">تاريخ الانتهاء</th>
                <th className="px-3 py-3.5 text-right font-medium">الحالة</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} data-testid={`row-right-${r.id}`} onClick={() => navigate(`/app/rights/${r.id}`)} className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-[#F5F3EE]/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <TypeMark type={r.type} size="sm" />
                      <div className="min-w-0"><p className="truncate font-medium max-w-[260px]">{r.name}</p><p className="truncate text-xs text-muted-foreground max-w-[260px]">{r.owner}</p></div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-muted-foreground">{TYPE_LABELS[r.type]}</td>
                  <td className="px-3 py-3.5"><span className="num text-xs text-foreground/80">{r.regNumber || '—'}</span></td>
                  <td className="px-3 py-3.5 text-muted-foreground">{fmtDate(r.filingDate)}</td>
                  <td className="px-3 py-3.5 text-muted-foreground">{fmtDate(r.expiryDate)}</td>
                  <td className="px-3 py-3.5"><StatusBadge status={r.status} /></td>
                  <td className="px-3"><Actions r={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r, i) => (
            <Link key={r.id} href={`/app/rights/${r.id}`} data-testid={`card-right-${r.id}`} style={{ animationDelay: `${i * 30}ms` }}
              className="rise group flex flex-col rounded-2xl border border-card-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A46D]/50 hover:shadow-[var(--shadow-lg)]">
              <div className="flex items-start justify-between gap-2">
                <TypeMark type={r.type} />
                <div className="flex items-center gap-1"><StatusBadge status={r.status} /><Actions r={r} /></div>
              </div>
              <p className="mt-4 text-[11px] text-[#9C8763]">{TYPE_LABELS[r.type]}</p>
              <h3 className="mt-1 font-semibold leading-snug line-clamp-2">{r.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground truncate">{r.owner}</p>
              <div className="mt-auto pt-5">
                <div className="gold-rule mb-3 opacity-60" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="num">{r.regNumber || '—'}</span>
                  <span>{r.expiryDate ? `ينتهي ${fmtDate(r.expiryDate)}` : `أودع ${fmtDate(r.filingDate)}`}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)} title="حذف الحق من المحفظة؟"
        desc={`سيُحذف «${toDelete?.name ?? ''}» نهائيًا مع جميع المواعيد والمستندات وسجل الإجراءات المرتبطة به. لا يمكن التراجع عن هذا الإجراء.`}
        onConfirm={() => { if (toDelete) { deleteRight(toDelete.id); toast({ title: 'حُذف الحق', description: toDelete.name }); setToDelete(null); } }} />
    </div>
  );
}
