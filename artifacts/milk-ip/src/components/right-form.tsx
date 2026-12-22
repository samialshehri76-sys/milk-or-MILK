import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Paperclip, X } from 'lucide-react';
import { useLocation } from 'wouter';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useStore, readFileAsDoc } from '@/lib/store';
import { EXTRA_FIELDS, STATUSES, STATUS_LABELS, TYPES, TYPE_ICONS, TYPE_LABELS, fmtSize } from '@/lib/labels';
import type { DocFile, RightStatus, RightType } from '@/lib/types';
import { cn } from '@/lib/utils';

type Pending = Omit<DocFile, 'id' | 'rightId' | 'uploadedAt'>;
const empty = { name: '', type: 'trademark' as RightType, regNumber: '', owner: '', filingDate: '', registrationDate: '', expiryDate: '', status: 'draft' as RightStatus, notes: '' };

export function RightFormSheet() {
  const { formState, closeRightForm, addRight, updateRight } = useStore();
  const editing = formState.editing;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [f, setF] = useState(empty);
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Pending[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!formState.open) return;
    if (editing) {
      setF({ name: editing.name, type: editing.type, regNumber: editing.regNumber, owner: editing.owner, filingDate: editing.filingDate, registrationDate: editing.registrationDate ?? '', expiryDate: editing.expiryDate ?? '', status: editing.status, notes: editing.notes });
      setExtra(editing.extra);
    } else {
      setF(empty);
      setExtra({});
    }
    setFiles([]);
    setErrors({});
  }, [formState.open, editing]);

  const set = (k: keyof typeof empty, v: string) => setF((p) => ({ ...p, [k]: v }));

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const docs = await Promise.all(Array.from(list).map((x) => readFileAsDoc(x, '', 'أخرى')));
    setFiles((p) => [...p, ...docs.map(({ rightId: _r, ...rest }) => rest)]);
  }

  function submit() {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = 'اسم الحق مطلوب';
    if (!f.owner.trim()) e.owner = 'اسم المالك مطلوب';
    if (!f.filingDate) e.filingDate = 'تاريخ الإيداع مطلوب';
    if (f.expiryDate && f.filingDate && f.expiryDate < f.filingDate) e.expiryDate = 'تاريخ الانتهاء يسبق تاريخ الإيداع';
    setErrors(e);
    if (Object.keys(e).length) return;
    const keys = EXTRA_FIELDS[f.type].map((x) => x.key);
    const cleanExtra = Object.fromEntries(keys.map((k) => [k, extra[k] ?? '']));
    const payload = { ...f, name: f.name.trim(), owner: f.owner.trim(), registrationDate: f.registrationDate || undefined, expiryDate: f.expiryDate || undefined, extra: cleanExtra };
    try {
      if (editing) {
        updateRight(editing.id, payload, files);
        toast({ title: 'حُفظت التعديلات', description: `تم تحديث بيانات «${payload.name}».` });
      } else {
        const r = addRight(payload, files);
        toast({ title: 'أُضيف الحق إلى المحفظة', description: `«${r.name}» متاح الآن ضمن محفظة الحقوق.` });
        navigate(`/app/rights/${r.id}`);
      }
      closeRightForm();
    } catch {
      toast({ title: 'تعذّر الحفظ', description: 'حدث خطأ غير متوقع، يرجى المحاولة مجددًا.', variant: 'destructive' });
    }
  }

  return (
    <Sheet open={formState.open} onOpenChange={(o) => !o && closeRightForm()}>
      <SheetContent side="left" dir="rtl" className="w-full sm:max-w-xl p-0 flex flex-col gap-0 bg-background border-r-0">
        <SheetHeader className="px-7 pt-7 pb-5 text-right border-b border-border bg-card">
          <p className="text-xs text-[#9C8763] font-medium">{editing ? 'تعديل سجل' : 'سجل جديد'}</p>
          <SheetTitle className="text-xl">{editing ? 'تعديل بيانات الحق' : 'إضافة حق جديد إلى المحفظة'}</SheetTitle>
          <SheetDescription>أدخل البيانات الجوهرية، وستظهر الحقول الخاصة تلقائيًا بحسب نوع الحق.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7">
          <div>
            <Label className="mb-3 block text-xs text-muted-foreground">نوع الحق</Label>
            <div className="grid grid-cols-5 gap-2">
              {TYPES.map((t) => {
                const Icon = TYPE_ICONS[t];
                const on = f.type === t;
                return (
                  <button key={t} type="button" data-testid={`button-type-${t}`} onClick={() => set('type', t)}
                    className={cn('flex flex-col items-center gap-2 rounded-xl border px-1 py-3 text-[11px] leading-tight transition-all duration-200',
                      on ? 'border-[#172B28] bg-[#172B28] text-[#F5F3EE] shadow-md' : 'border-border bg-card text-muted-foreground hover:border-[#C5A46D]/60 hover:text-foreground')}>
                    <Icon className={cn('size-4.5 stroke-[1.6]', on && 'text-[#C5A46D]')} />
                    {TYPE_LABELS[t]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="اسم الحق" error={errors.name} className="sm:col-span-2">
              <Input data-testid="input-name" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: علامة «نَخلة الواحة»" />
            </Field>
            <Field label="رقم التسجيل أو الطلب">
              <Input data-testid="input-reg" dir="ltr" className="text-right" value={f.regNumber} onChange={(e) => set('regNumber', e.target.value)} placeholder="TM-1446-000000" />
            </Field>
            <Field label="الحالة">
              <Select value={f.status} onValueChange={(v) => set('status', v)}>
                <SelectTrigger data-testid="select-status"><SelectValue /></SelectTrigger>
                <SelectContent dir="rtl">{STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="اسم المالك" error={errors.owner} className="sm:col-span-2">
              <Input data-testid="input-owner" value={f.owner} onChange={(e) => set('owner', e.target.value)} placeholder="الشخص الطبيعي أو الاعتباري المالك للحق" />
            </Field>
            <Field label="تاريخ الإيداع" error={errors.filingDate}>
              <Input data-testid="input-filing" type="date" value={f.filingDate} onChange={(e) => set('filingDate', e.target.value)} />
            </Field>
            <Field label="تاريخ التسجيل">
              <Input data-testid="input-registration" type="date" value={f.registrationDate} onChange={(e) => set('registrationDate', e.target.value)} />
            </Field>
            <Field label="تاريخ الانتهاء" error={errors.expiryDate}>
              <Input data-testid="input-expiry" type="date" value={f.expiryDate} onChange={(e) => set('expiryDate', e.target.value)} />
            </Field>
          </div>

          <div key={f.type} className="rise rounded-2xl border border-[#C5A46D]/30 bg-[#C5A46D]/[0.06] p-5">
            <p className="mb-4 text-xs font-semibold text-[#7D6334]">بيانات خاصة بـ{TYPE_LABELS[f.type]}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EXTRA_FIELDS[f.type].map((x) => (
                <Field key={x.key} label={x.label}>
                  {x.options ? (
                    <Select value={extra[x.key] || undefined} onValueChange={(v) => setExtra((p) => ({ ...p, [x.key]: v }))}>
                      <SelectTrigger data-testid={`select-${x.key}`} className="bg-card"><SelectValue placeholder="اختر" /></SelectTrigger>
                      <SelectContent dir="rtl">{x.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  ) : (
                    <Input data-testid={`input-${x.key}`} className="bg-card" value={extra[x.key] ?? ''} placeholder={x.placeholder} onChange={(e) => setExtra((p) => ({ ...p, [x.key]: e.target.value }))} />
                  )}
                </Field>
              ))}
            </div>
          </div>

          <Field label="ملاحظات">
            <Textarea data-testid="input-notes" rows={3} value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="ملاحظات داخلية للفريق القانوني" />
          </Field>

          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">إرفاق مستندات</Label>
            <button type="button" data-testid="button-attach" onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-card py-5 text-sm text-muted-foreground transition hover:border-[#C5A46D] hover:text-foreground">
              <Paperclip className="size-4" /> اختر ملفات من جهازك
            </button>
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
            <p className="mt-2 text-[11px] text-muted-foreground">تُحفظ الملفات حتى 400 ك.ب محليًا بالكامل، والأكبر تُحفظ بياناتها الوصفية فقط.</p>
            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((x, i) => (
                  <li key={i} className="flex items-center justify-between rounded-lg bg-card border border-border px-3 py-2 text-sm">
                    <span className="truncate">{x.name} <span className="text-muted-foreground text-xs">· {fmtSize(x.size)}</span></span>
                    <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive"><X className="size-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-card px-7 py-4">
          <Button data-testid="button-save-right" onClick={submit} className="px-6">{editing ? 'حفظ التعديلات' : 'إضافة الحق'}</Button>
          <Button variant="ghost" onClick={closeRightForm}>إلغاء</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Field({ label, error, children, className }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className="text-xs text-muted-foreground font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
