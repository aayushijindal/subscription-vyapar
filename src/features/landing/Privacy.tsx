import brand from '@/brand/config.json';

export const Privacy: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20 text-left space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Privacy Policy</h1>
      <p className="text-text-secondary text-sm">Last updated: July 13, 2026</p>
      <hr className="border-border/50" />
      <p className="text-text-secondary text-sm leading-relaxed">
        We respect your privacy and protect personal data. Financial transaction statements uploaded to {brand.name} are encrypted end-to-end...
      </p>
    </div>
  );
};

