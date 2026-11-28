import type { SelectHTMLAttributes } from 'react';
import { useCategoryTree } from '../hooks/use-categories';
import { fr } from '../i18n/fr';

interface ExtraOption {
  value: string;
  label: string;
}

interface CategorySelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  /** Options shown before the categories, e.g. "all" or "no category". */
  leadingOptions: ExtraOption[];
}

/** Select listing top-level categories with their sub-categories indented. */
export function CategorySelect({ value, onChange, leadingOptions, ...props }: CategorySelectProps) {
  const tree = useCategoryTree() ?? [];

  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} {...props}>
      {leadingOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
      {tree.map(({ category, children }) => [
        <option key={category.id} value={category.id}>
          {[category.icon, category.name].filter(Boolean).join(' ')}
        </option>,
        ...children.map((child) => (
          <option key={child.id} value={child.id}>
            {`${category.name}${fr.categories.pathSeparator}${child.name}`}
          </option>
        )),
      ])}
    </select>
  );
}
