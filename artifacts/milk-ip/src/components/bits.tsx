import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Download, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_LABELS, STATUS_STYLES, STATUS_DOT, TYPE_ICONS, TYPE_LABELS } from '@/lib/labels';
import type { RightStatus, RightType, DocFile } from '@/lib/types';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function StatusBadge({ status, className }: { status: RightStatus; className?: string }) {
  return (
    <span data-testid={`status-${status}`} className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', STATUS_STYLES[status], className)}>
      <span className="size-1.5 rounded-full" style={{ background: STATUS_DOT[status] }} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function TypeMark({ type, size = 'md' }: { type: RightType; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = TYPE_ICONS[type];
  const s = size === 'sm' ? 'size-8' : size === 'lg' ? 'size-14' : 'size-10';
  const i = size === 'sm' ? 'size-3.5' : size === 'lg' ? 'size-6' : 'size-4.5';
  return (
    <span className={cn('inline-grid place-items-center shrink-0 rounded-xl bg-primary/[0.06] text-primary ring-1 ring-inset ring-primary/10', s)} title={TYPE_LABELS[type]}>
      <Icon className={cn(i, 'stroke-[1.6]')} />
    </span>
  );
}

export function PageHeader({ eyebrow, title, desc, actions }: { eyebrow?: string; title: string; desc?: string; actions?: ReactNode }) {
  return (
    <div className="rise flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
      <div>
        {eyebrow && <p className="text-xs font-medium tracking-wide text-[#9C8763] mb-2">{eyebrow}</p>}
        <h1 className="text-2xl md:text-[1.75rem] font-semibold text-foreground leading-tight">{title}</h1>
        {desc && <p className="mt-2 text-sm text-muted-foreground max-w-2xl leading-relaxed">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className, title, action, icon: Icon }: { children: ReactNode; className?: string; title?: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <section className={cn('min-w-0 rounded-2xl border border-card-border bg-card shadow-[var(--shadow-sm)]', className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-4">
          <h2 className="flex items-center gap-2 text-[0.95rem] font-semibold">
            {Icon && <Icon className="size-4 text-[#C5A46D] stroke-[1.8]" />}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, desc, action }: { icon: LucideIcon; title: string; desc: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6" data-testid="empty-state">
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-full border border-dashed border-[#C5A46D]/40" />
        <div className="grid size-14 place-items-center rounded-full bg-[#F5F3EE] ring-1 ring-[#C5A46D]/30">
          <Icon className="size-6 text-[#354943] stroke-[1.5]" />
        </div>
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground leading-relaxed">{desc}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({ open, onOpenChange, title, desc, confirmLabel = 'تأكيد الحذف', onConfirm }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; desc: string; confirmLabel?: string; onConfirm: () => void }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent dir="rtl" className="rounded-2xl">
        <AlertDialogHeader className="text-right sm:text-right">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">{desc}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:justify-start sm:space-x-0">
          <AlertDialogAction data-testid="button-confirm" onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{confirmLabel}</AlertDialogAction>
          <AlertDialogCancel data-testid="button-cancel">تراجع</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DocIcon({ mime }: { mime: string }) {
  const img = mime.startsWith('image/');
  const Icon = img ? ImageIcon : FileText;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#F5F3EE] ring-1 ring-border">
      <Icon className="size-4.5 text-[#354943] stroke-[1.6]" />
    </span>
  );
}

export function docOpen(doc: DocFile, mode: 'view' | 'download') {
  if (!doc.dataUrl) return false;
  if (mode === 'download') {
    const a = document.createElement('a');
    a.href = doc.dataUrl;
    a.download = doc.name;
    a.click();
  } else {
    const w = window.open();
    if (w) {
      if (doc.mime.startsWith('image/')) w.document.write(`<img src="${doc.dataUrl}" style="max-width:100%">`);
      else w.document.write(`<iframe src="${doc.dataUrl}" style="border:0;width:100%;height:100vh"></iframe>`);
    }
  }
  return true;
}

export function DocActions({ doc, onMissing }: { doc: DocFile; onMissing: () => void }) {
  return (
    <>
      <button data-testid={`button-view-doc-${doc.id}`} onClick={() => docOpen(doc, 'view') || onMissing()} className="grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground" title="معاينة">
        <Eye className="size-4" />
      </button>
      <button data-testid={`button-download-doc-${doc.id}`} onClick={() => docOpen(doc, 'download') || onMissing()} className="grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground" title="تنزيل">
        <Download className="size-4" />
      </button>
    </>
  );
}
