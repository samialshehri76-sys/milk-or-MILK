import { Award, Lightbulb, BookOpen, Shapes, Lock, type LucideIcon } from 'lucide-react';
import type { RightType, RightStatus, DeadlineCategory } from './types';

export const TODAY = new Date('2026-12-21T09:00:00');
export const TODAY_ISO = '2026-12-21';

export const TYPE_LABELS: Record<RightType, string> = {
  trademark: 'علامة تجارية',
  patent: 'براءة اختراع',
  copyright: 'حق مؤلف',
  industrial_design: 'تصميم صناعي',
  trade_secret: 'سر تجاري',
};
export const TYPE_PLURAL: Record<RightType, string> = {
  trademark: 'العلامات التجارية',
  patent: 'براءات الاختراع',
  copyright: 'حقوق المؤلف',
  industrial_design: 'التصميمات الصناعية',
  trade_secret: 'الأسرار التجارية',
};
export const TYPE_ICONS: Record<RightType, LucideIcon> = {
  trademark: Award,
  patent: Lightbulb,
  copyright: BookOpen,
  industrial_design: Shapes,
  trade_secret: Lock,
};
export const TYPE_COLORS: Record<RightType, string> = {
  trademark: '#172B28',
  patent: '#C5A46D',
  copyright: '#5E7A70',
  industrial_design: '#9C8763',
  trade_secret: '#A9B8B1',
};
export const TYPES: RightType[] = ['trademark', 'patent', 'copyright', 'industrial_design', 'trade_secret'];

export const STATUS_LABELS: Record<RightStatus, string> = {
  registered: 'مسجل',
  under_examination: 'قيد الفحص',
  action_required: 'يتطلب إجراء',
  expiring_soon: 'قريب الانتهاء',
  expired: 'منتهي',
  draft: 'مسودة',
};
export const STATUSES: RightStatus[] = ['registered', 'under_examination', 'action_required', 'expiring_soon', 'expired', 'draft'];
export const STATUS_STYLES: Record<RightStatus, string> = {
  registered: 'bg-[#172B28]/[0.07] text-[#172B28] border-[#172B28]/15',
  under_examination: 'bg-[#354943]/[0.06] text-[#354943] border-[#354943]/20',
  action_required: 'bg-[#B5503F]/[0.08] text-[#9A4033] border-[#B5503F]/25',
  expiring_soon: 'bg-[#C5A46D]/15 text-[#7D6334] border-[#C5A46D]/40',
  expired: 'bg-muted text-muted-foreground border-border',
  draft: 'bg-transparent text-muted-foreground border-dashed border-muted-foreground/40',
};
export const STATUS_DOT: Record<RightStatus, string> = {
  registered: '#172B28',
  under_examination: '#5E7A70',
  action_required: '#B5503F',
  expiring_soon: '#C5A46D',
  expired: '#A3A39A',
  draft: '#D6D2C6',
};

export const DEADLINE_CATS: Record<DeadlineCategory, string> = {
  renewal: 'إجراء تجديد',
  legal: 'مهلة قانونية',
  followup: 'متابعة',
  other: 'أخرى',
};

export const DOC_CATEGORIES = ['شهادة تسجيل', 'طلب إيداع', 'مراسلات رسمية', 'عقد', 'وكالة شرعية', 'رسومات ومواصفات', 'أخرى'];

export interface ExtraField {
  key: string;
  label: string;
  options?: string[];
  placeholder?: string;
}
export const EXTRA_FIELDS: Record<RightType, ExtraField[]> = {
  trademark: [
    { key: 'niceClasses', label: 'فئات نيس', placeholder: 'مثال: 30، 43' },
    { key: 'markType', label: 'نوع العلامة', options: ['لفظية', 'تصويرية', 'مركبة'] },
  ],
  patent: [
    { key: 'inventorName', label: 'اسم المخترع' },
    { key: 'technicalField', label: 'المجال التقني' },
    { key: 'publicationNumber', label: 'رقم النشر' },
  ],
  copyright: [
    { key: 'workType', label: 'نوع المصنف', options: ['مصنف أدبي', 'برنامج حاسب آلي', 'مصنف فني', 'مصنف سمعي بصري', 'مصنف موسيقي', 'قاعدة بيانات'] },
    { key: 'authorName', label: 'اسم المؤلف' },
  ],
  industrial_design: [
    { key: 'locarnoClass', label: 'تصنيف لوكارنو', placeholder: 'مثال: 09-01' },
    { key: 'designerName', label: 'اسم المصمم' },
  ],
  trade_secret: [
    { key: 'confidentialityLevel', label: 'مستوى السرية', options: ['سري', 'سري للغاية', 'محظور التداول'] },
    { key: 'responsibleDepartment', label: 'القسم المسؤول' },
    { key: 'ndaReference', label: 'مرجع اتفاقية عدم الإفصاح' },
  ],
};

const fmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' });
export function parseLocalDate(d: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00') : new Date(d);
}
export function fmtDate(d?: string) {
  if (!d) return '—';
  const x = parseLocalDate(d);
  return isNaN(x.getTime()) ? '—' : fmt.format(x);
}
export function fmtShortDate(d: string) {
  return fmtShort.format(parseLocalDate(d));
}
export function daysUntil(d: string) {
  const a = new Date(d.slice(0, 10) + 'T00:00:00').getTime();
  const b = new Date(TODAY_ISO + 'T00:00:00').getTime();
  return Math.round((a - b) / 86400000);
}
export function relDays(d: string) {
  const n = daysUntil(d);
  if (n === 0) return 'اليوم';
  if (n === 1) return 'غدًا';
  if (n === -1) return 'أمس';
  if (n > 0) return `بعد ${n} يومًا`;
  return `متأخر ${Math.abs(n)} يومًا`;
}
export function fmtSize(b: number) {
  if (b < 1024) return `${b} بايت`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} ك.ب`;
  return `${(b / 1048576).toFixed(1)} م.ب`;
}
export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
export function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return 'الآن';
  if (diff < 60) return `قبل ${Math.round(diff)} دقيقة`;
  if (diff < 1440) return `قبل ${Math.round(diff / 60)} ساعة`;
  return fmtDate(iso);
}
