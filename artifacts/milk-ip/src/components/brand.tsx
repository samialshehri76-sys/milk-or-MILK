import { cn } from '@/lib/utils';

type BrandTone = 'onDark' | 'onLight';

export function BrandMark({
  tone = 'onDark',
  className,
}: {
  tone?: BrandTone;
  className?: string;
}) {
  const outer = tone === 'onDark' ? '#F5F3EE' : '#172B28';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 72"
      fill="none"
      className={cn('shrink-0', className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M49 10H26A16 16 0 0 0 10 26v20a16 16 0 0 0 16 16h20a16 16 0 0 0 16-16V34"
        stroke={outer}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M20 42c0-8 5.8-13.5 13.2-13.5S46.5 34 46.5 42v3.5c0 6.4-4.8 10.5-11 10.5H26c-3.5 0-6-2.3-6-5.5S22.5 45 26 45h14"
        stroke="#C5A46D"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="m49 23 5-5" stroke="#C5A46D" strokeWidth="3" strokeLinecap="round" />
      <circle cx="57" cy="15" r="3.5" fill="#C5A46D" />
      <circle cx="57" cy="15" r="6.5" stroke="#C5A46D" strokeOpacity=".3" />
    </svg>
  );
}

export function BrandLockup({
  tone = 'onDark',
  english = true,
  size = 'default',
  className,
}: {
  tone?: BrandTone;
  english?: boolean;
  size?: 'default' | 'small';
  className?: string;
}) {
  const wordColor = tone === 'onDark' ? 'text-[#F5F3EE]' : 'text-[#172B28]';
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)} dir="rtl">
      <BrandMark tone={tone} className={size === 'small' ? 'size-8' : 'size-10'} />
      <span className="flex flex-col leading-none">
        <span className={cn(size === 'small' ? 'text-sm' : 'text-[1.12rem]', 'font-semibold tracking-normal', wordColor)}>مِلك</span>
        {english && (
          <span
            className={cn(size === 'small' ? 'mt-1 text-[7px] tracking-[0.22em]' : 'mt-1.5 text-[9px] tracking-[0.28em]', 'font-medium text-[#C5A46D]')}
            dir="ltr"
          >
            MILK
          </span>
        )}
      </span>
    </span>
  );
}
