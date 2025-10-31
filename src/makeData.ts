export type Item = {
  id: string;
  title: string;
  subtitle: string;
  createdAt: string; // ISO string
};

export const fakeData: Item[] = [
  { id: '1a2b3c', title: 'Meeting Notes', subtitle: 'Team sync-up', createdAt: '2025-10-31T10:00:00Z' },
  { id: '4d5e6f', title: 'Project Plan', subtitle: 'Q4 roadmap', createdAt: '2025-10-30T14:30:00Z' },
  { id: '7g8h9i', title: 'Shopping List', subtitle: 'Groceries for weekend', createdAt: '2025-10-29T18:45:00Z' },
  { id: '0j1k2l', title: 'Workout Routine', subtitle: 'Leg day exercises', createdAt: '2025-10-28T07:15:00Z' },
  { id: '3m4n5o', title: 'Book Ideas', subtitle: 'Sci-fi novel plot', createdAt: '2025-10-27T20:10:00Z' },
  { id: '6p7q8r', title: 'Travel Checklist', subtitle: 'Packing for Europe', createdAt: '2025-10-26T09:25:00Z' },
];

