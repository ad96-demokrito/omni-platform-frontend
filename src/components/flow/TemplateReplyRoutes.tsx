import React from 'react';
import { CornerDownRight, MousePointerClick, Plus, Trash2 } from 'lucide-react';
import type { FlowNode, TemplateButtonAction, WhatsAppTemplate } from '../../types';
import { isRouteWithoutButton, missingReplyRoutes } from '../../utils/flow-template-routes';
import { Button } from '../common/Button';

interface TemplateReplyRoutesProps {
  /** Not set when the template could not be loaded from WhatsApp: then the texts are typed by hand. */
  template: WhatsAppTemplate | undefined;
  routes: TemplateButtonAction[];
  /** The steps a route can lead to. */
  targets: Pick<FlowNode, 'id' | 'type'>[];
  onChange: (routes: TemplateButtonAction[]) => void;
}

const ADD_CLASS =
  'text-xs text-purple-700 hover:text-purple-900 font-semibold flex items-center gap-1 bg-purple-100 px-2.5 py-1 rounded-lg transition-colors';

/** Where the flow goes for each quick reply of the template. Buttons themselves are part of the approved template. */
export const TemplateReplyRoutes: React.FC<TemplateReplyRoutesProps> = ({ template, routes, targets, onChange }) => {
  const unknown = template ? routes.filter((route) => isRouteWithoutButton(template, route)) : [];
  const missing = template ? missingReplyRoutes(template, routes) : [];
  const update = (index: number, changes: Partial<TemplateButtonAction>) =>
    onChange(routes.map((route, i) => (i === index ? { ...route, ...changes } : route)));

  return (
    <section
      aria-label="Quick-Reply Button Routing"
      className="p-3.5 bg-purple-50/60 rounded-2xl border border-purple-200/80 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-purple-950 flex items-center gap-1 uppercase tracking-wider">
            <MousePointerClick className="w-3.5 h-3.5 text-purple-600" /> Quick-Reply Button Routing
          </span>
          <p className="text-[11px] text-purple-800">
            {template
              ? 'Choose the next step for each quick reply of the template. Buttons can only be added in the template itself.'
              : 'The template is not available on WhatsApp now. Enter the texts of its quick replies exactly as in the template.'}
          </p>
        </div>
        {!template && (
          <button type="button" onClick={() => onChange([...routes, { buttonText: '', next: '' }])} className={ADD_CLASS}>
            <Plus className="w-3.5 h-3.5" /> Add Button
          </button>
        )}
      </div>

      {unknown.length > 0 && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
        >
          <span>
            {unknown.map((route) => `“${route.buttonText}”`).join(', ')}: the template has no quick reply with this text, so
            customers cannot tap it. The flow would wait here until they write something.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(routes.filter((route) => !unknown.includes(route)))}
          >
            Remove
          </Button>
        </div>
      )}

      {routes.length === 0 && (
        <p className="p-3 bg-white/80 rounded-xl border border-dashed border-purple-200 text-center text-xs text-purple-700">
          {missing.length > 0 || !template
            ? 'No button is routed, so the flow goes to the next step without waiting for an answer.'
            : 'This template has no quick-reply buttons, so the flow goes to the next step without waiting for an answer.'}
        </p>
      )}

      {routes.map((route, index) => (
        <div key={index} className="bg-white p-2.5 rounded-xl border border-purple-100 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-purple-700 px-2 py-1 rounded-lg bg-purple-50 shrink-0 border border-purple-200/60">
              Port: btn_{index}
            </span>
            {template ? (
              <span data-testid="route-label" className="flex-1 min-w-0 truncate text-xs font-semibold text-gray-900">
                {route.buttonText}
              </span>
            ) : (
              <input
                aria-label={`Text of button ${index + 1}`}
                placeholder="Button Text (e.g. Yes, Confirm Order)"
                value={route.buttonText}
                onChange={(e) => update(index, { buttonText: e.target.value })}
                className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-purple-500 font-medium"
              />
            )}
            <button
              type="button"
              onClick={() => onChange(routes.filter((_, i) => i !== index))}
              className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
              aria-label={`Remove route ${route.buttonText || index + 1}`}
              title="Remove route"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <label className="flex items-center gap-2 pt-1 border-t border-purple-50">
            <span className="text-[10px] font-semibold text-purple-900 shrink-0 flex items-center gap-1">
              <CornerDownRight className="w-3 h-3 text-purple-600" /> On Tap Route To:
            </span>
            <select
              value={route.next || ''}
              onChange={(e) => update(index, { next: e.target.value })}
              className="flex-1 min-w-0 rounded-lg border border-purple-200 px-2.5 py-1 text-xs bg-purple-50/40 text-gray-800 font-medium focus:outline-none focus:border-purple-500"
            >
              <option value="">-- Connect on Canvas (Port btn_{index}) --</option>
              {targets.map((target) => (
                <option key={target.id} value={target.id}>
                  👉 Step: {target.id} ({target.type})
                </option>
              ))}
            </select>
          </label>
        </div>
      ))}

      {missing.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-purple-800">
          Not routed:
          {missing.map((route) => (
            <button key={route.buttonText} type="button" onClick={() => onChange([...routes, route])} className={ADD_CLASS}>
              <Plus className="w-3.5 h-3.5" /> {route.buttonText}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
