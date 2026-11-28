import { useState } from 'react';
import type { Category } from '@todoapp/shared';
import { Button } from '../../components/button';
import { useCategoryActions } from '../../hooks/use-categories';
import { fr } from '../../i18n/fr';
import { CategoryDeletion } from './category-deletion';
import { CategoryForm } from './category-form';
import styles from './category-row.module.css';

type RowMode = 'view' | 'edit' | 'addChild' | 'confirmDelete';

interface CategoryRowProps {
  category: Category;
  childCount: number;
}

export function CategoryRow({ category, childCount }: CategoryRowProps) {
  const [mode, setMode] = useState<RowMode>('view');
  const { createCategory, updateCategory } = useCategoryActions();
  const isTopLevel = category.parentId === null;
  const backToView = () => setMode('view');

  return (
    <div className={styles.row} style={{ '--category-color': category.color }}>
      {mode === 'edit' ? (
        <CategoryForm
          initialValues={category}
          submitLabel={fr.actions.save}
          onSubmit={(values) => updateCategory(category.id, values)}
          onSuccess={backToView}
          onCancel={backToView}
        />
      ) : (
        <div className={styles.summary}>
          <span className={styles.dot} aria-hidden />
          {category.icon && <span aria-hidden>{category.icon}</span>}
          <span className={styles.name}>{category.name}</span>
          <div className={styles.actions}>
            {isTopLevel && (
              <Button variant="ghost" onClick={() => setMode('addChild')}>
                {fr.categories.addSubCategory}
              </Button>
            )}
            <Button variant="ghost" onClick={() => setMode('edit')}>
              {fr.actions.edit}
            </Button>
            <Button variant="ghost" onClick={() => setMode('confirmDelete')}>
              {fr.actions.delete}
            </Button>
          </div>
        </div>
      )}

      {mode === 'addChild' && (
        <div className={styles.panel}>
          <span className={styles.panelTitle}>{fr.categories.newSubCategory}</span>
          <CategoryForm
            initialValues={{ name: '', color: category.color, icon: null }}
            submitLabel={fr.actions.add}
            onSubmit={(values) => createCategory({ ...values, parentId: category.id })}
            onSuccess={backToView}
            onCancel={backToView}
          />
        </div>
      )}

      {mode === 'confirmDelete' && (
        <CategoryDeletion category={category} childCount={childCount} onCancel={backToView} />
      )}
    </div>
  );
}
