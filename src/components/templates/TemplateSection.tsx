import React from 'react';

interface TemplateSectionProps {
  title: string;
  /** What to do here, in one line. */
  description?: string;
  /** Short note on the right, such as a character count. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}

export const FIELD_CLASS =
  'w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500';

/** One titled block of the template editor. */
export const TemplateSection: React.FC<TemplateSectionProps> = ({ title, description, aside, children }) => (
  <section aria-label={title} className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
      </div>
      {aside && <span className="shrink-0 text-xs text-gray-500">{aside}</span>}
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
