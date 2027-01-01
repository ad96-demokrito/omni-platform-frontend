import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export interface TemplateParam {
  key: string;
  value: string;
}

interface ManualTemplateParamsProps {
  params: TemplateParam[];
  onChange: (params: TemplateParam[]) => void;
}

/** Values of a template that could not be loaded from WhatsApp, so its variables are not known. */
export const ManualTemplateParams: React.FC<ManualTemplateParamsProps> = ({ params, onChange }) => {
  const update = (index: number, changes: Partial<TemplateParam>) =>
    onChange(params.map((param, i) => (i === index ? { ...param, ...changes } : param)));
  const inputClass = 'rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs bg-white font-mono min-w-0';

  return (
    <div className="p-3.5 bg-slate-50 rounded-2xl border border-gray-200/80 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Template values</span>
        <button
          type="button"
          onClick={() => onChange([...params, { key: String(params.length + 1), value: '' }])}
          className="text-xs text-primary-600 hover:text-primary-800 font-semibold flex items-center gap-1 bg-primary-50 px-2 py-1 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" /> Add value
        </button>
      </div>
      {params.map((param, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            aria-label={`Variable number of value ${index + 1}`}
            value={param.key}
            onChange={(e) => update(index, { key: e.target.value })}
            className={`${inputClass} w-16`}
          />
          <input
            aria-label={`Value ${index + 1}`}
            placeholder="Text or {{name|there}}"
            value={param.value}
            onChange={(e) => update(index, { value: e.target.value })}
            className={`${inputClass} flex-1`}
          />
          <button
            type="button"
            aria-label={`Remove value ${index + 1}`}
            onClick={() => onChange(params.filter((_, i) => i !== index))}
            className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
