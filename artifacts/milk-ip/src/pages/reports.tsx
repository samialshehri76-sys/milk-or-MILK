import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '@/lib/store';
import { STATUSES, STATUS_DOT, STATUS_LABELS, TYPES, TYPE_COLORS, TYPE_LABELS, TYPE_PLURAL, fmtDate, EXTRA_FIELDS } from '@/lib/labels';
import { PageHeader, Panel } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const tip = { borderRadius: 12, border: '1px solid #e5e0d4', direction: 'rtl' as const, fontFamily: 'inherit' };

export default function Reports() {
  const { rights, deadlines, documents, settings } = useStore();
  const { toast } = useToast();
  const [gran, setGran] = useState<'year' | 'quarter'>('year');

  const byType = TYPES.map((t) => ({ name: TYPE_PLURAL[t], value: rights.filter((r) => r.type === t).length, color: TYPE_COLORS[t] }));
  const byStatus = STATUSES.map((s) => ({ name: STATUS_LABELS[s], value: rights.filter((r) => r.status === s).length, color: STATUS_DOT[s] }));
  const expiring = useMemo(() => {
    const m: Record<string, number> = {};
    rights.forEach((r) => {
      if (!r.expiryDate) return;
      const y = r.expiryDate.slice(0, 4);
      const k = gran === 'year' ? y : `${y} ر${Math.floor(Number(r.expiryDate.slice(5, 7)) / 3.01) + 1}`;
      m[k] = (m[k] ?? 0) + 1;
    });
    return Object.keys(m).sort().map((k) => ({ k, n: m[k] }));
  }, [rights, gran]);
  const owners = useMemo(() => {
    const m: Record<string, number> = {};
    rights.forEach((r) => (m[r.owner] = (m[r.owner] ?? 0) + 1));
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => ({ name, n }));
  }, [rights]);

  function exportCsv() {
    const head = ['اسم الحق', 'النوع', 'رقم التسجيل/الطلب', 'المالك', 'تاريخ الإيداع', 'تاريخ التسجيل', 'تاريخ الانتهاء', 'الحالة', 'بيانات خاصة', 'عدد المستندات', 'المواعيد المفتوحة', 'ملاحظات'];
    const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = rights.map((r) => [r.name, TYPE_LABELS[r.type], r.regNumber, r.owner, r.filingDate, r.registrationDate ?? '', r.expiryDate ?? '', STATUS_LABELS[r.status],
      EXTRA_FIELDS[r.type].map((f) => `${f.label}: ${r.extra[f.key] || '—'}`).join(' | '),
      String(documents.filter((d) => d.rightId === r.id).length), String(deadlines.filter((d) => d.rightId === r.id && !d.completed).length), r.notes].map(esc).join(','));
    const blob = new Blob(['\uFEFF' + [head.map(esc).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `milk-portfolio-2026-12-21.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast({ title: 'صُدّر ملخص المحفظة', description: `${rights.length} سجلًا بصيغة CSV.` });
  }

  const registered = rights.filter((r) => r.status === 'registered').length;
  const stats = [
    ['إجمالي الحقوق', rights.length], ['نسبة المسجل', rights.length ? `${((registered / rights.length) * 100).toFixed(1)}%` : '0%'],
    ['المواعيد المفتوحة', deadlines.filter((d) => !d.completed).length], ['المستندات', documents.length],
  ];

  return (
    <div>
      <PageHeader eyebrow="التحليلات" title="التقارير" desc={`تقرير محفظة ${settings.firmName} حتى ${fmtDate('2026-12-21')}.`}
        actions={<>
          <Button data-testid="button-export-csv" onClick={exportCsv} className="gap-2 rounded-xl no-print"><Download className="size-4" /> تصدير CSV</Button>
          <Button data-testid="button-print" variant="outline" onClick={() => window.print()} className="gap-2 rounded-xl no-print"><Printer className="size-4" /> طباعة التقرير</Button>
        </>} />

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-card-border bg-border md:grid-cols-4">
        {stats.map(([l, v]) => <div key={String(l)} className="bg-card px-6 py-5"><p className="text-xs text-muted-foreground">{l}</p><p className="num mt-2 text-2xl font-semibold text-right">{v}</p></div>)}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="توزيع المحفظة حسب النوع">
          <div className="h-72 px-4 pb-6">
            <ResponsiveContainer>
              <BarChart data={byType} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid horizontal={false} stroke="#ebe6da" />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} reversed />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={12} orientation="right" width={110} />
                <Tooltip cursor={{ fill: '#F5F3EE' }} contentStyle={tip} formatter={(v: number) => [`${v} حق`, '']} />
                <Bar dataKey="value" radius={[6, 0, 0, 6]} maxBarSize={26}>{byType.map((d) => <Cell key={d.name} fill={d.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="توزيع الحالات">
          <div className="grid items-center gap-2 px-6 pb-6 sm:grid-cols-2">
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byStatus.filter((d) => d.value)} dataKey="value" nameKey="name" outerRadius={95} innerRadius={50} stroke="#fff" strokeWidth={2}>
                    {byStatus.filter((d) => d.value).map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tip} formatter={(v: number) => [`${v} حق`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2">{byStatus.map((d) => <li key={d.name} className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-full" style={{ background: d.color }} /><span className="flex-1 text-foreground/80">{d.name}</span><span className="num font-medium">{d.value}</span></li>)}</ul>
          </div>
        </Panel>

        <Panel title="الحقوق المنتهية حسب الفترة" action={
          <div className="flex rounded-lg bg-muted p-0.5 text-xs no-print">
            {(['year', 'quarter'] as const).map((g) => <button key={g} data-testid={`button-gran-${g}`} onClick={() => setGran(g)} className={cn('rounded-md px-3 py-1.5 transition', gran === g ? 'bg-card font-medium shadow-sm' : 'text-muted-foreground')}>{g === 'year' ? 'سنوي' : 'ربع سنوي'}</button>)}
          </div>}>
          <div className="h-72 px-4 pb-6">
            <ResponsiveContainer>
              <BarChart data={expiring}>
                <CartesianGrid vertical={false} stroke="#ebe6da" />
                <XAxis dataKey="k" tickLine={false} axisLine={false} fontSize={11} reversed />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} orientation="right" width={28} />
                <Tooltip cursor={{ fill: '#F5F3EE' }} contentStyle={tip} formatter={(v: number) => [`${v} حق`, 'ينتهي']} />
                <Bar dataKey="n" radius={[6, 6, 0, 0]} maxBarSize={36}>{expiring.map((d) => <Cell key={d.k} fill={d.k.slice(0, 4) <= '2027' ? '#C5A46D' : '#354943'} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="أكثر الملاك حيازة للحقوق">
          <ol className="space-y-4 px-6 pb-6">
            {owners.map((o, i) => (
              <li key={o.name}>
                <div className="mb-1.5 flex items-center justify-between text-sm"><span className="flex items-center gap-3"><span className="num w-5 text-xs text-[#9C8763]">{i + 1}</span>{o.name}</span><span className="num font-medium">{o.n}</span></div>
                <div className="mr-8 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[#172B28]" style={{ width: `${(o.n / (owners[0]?.n || 1)) * 100}%` }} /></div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
