import { useAuth } from '../context/AuthContext';
import { formatMoney } from '../utils/money';

const EXAMPLE_VALUE = 10000;

/** Deal values are stored in the smallest unit (paise, cents) of the workspace's currency. */
export function useDealMoney() {
  const currency = useAuth().user?.currency || 'USD';
  const unit = currency === 'INR' ? 'paise' : 'cents';
  const formatDealValue = (value: number | string | null | undefined): string =>
    formatMoney((Number(value) || 0) / 100, currency, { compact: true });
  const example = `${EXAMPLE_VALUE} = ${formatDealValue(EXAMPLE_VALUE)}`;

  return {
    formatDealValue,
    /** Label and hints of the "deal value" field. */
    dealValueField: {
      label: `Deal Value (in ${unit})`,
      placeholder: example,
      helperText: `Stored in ${unit}. ${example}`,
    },
  };
}
