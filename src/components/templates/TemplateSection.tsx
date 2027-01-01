import React from 'react';

interface TemplateSectionProps {
  title: string;
  icon: React.ReactNode;
  /** Short note on the right, such as a character count. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}

export const FIELD_CLASS =
  'w-full rounded-xl border border-gray-200 px-3 py-2 text-xs bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500';

/** One titled block of the template editor. */
export const TemplateSection: React.FC<TemplateSectionProps> = ({ title, icon, aside, children }) => (
  <section aria-label={title} className="bg-white p-4 rounded-2xl border border-gray-200 space-y-3.5">
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-xs font-bold text-gray-800 uppercase tracking-wider">
        {icon}
        {title}
      </h2>
      {aside && <span className="text-[11px] text-gray-500">{aside}</span>}
    </div>
    {children}
  </section>
);

interface ChoiceTabsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of buttons of which one is chosen. */
export function ChoiceTabs<T extends string>({ label, options, value, onChange }: ChoiceTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 p-1 bg-gray-100 rounded-lg text-xs font-medium">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            value === option.value ? 'bg-white text-primary-600 font-semibold shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
