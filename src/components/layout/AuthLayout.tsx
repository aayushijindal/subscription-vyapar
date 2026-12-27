import brand from '@/brand/config.json';
import { Logo } from '@/brand/Logo';
import React from 'react';
import { Outlet } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-input">
      {/* Left side Form Area */}
      <div className="relative flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 bg-surface">
        <div className="absolute right-6 top-6"><ThemeToggle /></div>
        <div className="mx-auto w-full max-w-md">
          {/* Header/Logo */}
          <div className="flex items-center gap-2 mb-10">
            <Logo credit className="h-12" />
          </div>

          <Outlet />
        </div>
      </div>


      <aside className="relative hidden overflow-hidden bg-dark p-16 lg:flex lg:flex-col lg:justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,107,24,0.14),transparent_65%)]" />
        <div className="relative max-w-lg">
          <div aria-hidden="true" className="mb-10"><Logo icon className="h-24" /></div>
          <h2 className="text-4xl font-bold leading-tight text-text-primary xl:text-5xl">
            From the first invoice to the <span className="text-primary">final balance.</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-text-secondary">
            Manage billing, stock, accounts and GST together in {brand.name}.
          </p>
        </div>
      </aside>
    </div>
  );
};
