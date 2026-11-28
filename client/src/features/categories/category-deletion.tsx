import type { Category } from '@todoapp/shared';
import { Confirmation } from '../../components/confirmation';
import { useAttachedTodoCount, useCategoryActions } from '../../hooks/use-categories';
import { fr } from '../../i18n/fr';

interface CategoryDeletionProps {
  category: Category;
  childCount: number;
  onCancel: () => void;
}

/** Confirms deletion; when to-dos are attached, asks whether to keep or delete them. */
export function CategoryDeletion({ category, childCount, onCancel }: CategoryDeletionProps) {
  const attachedTodoCount = useAttachedTodoCount(category.id);
  const { removeCategory } = useCategoryActions();
  const message = fr.categories.deleteQuestion(category.name, childCount);

  if (attachedTodoCount === 0) {
    return (
      <Confirmation
        message={message}
        actions={[{ label: fr.actions.confirmDelete, onClick: () => void removeCategory(category.id, 'detach') }]}
        onCancel={onCancel}
      />
    );
  }

  return (
    <Confirmation
      message={message}
      details={fr.categories.attachedTodos(attachedTodoCount)}
      actions={[
        { label: fr.categories.keepTodos, onClick: () => void removeCategory(category.id, 'detach') },
        { label: fr.categories.deleteTodos, onClick: () => void removeCategory(category.id, 'delete') },
      ]}
      onCancel={onCancel}
    />
  );
}
