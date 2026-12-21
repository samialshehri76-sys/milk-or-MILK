import { useEffect, useState } from 'react';
import { Bell, Building2, Database, Download, RotateCcw } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader, Panel, ConfirmDialog } from '@/components/bits';
import { Field } from '@/components/right-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const store = useStore();
  const { settings, updateSettings, resetDemo } = store;
  const { toast } = useToast();
  const [f, setF] = useState(settings);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => setF(settings), [settings]);

  const dirty = JSON.stringify(f) !== JSON.stringify(settings);

  function save() {
    if (!f.firmName.trim() || !f.lawyerName.trim()) { toast({ title: 'بيانات ناقصة', description: 'اسم المكتب واسم المحامي مطلوبان.', variant: 'destructive' }); return; }
    updateSettings({ ...f, alertDays: Math.max(1, Math.min(365, Number(f.alertDays) || 30)) });
    toast({ title: 'حُفظت الإعدادات', description: 'تم تحديث ملف المكتب في جميع الصفحات.' });
  }

  function backup() {
    const { rights, deadlines, documents, actions, activities, notices } = store;
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), rights, deadlines, documents, actions, activities, notices, settings }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'milk-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast({ title: 'أُنشئت نسخة احتياطية' });
  }

  return (
    <div className="max-w-4xl">
      <PageHeader eyebrow="الحساب" title="الإعدادات" desc="ملف المكتب، تفضيلات التنبيه، وإدارة البيانات المحفوظة في هذا المتصفح." />
      <div className="space-y-6">
        <Panel title="ملف المكتب" icon={Building2}>
          <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
            <Field label="اسم المكتب" className="sm:col-span-2"><Input data-testid="input-firm" value={f.firmName} onChange={(e) => setF({ ...f, firmName: e.target.value })} /></Field>
            <Field label="اسم المحامي الرئيسي"><Input data-testid="input-lawyer" value={f.lawyerName} onChange={(e) => setF({ ...f, lawyerName: e.target.value })} /></Field>
            <Field label="المسمى الوظيفي"><Input data-testid="input-title" value={f.jobTitle} onChange={(e) => setF({ ...f, jobTitle: e.target.value })} /></Field>
            <Field label="المدينة"><Input data-testid="input-city" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
            <Field label="البريد الإلكتروني"><Input data-testid="input-email" type="email" dir="ltr" className="text-right" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          </div>
        </Panel>

        <Panel title="تفضيلات التنبيه" icon={Bell}>
          <div className="space-y-4 px-6 pb-6">
            <label className="flex items-center justify-between rounded-xl border border-border px-4 py-3.5">
              <div><p className="text-sm font-medium">تفعيل التنبيهات</p><p className="text-xs text-muted-foreground">إنشاء إشعارات عند إضافة مواعيد أو حقوق تتطلب إجراءً.</p></div>
              <Switch data-testid="switch-alerts" checked={f.alertsEnabled} onCheckedChange={(v) => setF({ ...f, alertsEnabled: v })} />
            </label>
            <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3.5">
              <div><p className="text-sm font-medium">أيام التنبيه المسبق</p><p className="text-xs text-muted-foreground">تُبرز المواعيد الواقعة ضمن هذه المدة.</p></div>
              <Input data-testid="input-alert-days" type="number" min={1} max={365} className="w-24 text-center" value={f.alertDays} onChange={(e) => setF({ ...f, alertDays: Number(e.target.value) })} />
            </div>
          </div>
        </Panel>

        <div className="sticky bottom-4 z-10 flex items-center justify-between rounded-2xl border border-card-border bg-card/95 px-5 py-3 shadow-[var(--shadow-lg)] backdrop-blur">
          <p className="text-xs text-muted-foreground">{dirty ? 'لديك تغييرات غير محفوظة' : 'جميع التغييرات محفوظة'}</p>
          <div className="flex gap-2">
            {dirty && <Button variant="ghost" onClick={() => setF(settings)}>تجاهل</Button>}
            <Button data-testid="button-save-settings" disabled={!dirty} onClick={save} className="rounded-xl px-6">حفظ الإعدادات</Button>
          </div>
        </div>

        <Panel title="إدارة البيانات" icon={Database}>
          <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
            <button data-testid="button-backup" onClick={backup} className="flex items-start gap-3 rounded-xl border border-border p-4 text-right transition hover:border-[#C5A46D]/60 hover:bg-[#F5F3EE]/60">
              <Download className="mt-0.5 size-4 text-[#C5A46D]" /><div><p className="text-sm font-medium">تصدير نسخة احتياطية</p><p className="text-xs text-muted-foreground">ملف JSON يضم جميع البيانات.</p></div>
            </button>
            <button data-testid="button-reset" onClick={() => setConfirm(true)} className="flex items-start gap-3 rounded-xl border border-destructive/25 p-4 text-right transition hover:bg-destructive/[0.04]">
              <RotateCcw className="mt-0.5 size-4 text-destructive" /><div><p className="text-sm font-medium text-destructive">إعادة ضبط البيانات التجريبية</p><p className="text-xs text-muted-foreground">استبدال كل البيانات الحالية بالبيانات الافتراضية.</p></div>
            </button>
          </div>
        </Panel>
      </div>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="إعادة ضبط جميع البيانات؟" desc="ستُحذف جميع الحقوق والمواعيد والمستندات والإعدادات الحالية وتُستبدل بالبيانات التجريبية. ننصح بتصدير نسخة احتياطية أولًا." confirmLabel="إعادة الضبط"
        onConfirm={() => { resetDemo(); setConfirm(false); toast({ title: 'أُعيد ضبط البيانات' }); }} />
    </div>
  );
}
