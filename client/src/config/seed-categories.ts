import type { CategoryInput } from '@todoapp/shared';

/**
 * Example categories created on first launch. Fully editable and deletable by the user.
 * Ids are fixed so that seeding on several devices produces the same records once synced,
 * instead of duplicates.
 */
export const SEED_CATEGORIES: ReadonlyArray<CategoryInput & { id: string }> = [
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0001', name: 'Cours', color: '#7c6cf0', icon: '📚', parentId: null },
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0002', name: 'Anglais', color: '#7c6cf0', icon: null, parentId: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0001' },
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0003', name: 'Maths', color: '#5b8def', icon: null, parentId: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0001' },
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0004', name: 'Travail', color: '#e0894a', icon: '💼', parentId: null },
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0005', name: 'Sport', color: '#3fb28f', icon: '🏃', parentId: null },
  { id: '5d1c7a4e-0c1f-4a43-9a51-6f0a3a6f0006', name: 'Temps libre', color: '#d9a62e', icon: '🌿', parentId: null },
];
