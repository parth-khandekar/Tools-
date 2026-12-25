import { withBasePath } from '../../context/routerUtils.ts';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSrc = withBasePath('/logo-mark.png', import.meta.env.BASE_URL || '/');
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src={iconSrc}
        alt=""
        aria-hidden="true"
        width={isSmall ? 32 : 36}
        height={isSmall ? 32 : 36}
        className={`${isSmall ? 'w-8 h-8' : 'w-9 h-9'} object-contain shrink-0`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight text-slate-900 dark:text-white ${
            isSmall ? 'text-base' : 'text-[17px]'
          }`}
        >
          Tool space
        </span>
        <span
          className={`font-medium tracking-tight text-slate-500 dark:text-slate-400 mt-0.5 ${
            isSmall ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          by betify
        </span>
      </span>
    </span>
  );
}
