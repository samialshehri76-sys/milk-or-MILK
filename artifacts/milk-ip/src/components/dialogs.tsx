import { useEffect, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useStore, readFileAsDoc } from '@/lib/store';
import { DEADLINE_CATS, DOC_CATEGORIES, fmtSize } from '@/lib/labels';
import type { Deadline, DeadlineCategory } from '@/lib/types';
import { Field } from './right-form';

function RightSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { rights } = useStore();
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger data-testid="select-right"><SelectValue placeholder="اختر الحق المرتبط" /></SelectTrigger>
      <SelectContent dir="rtl" className="max-h-72">{rights.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function DeadlineDialog({ open, onOpenChange, rightId, editing }: { open: boolean; onOpenChange: (o: boolean) => void; rightId?: string; editing?: Deadline }) {
  const { addDeadline, updateDeadline } = useStore();
  const { toast } = useToast();
  const [f, setF] = useState({ rightId: '', title: '', category: 'legal' as DeadlineCategory, dueDate: '', notes: '', reviewed: false });
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    if (editing) setF({ rightId: editing.rightId, title: editing.title, category: editing.category, dueDate: editing.dueDate, notes: editing.notes, reviewed: editing.reviewed });
    else setF({ rightId: rightId ?? '', title: '', category: 'legal', dueDate: '', notes: '', reviewed: false });
  }, [open, editing, rightId]);

  function save() {
    if (!f.rightId || !f.title.trim() || !f.dueDate) return setErr('يرجى تحديد الحق والعنوان وتاريخ الاستحقاق.');
    if (editing) {
      updateDeadline(editing.id, { ...f, title: f.title.trim() });
      toast({ title: 'حُدّث الموعد' });
    } else {
      addDeadline({ ...f, title: f.title.trim(), completed: false });
      toast({ title: 'أُضيف الموعد', description: 'سيظهر في جدول المواعيد ولوحة التحكم.' });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="rounded-2xl sm:max-w-lg">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{editing ? 'تعديل الموعد' : 'إضافة موعد أو مهلة'}</DialogTitle>
          <DialogDescription className="leading-relaxed">لا تحتسب المنصة المهل النظامية تلقائيًا. أدخل التاريخ وفق الإشعار الرسمي أو تقديرك المهني، ثم علّمه كمُراجَع.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          {!rightId && <Field label="الحق المرتبط"><RightSelect value={f.rightId} onChange={(v) => setF({ ...f, rightId: v })} /></Field>}
          <Field label="عنوان الموعد"><Input data-testid="input-deadline-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="مثال: تقديم الرد على الاعتراض" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="التصنيف">
              <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v as DeadlineCategory })}>
                <SelectTrigger data-testid="select-deadline-cat"><SelectValue /></SelectTrigger>
                <SelectContent dir="rtl">{(Object.keys(DEADLINE_CATS) as DeadlineCategory[]).map((c) => <SelectItem key={c} value={c}>{DEADLINE_CATS[c]}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="تاريخ الاستحقاق"><Input data-testid="input-deadline-date" type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
          </div>
          <Field label="ملاحظات ومصدر التاريخ"><Textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="مثال: وفق الإشعار الوارد بتاريخ..." /></Field>
          <label className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
            <span>تمت مراجعة التاريخ والتحقق منه</span>
            <Switch data-testid="switch-reviewed" checked={f.reviewed} onCheckedChange={(v) => setF({ ...f, reviewed: v })} />
          </label>
          {err && <p className="text-xs text-destructive">{err}</p>}
        </div>
        <DialogFooter className="gap-2 sm:justify-start">
          <Button data-testid="button-save-deadline" onClick={save}>{editing ? 'حفظ' : 'إضافة الموعد'}</Button>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>إلغاء</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UploadDialog({ open, onOpenChange, rightId }: { open: boolean; onOpenChange: (o: boolean) => void; rightId?: string }) {
  const { addDocument } = useStore();
  const { toast } = useToast();
  const [rid, setRid] = useState('');
  const [cat, setCat] = useState(DOC_CATEGORIES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) { setRid(rightId ?? ''); setFile(null); setCat(DOC_CATEGORIES[0]); }
  }, [open, rightId]);

  async function save() {
    if (!rid || !file) return;
    setBusy(true);
    const doc = await readFileAsDoc(file, rid, cat);
    addDocument(doc);
    setBusy(false);
    toast({ title: 'أُرفق المستند', description: doc.dataUrl ? file.name : `${file.name} — حُفظت البيانات الوصفية فقط لكبر الحجم.` });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="rounded-2xl sm:max-w-lg">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>إرفاق مستند</DialogTitle>
          <DialogDescription>يُحفظ المستند محليًا في متصفحك ويرتبط بالحق المختار.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          {!rightId && <Field label="الحق المرتبط"><RightSelect value={rid} onChange={setRid} /></Field>}
          <Field label="تصنيف المستند">
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger data-testid="select-doc-cat"><SelectValue /></SelectTrigger>
              <SelectContent dir="rtl">{DOC_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <button type="button" data-testid="button-pick-file" onClick={() => ref.current?.click()} className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-input bg-muted/30 py-8 text-sm transition hover:border-[#C5A46D] hover:bg-[#C5A46D]/[0.05]">
            <UploadCloud className="size-7 text-[#C5A46D] stroke-[1.4]" />
            {file ? <span className="font-medium">{file.name} <span className="text-muted-foreground">· {fmtSize(file.size)}</span></span> : <span className="text-muted-foreground">انقر لاختيار ملف</span>}
          </button>
          <input ref={ref} type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <DialogFooter className="gap-2 sm:justify-start">
          <Button data-testid="button-save-doc" disabled={!rid || !file || busy} onClick={save}>رفع المستند</Button>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>إلغاء</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
