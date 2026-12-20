import brand from '@/brand/config.json';

export const Terms: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20 text-left space-y-6">
      <h1 className="text-3xl font-bold text-text-primary">Terms of Service</h1>
      <p className="text-text-secondary text-sm">Last updated: July 13, 2026</p>
      <hr className="border-border/50" />
      <p className="text-text-secondary text-sm leading-relaxed">
        By accessing or using {brand.name}'s services, you agree to comply with and be bound by these terms. Access is provided for managing your business operations through the ERP workspace.
      </p>
    </div>
  );
};


