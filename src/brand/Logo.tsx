import brand from './config.json';

type LogoProps = {
  background?: 'light' | 'dark';
  icon?: boolean;
  credit?: boolean;
  className?: string;
};

export function Logo({ background, icon, credit, className = 'h-9' }: LogoProps) {
  const asset = icon ? 'icon' : 'on-' + (background || 'dark');
  return (
    <span className={`inline-flex flex-col items-start gap-1 ${!icon && !background ? 'logo-auto' : ''}`}>
      <img src={brand.assets + '/' + asset + '.svg'} alt={brand.name}
        width={icon ? 64 : 244} height={64} className={'w-auto ' + (!icon && !background ? 'logo-on-dark ' : '') + className} />
      {!icon && !background && <img src={brand.assets + '/on-light.svg'} alt={brand.name} width={244} height={64} className={'logo-on-light w-auto ' + className} />}
      {credit && <span className="text-[11px] font-medium leading-4 text-text-secondary"><BrandCredit /></span>}
    </span>
  );
}

export function BrandCredit() {
  return (
    <a href={brand.website} target="_blank" rel="noopener noreferrer"
      className="underline decoration-current/30 underline-offset-4 transition-colors hover:text-primary focus-visible:text-primary">
      {brand.credit}
    </a>
  );
}
