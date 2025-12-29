
export type Theme = 'light' | 'dark' | 'sepia';

export interface BookMetadata {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  description: string;
  sourceUrl: string; // URL to the Project Gutenberg HTML content
  category: string;
  isFavorite: boolean;
}

export interface ReadingProgress {
  bookId: string;
  scrollPosition: number;
  lastRead: number; // timestamp
}

export interface UserPreferences {
  theme: Theme;
  fontSize: number;
  lineHeight: number;
  favorites: string[]; // array of book IDs
}
