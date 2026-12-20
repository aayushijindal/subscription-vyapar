import brand from '@/brand/config.json';

export const Refund: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20 text-left space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Refund Policy</h1>
      <p className="text-text-secondary text-sm">Last updated: July 13, 2026</p>
      <hr className="border-border/50" />
      <p className="text-text-secondary text-sm leading-relaxed">
        We offer a 7-day money-back guarantee if you are not fully satisfied with {brand.name} services. Refund claims submitted post 7-days will be evaluated case-by-case...
      </p>
    </div>
  );
};


