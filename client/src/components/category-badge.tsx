import { getCategoryPath, type Category } from '@todoapp/shared';
import { fr } from '../i18n/fr';
import styles from './category-badge.module.css';

interface CategoryBadgeProps {
  categoryId: string | null;
  categories: readonly Category[];
}

/** "● Cours → Anglais" in the category color, or "Sans catégorie". */
export function CategoryBadge({ categoryId, categories }: CategoryBadgeProps) {
  const path = getCategoryPath(categoryId, categories);
  if (path === null) {
    return <span className={`${styles.badge} ${styles.none}`}>{fr.categories.none}</span>;
  }
  const color = (path.sub ?? path.root).color;
  const label = path.sub
    ? `${path.root.name}${fr.categories.pathSeparator}${path.sub.name}`
    : path.root.name;

  return (
    <span className={styles.badge} style={{ '--category-color': color }}>
      <span className={styles.dot} aria-hidden />
      {path.root.icon && <span aria-hidden>{path.root.icon}</span>}
      {label}
    </span>
  );
}
