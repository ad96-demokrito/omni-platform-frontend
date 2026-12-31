import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { contactsApi } from '../../api';
import type { Contact } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { cn } from '../../lib/utils';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Spinner } from '../common/Tabs';

const PAGE_SIZE = 50;

interface ContactPickerProps {
  channelId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

/** Chooses single contacts of a channel. Searches on the server, so every contact can be found. */
export const ContactPicker: React.FC<ContactPickerProps> = ({ channelId, selectedIds, onChange }) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState({ offset: 0, attempt: 0 });

  useEffect(() => setPage({ offset: 0, attempt: 0 }), [channelId, debouncedSearch]);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setError(null);
    contactsApi
      .list(PAGE_SIZE, page.offset, { channelId, search: debouncedSearch || undefined })
      .then((found) => {
        if (!isCurrent) return;
        setContacts((previous) => {
          if (page.offset === 0) return found;
          // A contact added meanwhile moves the pages, so one can arrive twice.
          const known = new Set(previous.map((contact) => contact.id));
          return [...previous, ...found.filter((contact) => !known.has(contact.id))];
        });
        setHasMore(found.length === PAGE_SIZE);
      })
      .catch((err) => isCurrent && setError(err instanceof Error ? err.message : 'Could not load contacts'))
      .finally(() => isCurrent && setIsLoading(false));
    return () => {
      isCurrent = false;
    };
  }, [channelId, debouncedSearch, page]);

  const selected = new Set(selectedIds);
  const toggle = (id: string) =>
    onChange(selected.has(id) ? selectedIds.filter((other) => other !== id) : [...selectedIds, id]);

  return (
    <div className="space-y-3">
      <Input
        id="contact-search"
        aria-label="Search contacts"
        placeholder="Search by name or phone number"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        // Enter would submit the campaign form.
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        leftIcon={<Search className="w-4 h-4" />}
      />

      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-gray-500">{selectedIds.length} selected</span>
        <div className="flex items-center gap-3">
          {contacts.length > 0 && (
            <button
              type="button"
              onClick={() => onChange(Array.from(new Set([...selectedIds, ...contacts.map((c) => c.id)])))}
              className="text-primary-600 hover:text-primary-700"
            >
              Select the {contacts.length} shown
            </button>
          )}
          {selectedIds.length > 0 && (
            <button type="button" onClick={() => onChange([])} className="text-gray-600 hover:text-gray-900">
              Clear selection
            </button>
          )}
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100 bg-white">
        {contacts.map((contact) => (
          <label
            key={contact.id}
            className={cn(
              'p-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50',
              selected.has(contact.id) && 'bg-primary-50/40'
            )}
          >
            <input
              type="checkbox"
              checked={selected.has(contact.id)}
              onChange={() => toggle(contact.id)}
              className="w-4 h-4 rounded border-gray-300 text-primary-600"
            />
            <span>
              <span className="block text-xs font-semibold text-gray-900">{contact.name || 'Unnamed'}</span>
              <span className="block text-[11px] text-gray-500 font-mono">
                {contact.externalId || contact.external_id}
              </span>
            </span>
          </label>
        ))}

        {error ? (
          <div role="alert" className="p-4 text-center text-xs text-rose-700 space-y-2">
            <p>{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setPage({ ...page, attempt: page.attempt + 1 })}>
              Try again
            </Button>
          </div>
        ) : isLoading ? (
          <div className="p-4 flex justify-center">
            <Spinner size="sm" />
          </div>
        ) : contacts.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-500">
            {debouncedSearch ? 'No contacts match this search.' : 'This channel has no contacts yet.'}
          </p>
        ) : (
          hasMore && (
            <button
              type="button"
              onClick={() => setPage({ offset: page.offset + PAGE_SIZE, attempt: 0 })}
              className="w-full p-3 text-xs font-semibold text-primary-600 hover:bg-slate-50"
            >
              Load more
            </button>
          )
        )}
      </div>
    </div>
  );
};
