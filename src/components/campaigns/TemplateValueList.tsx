import React from 'react';
import type { TemplateMessage } from '../../types';
import { describeTemplateValues } from '../../utils/template-value-summary';

/** The values a template is sent with, in words. */
export const TemplateValueList: React.FC<{ message: TemplateMessage }> = ({ message }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
    {describeTemplateValues(message).map(({ label, value }, index) => (
      <React.Fragment key={index}>
        <dt className="text-gray-500">{label}</dt>
        <dd className="font-medium text-gray-900 break-words min-w-0">{value}</dd>
      </React.Fragment>
    ))}
  </dl>
);
