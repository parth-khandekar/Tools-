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
        width={isSmall ? 34 : 38}
        height={isSmall ? 34 : 38}
        className={`${isSmall ? 'w-8 h-8' : 'w-9 h-9'} object-contain shrink-0`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${
            isSmall ? 'text-base' : 'text-[19px]'
          }`}
        >
          <span className="text-[#0b153c] dark:text-white">File</span>
          <span className="bg-gradient-to-r from-[#004dff] to-[#00a3ff] bg-clip-text text-transparent">
            Rize
          </span>
        </span>
        <span
          className={`font-medium tracking-tight text-[#3d4d73] dark:text-slate-400 mt-0.5 ${
            isSmall ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          Smart Tools. Simple Files.
        </span>
      </span>
    </span>
  );
}
