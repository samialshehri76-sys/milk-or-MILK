import { Link } from 'wouter';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/bits';

export default function NotFound() {
  return (
    <div className="rounded-2xl border border-card-border bg-card">
      <EmptyState icon={Compass} title="الصفحة غير موجودة" desc="لم نعثر على الصفحة المطلوبة. ربما تغيّر الرابط أو أُزيلت الصفحة."
        action={<Link href="/dashboard" className="inline-flex rounded-xl bg-primary px-5 py-2 text-sm text-primary-foreground">العودة إلى لوحة التحكم</Link>} />
    </div>
  );
}
