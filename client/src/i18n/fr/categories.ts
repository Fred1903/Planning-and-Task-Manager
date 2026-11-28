import { CATEGORY_NAME_MAX_LENGTH, type CategoryError } from '@todoapp/shared';

const errors: Record<CategoryError, string> = {
  nameRequired: 'Le nom est obligatoire.',
  nameTooLong: `Le nom ne doit pas dépasser ${CATEGORY_NAME_MAX_LENGTH} caractères.`,
  invalidColor: 'La couleur est invalide.',
  parentNotFound: 'La catégorie parente n’existe plus.',
  parentIsSubCategory: 'Une sous-catégorie ne peut pas contenir d’autres sous-catégories.',
  duplicateName: 'Ce nom existe déjà à cet endroit.',
  categoryNotFound: 'Cette catégorie n’existe plus.',
};

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`;

export const categories = {
  title: 'Catégories',
  empty: 'Aucune catégorie pour l’instant. Crée ta première catégorie ci-dessous.',
  newCategory: 'Nouvelle catégorie',
  newSubCategory: 'Nouvelle sous-catégorie',
  addSubCategory: '+ Sous-catégorie',
  nameLabel: 'Nom',
  namePlaceholder: 'Ex. Cours, Sport, Anglais…',
  colorLabel: 'Couleur',
  iconLabel: 'Icône',
  iconPlaceholder: 'Emoji',
  none: 'Sans catégorie',
  pathSeparator: ' → ',
  deleteQuestion: (name: string, childCount: number) =>
    childCount > 0
      ? `Supprimer « ${name} » et ses ${plural(childCount, 'sous-catégorie')} ?`
      : `Supprimer « ${name} » ?`,
  attachedTodos: (count: number) =>
    `${plural(count, 'to-do')} ${count > 1 ? 'sont rattachés' : 'est rattaché'} à cette catégorie. Que veux-tu en faire ?`,
  keepTodos: 'Garder les to-dos (sans catégorie)',
  deleteTodos: 'Supprimer aussi les to-dos',
  errors,
} as const;
