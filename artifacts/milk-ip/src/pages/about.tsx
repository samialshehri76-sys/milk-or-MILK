import { Link } from 'wouter';
import {
  AlertCircle,
  ArrowLeft,
  Code2,
  Compass,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { TYPES, TYPE_ICONS, TYPE_PLURAL } from '@/lib/labels';
import type { RightType } from '@/lib/types';
import { PageHeader, Panel } from '@/components/bits';

const DOMAIN_NOTES: Record<RightType, string> = {
  trademark: 'تتبع العلامات اللفظية والتصويرية والمركبة، وفئات نيس، وتواريخ التجديد والاعتراضات.',
  patent: 'إدارة طلبات البراءات، والمخترعين، والمجال التقني، وأرقام النشر، ومواعيد الفحص والرسوم السنوية.',
  copyright: 'توثيق المصنفات الأدبية والفنية والبرمجية، وبيانات المؤلفين، وإقرارات التنازل والترخيص.',
  industrial_design: 'حفظ بيانات التصميمات الصناعية، وتصنيف لوكارنو، والمصممين، ومدد الحماية والانتهاء.',
  trade_secret: 'تنظيم السجلات الداخلية للأسرار التجارية، ومستويات السرية، والإدارات المسؤولة، ومراجع اتفاقيات عدم الإفصاح.',
};

const TECH_STACK = [
  { name: 'React & TypeScript', role: 'بناء واجهات تفاعلية مرنة وآمنة الأنواع.' },
  { name: 'Vite', role: 'بيئة تطوير وبناء سريعة للتطبيق.' },
  { name: 'Tailwind CSS', role: 'نظام تصميم متسق ودعم كامل للغة العربية (RTL) والتجاوب.' },
  { name: 'Framer Motion', role: 'حركات دخول وانتقالات سلسة وتأثيرات دقيقة.' },
  { name: 'Recharts', role: 'رسوم بيانية تفاعلية لتحليل توزيع المحفظة والتقارير.' },
  { name: 'Wouter & Lucide', role: 'توجيه خفيف بين الصفحات وأيقونات متناسقة.' },
  { name: 'localStorage', role: 'حفظ محلي فوري للبيانات التجريبية في المتصفح دون الحاجة لخادم.' },
];

export default function AboutPage() {
  return (
    <div className="max-w-5xl">
      <PageHeader
        eyebrow="عن المشروع"
        title="عن مِلك | MILK"
        desc="نموذج تطبيقي شخصي يجمع بين الفهم القانوني لإدارة الملكية الفكرية وتجربة الاستخدام الرقمية الحديثة."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              <span>الانتقال إلى لوحة التحكم</span>
              <ArrowLeft className="size-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-[#C5A46D]/60"
            >
              <span>الصفحة الافتتاحية</span>
            </Link>
          </div>
        }
      />

      {/* Executive intro banner */}
      <section className="rise relative mb-6 overflow-hidden rounded-3xl bg-[#172B28] px-7 py-8 text-[#F5F3EE] md:px-9">
        <svg
          className="pointer-events-none absolute -left-8 -top-8 h-[130%] opacity-[0.09]"
          viewBox="0 0 200 200"
          fill="none"
        >
          {[...Array(6)].map((_, i) => (
            <circle key={i} cx="100" cy="100" r={22 + i * 15} stroke="#C5A46D" strokeWidth="0.6" />
          ))}
        </svg>
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/30 bg-[#C5A46D]/10 px-3 py-1 text-xs text-[#C5A46D]">
            <Compass className="size-3.5" />
            <span>فكرة المشروع</span>
          </div>
          <h2 className="mt-4 text-xl font-semibold leading-snug md:text-2xl">
            كل حقّ له قيمة، وكل قيمة تستحق الحماية.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F5F3EE]/75 md:text-base">
            «مِلك» هو نموذج تطبيقي شخصي صُمّم ضمن ملف الأعمال لإبراز القدرة على تحويل التحديات العملية في إدارة محافظ
            الملكية الفكرية إلى منصة رقمية منظمة وسهلة الاستخدام، تلائم طبيعة العمل القانوني في البيئة السعودية وتراعي
            دقة المهل والمستندات وتنوّع أصول الملكية الفكرية.
          </p>
        </div>
      </section>

      {/* Problem & Solution */}
      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <Panel title="المشكلة القانونية التي يعالجها" icon={Scale}>
          <div className="space-y-3 px-6 pb-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              تعتمد كثير من فرق العمل القانونية على جداول متفرقة ورسائل بريدية وملفات موزّعة لمتابعة محافظ الملكية
              الفكرية، وهو ما يرفع مخاطر فقدان السيطرة مع توسّع عدد الحقوق.
            </p>
            <ul className="space-y-2 pr-4 list-disc marker:text-[#C5A46D]">
              <li>خطر فوات مهل التجديد أو الرد على الاعتراضات وتقارير الفاحصين.</li>
              <li>تشتّت المستندات والوكالات والشهادات بعيدًا عن سجل كل حق.</li>
              <li>صعوبة تتبّع اختلاف البيانات المطلوبة بين العلامات والبراءات والمصنفات والتصميمات والأسرار التجارية.</li>
              <li>غياب رؤية تحليلية سريعة لحالة المحفظة والحقوق التي تستدعي إجراءً عاجلًا.</li>
            </ul>
          </div>
        </Panel>

        <Panel title="الحل الذي يقدمه مِلك" icon={Sparkles}>
          <div className="space-y-3 px-6 pb-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              يجمع «مِلك» دورة حياة الحق الفكري كاملة في مساحة عمل عربية موحّدة (RTL) تركّز على الوضوح والدقة التشغيلية:
            </p>
            <ul className="space-y-2 pr-4 list-disc marker:text-[#C5A46D]">
              <li>محفظة مركزية بحقول ديناميكية تتكيّف مع كل نوع من أنواع الملكية الفكرية الخمسة.</li>
              <li>صفحة تفصيلية لكل حق تضم مستنداته، ومواعيده، وسجل إجراءاته، وخطه الزمني البصري.</li>
              <li>إدارة يدوية منضبطة للمواعيد والمهل مع حالة مراجعة واضحة دون افتراض مواعيد نظامية تلقائيًا.</li>
              <li>لوحة تحكم وتقارير تفاعلية مع بحث عام فوري وإمكانية تصدير البيانات والنسخ الاحتياطي.</li>
            </ul>
          </div>
        </Panel>
      </div>

      {/* 5 IP Domains */}
      <Panel title="مجالات الملكية الفكرية الخمسة" icon={Layers} className="mb-6">
        <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {TYPES.map((t) => {
            const Icon = TYPE_ICONS[t];
            return (
              <div
                key={t}
                className="rounded-2xl border border-border bg-background/60 p-4 transition hover:border-[#C5A46D]/50 hover:bg-card"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-[#172B28] text-[#C5A46D]">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-foreground">{TYPE_PLURAL[t]}</h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{DOMAIN_NOTES[t]}</p>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Tech Stack */}
      <Panel title="التقنيات المستخدمة فعليًا في البناء" icon={Code2} className="mb-6">
        <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map((item) => (
            <div key={item.name} className="rounded-xl border border-border bg-background/50 px-4 py-3.5">
              <p className="text-sm font-semibold text-foreground" dir="ltr" style={{ textAlign: 'right' }}>
                {item.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.role}</p>
            </div>
          ))}
        </div>
      </Panel>

      {/* Independent Prototype Disclaimer */}
      <div className="rounded-2xl border border-[#C5A46D]/45 bg-[#C5A46D]/[0.08] p-6">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-[#172B28] text-[#C5A46D]">
            <AlertCircle className="size-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#172B28]">توضيح وإخلاء مسؤولية</h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C5A46D]/40 bg-card px-2.5 py-0.5 text-[11px] font-medium text-[#7D6334]">
                <ShieldCheck className="size-3" />
                نموذج أولي مستقل
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#354943]">
              تطبيق «مِلك | MILK» هو <strong>نموذج أولي تطبيقي مستقل</strong> أُعد لأغراض العرض المهني وملف الأعمال
              فقط، وجميع السجلات والحقوق والمواعيد والمستندات المعروضة داخله هي <strong>بيانات تجريبية عامة</strong> لا
              تمثل أشخاصًا أو شركات حقيقية. هذا المشروع <strong>غير تابع للهيئة السعودية للملكية الفكرية</strong> ولا
              يرتبط بأي جهة حكومية أو رسمية، كما لا يقدّم استشارة قانونية ملزمة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
