import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { contactFieldsApi } from '../../api';
import { useDialog } from '../../context/DialogContext';
import { useToast } from '../../context/ToastContext';
import type { ContactFieldsState } from '../../hooks/useContactFields';
import type { ContactField, ContactFieldCoverage } from '../../types';
import { describeLiveFlows, type UsedField } from '../../utils/template-setup';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

/** The server counts at most this many fields at once. */
const MAX_COUNTED = 20;

const messageOf = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

interface ContactFieldsPanelProps {
  channelId: string;
  used: UsedField[];
  contactFields: ContactFieldsState;
  canEdit: boolean;
}

/** Checks the contact fields of a template against the contacts of a channel, and sets what is written when one is empty. */
export const ContactFieldsPanel: React.FC<ContactFieldsPanelProps> = ({ channelId, used, contactFields, canEdit }) => {
  const [coverage, setCoverage] = useState<ContactFieldCoverage | null>(null);
  const [coverageError, setCoverageError] = useState<string | null>(null);
  const keys = used.slice(0, MAX_COUNTED).map((field) => field.key).join(',');

  useEffect(() => {
    if (!keys) return;
    let isCurrent = true;
    contactFieldsApi
      .getCoverage(channelId, keys.split(','))
      .then((result) => {
        if (!isCurrent) return;
        setCoverage(result);
        setCoverageError(null);
      })
      .catch((err) => isCurrent && setCoverageError(messageOf(err, 'Could not count the contacts')));
    return () => {
      isCurrent = false;
    };
  }, [channelId, keys]);

  return (
    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
      <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Check with your contacts</h3>
      {contactFields.error && <p role="alert" className="text-xs text-rose-700">{contactFields.error}</p>}
      {coverageError && <p role="alert" className="text-xs text-rose-700">{coverageError}</p>}
      {used.length === 0 && (
        <p className="text-xs text-gray-500">No contact field is used yet. Choose one with “Contact field” above.</p>
      )}
      {used.map(({ key, needsDefault }) => {
        const field = contactFields.fields.find((f) => f.key === key);
        return (
          <FieldRow
            // A changed default starts the input again with the saved value.
            key={`${key}:${field?.defaultValue ?? ''}`}
            fieldKey={key}
            field={field}
            needsDefault={needsDefault}
            total={coverage?.total}
            withValue={coverage?.withValue[key]}
            canEdit={canEdit}
            onSaved={contactFields.reload}
          />
        );
      })}
      {canEdit && <CreateFieldForm onCreated={contactFields.reload} />}
    </div>
  );
};

interface FieldRowProps {
  fieldKey: string;
  /** Undefined when neither a contact nor the field list has this field. */
  field: ContactField | undefined;
  needsDefault: boolean;
  total: number | undefined;
  withValue: number | undefined;
  canEdit: boolean;
  onSaved: () => Promise<void>;
}

const FieldRow: React.FC<FieldRowProps> = ({ fieldKey, field, needsDefault, total, withValue, canEdit, onSaved }) => {
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const savedDefault = field?.defaultValue ?? '';
  const [value, setValue] = useState(savedDefault);
  const [isSaving, setIsSaving] = useState(false);
  const isCounted = total !== undefined && withValue !== undefined;
  const missing = isCounted ? total - withValue : 0;

  const save = async () => {
    setIsSaving(true);
    try {
      const { flows } = await contactFieldsApi.getUsage(fieldKey);
      const message = describeLiveFlows(flows);
      if (message && !(await confirm({ title: 'Change the default?', message, confirmText: 'Change' }))) return;
      const defaultValue = value.trim() || null;
      if (field?.id) await contactFieldsApi.update(field.id, { defaultValue });
      else await contactFieldsApi.create({ key: fieldKey, defaultValue });
      showToast('Default saved', 'success');
      await onSaved();
    } catch (err) {
      showToast(messageOf(err, 'Could not save the default'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-white border border-gray-200 space-y-2">
      <p className="text-xs text-gray-700">
        <strong className="font-mono">{fieldKey}</strong>{' '}
        {isCounted && `${withValue.toLocaleString()} of ${total.toLocaleString()} contacts on this channel have a value.`}
      </p>
      {!needsDefault ? (
        <p className="text-[11px] text-gray-500">The others get the text you wrote next to the value.</p>
      ) : (
        <>
          {/* Every contact has a phone number, so it has no default. */}
          {fieldKey !== 'phone' && (
            <div className="flex items-end gap-2">
              <Input
                id={`default-${fieldKey}`}
                aria-label={`Default for ${fieldKey}`}
                value={value}
                maxLength={200}
                onChange={(e) => setValue(e.target.value.replace(/[{}]/g, ''))}
                placeholder="Default when a contact has no value"
                disabled={!canEdit || isSaving}
                className="text-xs py-1.5"
              />
              {canEdit && value.trim() !== savedDefault && (
                <Button type="button" size="sm" onClick={save} isLoading={isSaving}>
                  Save default
                </Button>
              )}
            </div>
          )}
          {missing > 0 && !savedDefault && (
            <p role="status" className="text-[11px] text-amber-800">
              {missing.toLocaleString()} contact{missing === 1 ? '' : 's'} without a value will not be messaged. Set a default to include them.
            </p>
          )}
        </>
      )}
    </div>
  );
};

/** Adds a field that no contact has yet. */
const CreateFieldForm: React.FC<{ onCreated: () => Promise<void> }> = ({ onCreated }) => {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [key, setKey] = useState('');
  const [defaultValue, setDefaultValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) {
    return (
      <Button type="button" variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => setIsOpen(true)}>
        Create field
      </Button>
    );
  }

  const create = async () => {
    setIsSaving(true);
    try {
      await contactFieldsApi.create({ key, defaultValue });
      await onCreated();
      showToast(`Field "${key}" created. You can choose it above.`, 'success');
      setKey('');
      setDefaultValue('');
      setIsOpen(false);
    } catch (err) {
      showToast(messageOf(err, 'Could not create the field'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-white border border-primary-200 space-y-2.5">
      <Input
        id="new-field-key"
        label="New field"
        placeholder="e.g. plan_name"
        maxLength={50}
        value={key}
        onChange={(e) => setKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
        helperText="Small letters, numbers and _. Values can be added to contacts later, or with an import."
      />
      <Input
        id="new-field-default"
        label="Default"
        placeholder="Written when a contact has no value"
        maxLength={200}
        value={defaultValue}
        onChange={(e) => setDefaultValue(e.target.value.replace(/[{}]/g, ''))}
      />
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={create} isLoading={isSaving} disabled={!key || !defaultValue.trim()}>
          Create field
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setIsOpen(false)} disabled={isSaving}>
          Cancel
        </Button>
      </div>
    </div>
  );
};
