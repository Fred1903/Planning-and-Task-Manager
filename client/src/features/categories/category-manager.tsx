import { DEFAULT_CATEGORY_COLOR } from '../../config/constants';
import { useCategoryActions, useCategoryTree } from '../../hooks/use-categories';
import { fr } from '../../i18n/fr';
import { CategoryForm } from './category-form';
import { CategoryRow } from './category-row';
import styles from './category-manager.module.css';

export function CategoryManager() {
  const tree = useCategoryTree();
  const { createCategory } = useCategoryActions();

  if (tree === undefined) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.categories.title}</h2>

      {tree.length === 0 && <p className={styles.empty}>{fr.categories.empty}</p>}

      <ul className={styles.list}>
        {tree.map(({ category, children }) => (
          <li key={category.id} className={styles.group}>
            <CategoryRow category={category} childCount={children.length} />
            {children.length > 0 && (
              <ul className={styles.children}>
                {children.map((child) => (
                  <li key={child.id}>
                    <CategoryRow category={child} childCount={0} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      <div className={styles.newCard}>
        <h3 className={styles.newTitle}>{fr.categories.newCategory}</h3>
        <CategoryForm
          initialValues={{ name: '', color: DEFAULT_CATEGORY_COLOR, icon: null }}
          submitLabel={fr.actions.add}
          onSubmit={(values) => createCategory({ ...values, parentId: null })}
          resetOnSuccess
        />
      </div>
    </section>
  );
}
