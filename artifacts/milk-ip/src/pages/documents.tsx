import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { FileStack, Search, Trash2, UploadCloud, SearchX } from 'lucide-react';
import { useStore } from '@/lib/store';
import { DOC_CATEGORIES, fmtDate, fmtSize } from '@/lib/labels';
import type { DocFile } from '@/lib/types';
import { PageHeader, EmptyState, ConfirmDialog, DocIcon, DocActions } from '@/components/bits';
import { UploadDialog } from '@/components/dialogs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function Documents() {
  const { documents, rights, rightById, deleteDocument } = useStore();
  const { toast } = useToast();
  const [q, setQ] = useState('');
  const [rid, setRid] = useState('all');
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<DocFile | null>(null);

  const list = useMemo(() => documents.filter((d) => (rid === 'all' || d.rightId === rid) && (cat === 'all' || d.category === cat) &&
    (!q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()) || (rightById(d.rightId)?.name ?? '').includes(q.trim())))
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)), [documents, rid, cat, q, rightById]);

  const total = documents.reduce((s, d) => s + d.size, 0);
  const missing = () => toast({ title: 'المحتوى غير متاح', description: 'حُفظت البيانات الوصفية لهذا المستند فقط.' });

  return (
    <div>
      <PageHeader eyebrow="الأرشيف" title="المستندات" desc={`مكتبة موحدة تضم ${documents.length} مستندًا بحجم إجمالي ${fmtSize(total)} عبر جميع الحقوق.`}
        actions={<Button data-testid="button-upload" onClick={() => setOpen(true)} className="gap-2 rounded-xl"><UploadCloud className="size-4" /> رفع مستند</Button>} />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-card-border bg-card p-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input data-testid="input-search-docs" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم المستند أو الحق" className="h-10 w-full rounded-xl bg-muted/50 pr-10 pl-3 text-sm outline-none focus:ring-2 focus:ring-[#C5A46D]/30" />
        </div>
        <Select value={rid} onValueChange={setRid}>
          <SelectTrigger data-testid="select-doc-right" className="h-10 rounded-xl md:w-64"><SelectValue /></SelectTrigger>
          <SelectContent dir="rtl" className="max-h-72"><SelectItem value="all">جميع الحقوق</SelectItem>{rights.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger data-testid="select-doc-category" className="h-10 rounded-xl md:w-48"><SelectValue /></SelectTrigger>
          <SelectContent dir="rtl"><SelectItem value="all">جميع التصنيفات</SelectItem>{DOC_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-card-border bg-card">
        {list.length === 0 ? (documents.length === 0
          ? <EmptyState icon={FileStack} title="المكتبة فارغة" desc="ارفع شهادات التسجيل والمراسلات لتكون مرجعًا موحدًا للفريق." action={<Button onClick={() => setOpen(true)}>رفع أول مستند</Button>} />
          : <EmptyState icon={SearchX} title="لا مستندات مطابقة" desc="عدّل البحث أو عوامل التصفية." />) : (
          <ul className="divide-y divide-border">
            {list.map((d) => (
              <li key={d.id} data-testid={`row-doc-${d.id}`} className="flex flex-wrap items-center gap-4 px-5 py-3.5 transition hover:bg-[#F5F3EE]/50">
                <DocIcon mime={d.mime} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.name}</p>
                  <p className="truncate text-xs text-muted-foreground"><Link href={`/app/rights/${d.rightId}`} className="hover:text-[#7D6334]">{rightById(d.rightId)?.name}</Link></p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">{d.category}</span>
                <span className="w-20 text-xs text-muted-foreground">{fmtSize(d.size)}</span>
                <span className="w-32 text-xs text-muted-foreground">{fmtDate(d.uploadedAt)}</span>
                <div className="flex items-center">
                  <DocActions doc={d} onMissing={missing} />
                  <button data-testid={`button-delete-${d.id}`} onClick={() => setDel(d)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <UploadDialog open={open} onOpenChange={setOpen} rightId={rid !== 'all' ? rid : undefined} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title="حذف المستند؟" desc={`سيُحذف «${del?.name ?? ''}» نهائيًا من المكتبة.`}
        onConfirm={() => { if (del) { deleteDocument(del.id); toast({ title: 'حُذف المستند' }); setDel(null); } }} />
    </div>
  );
}
