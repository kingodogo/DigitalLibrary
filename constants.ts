
import { BookMetadata } from './types';

export const CURATED_BOOKS: BookMetadata[] = [
  // --- LOVE ---
  {
    id: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    description: 'A romantic masterpiece exploring the delicate dance of love, first impressions, and the strength of a spirited heart.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/1342/pg1342-images.html',
    category: 'Love',
    isFavorite: true
  },
  {
    id: 'persuasion',
    title: 'Persuasion',
    author: 'Jane Austen',
    coverImage: 'https://images.unsplash.com/photo-1589998059171-988d887df646?q=80&w=600&auto=format&fit=crop',
    description: 'A deeply moving story about second chances, maturity, and a love that survives years of silence.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/768/pg768-images.html',
    category: 'Love',
    isFavorite: false
  },
  {
    id: 'sonnets-portuguese',
    title: 'Sonnets from the Portuguese',
    author: 'Elizabeth Barrett Browning',
    coverImage: 'https://images.unsplash.com/photo-1516589174184-c685266144e1?q=80&w=600&auto=format&fit=crop',
    description: 'A collection of some of the most beautiful and intimate love poems ever written, tracing the journey of a soul finding its match.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/2002/pg2002-images.html',
    category: 'Love',
    isFavorite: true
  },
  {
    id: 'north-and-south',
    title: 'North and South',
    author: 'Elizabeth Gaskell',
    coverImage: 'https://images.unsplash.com/photo-1521056787327-165dc2aee25c?q=80&w=600&auto=format&fit=crop',
    description: 'A powerful romance set against industrial change, proving that understanding and love can bridge any divide.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/4276/pg4276-images.html',
    category: 'Love',
    isFavorite: false
  },

  // --- LIFE ---
  {
    id: 'the-prophet',
    title: 'The Prophet',
    author: 'Kahlil Gibran',
    coverImage: 'https://images.unsplash.com/photo-1505691938895-1758d7eaa511?q=80&w=600&auto=format&fit=crop',
    description: 'Wise and poetic reflections on love, marriage, children, work, and the very essence of being alive.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/58585/pg58585-images.html',
    category: 'Life',
    isFavorite: true
  },
  {
    id: 'the-enchanted-april',
    title: 'The Enchanted April',
    author: 'Elizabeth von Arnim',
    coverImage: 'https://images.unsplash.com/photo-1467043237213-65f2da53396f?q=80&w=600&auto=format&fit=crop',
    description: 'Four women escape their dreary lives for a month in Italy, discovering that beauty and friendship have the power to heal any soul.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/16389/pg16389-images.html',
    category: 'Life',
    isFavorite: false
  },
  {
    id: 'little-women',
    title: 'Little Women',
    author: 'Louisa May Alcott',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=600&auto=format&fit=crop',
    description: 'A timeless story of sisterhood, family, and the beautiful, messy journey of growing up.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/514/pg514-images.html',
    category: 'Life',
    isFavorite: false
  },
  {
    id: 'walden',
    title: 'Walden',
    author: 'Henry David Thoreau',
    coverImage: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=600&auto=format&fit=crop',
    description: 'A peaceful reflection on living simply, connecting with nature, and finding richness in the quiet moments of life.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/205/pg205-images.html',
    category: 'Life',
    isFavorite: false
  },

  // --- BECOMING STRONG ---
  {
    id: 'jane-eyre',
    title: 'Jane Eyre',
    author: 'Charlotte Brontë',
    coverImage: 'https://images.unsplash.com/photo-1474932430478-3a7fb906fbd0?q=80&w=600&auto=format&fit=crop',
    description: 'A fierce declaration of independence. Jane’s journey from orphan to self-assured woman is the ultimate story of inner strength.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/1632/pg1632-images.html',
    category: 'Becoming Strong',
    isFavorite: true
  },
  {
    id: 'a-room-of-ones-own',
    title: "A Room of One's Own",
    author: 'Virginia Woolf',
    coverImage: 'https://images.unsplash.com/photo-1491843351663-8cd11e06b39c?q=80&w=600&auto=format&fit=crop',
    description: 'A brilliant exploration of the need for space, independence, and the freedom to create your own destiny.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/74400/pg74400-images.html',
    category: 'Becoming Strong',
    isFavorite: true
  },
  {
    id: 'emily-of-new-moon',
    title: 'Emily of New Moon',
    author: 'L.M. Montgomery',
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=600&auto=format&fit=crop',
    description: 'The story of a young writer finding her voice and the courage to stay true to herself, even when the world feels cold.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/67554/pg67554-images.html',
    category: 'Becoming Strong',
    isFavorite: false
  },
  {
    id: 'a-little-princess',
    title: 'A Little Princess',
    author: 'Frances Hodgson Burnett',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600&auto=format&fit=crop',
    description: 'A reminder that true nobility and strength come from within, no matter what external circumstances may try to steal.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/146/pg146-images.html',
    category: 'Becoming Strong',
    isFavorite: false
  },
  {
    id: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    coverImage: 'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?q=80&w=600&auto=format&fit=crop',
    description: 'Ancient wisdom for a modern heart. Learn the art of remaining calm, focused, and resilient in a chaotic world.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/2680/pg2680-images.html',
    category: 'Becoming Strong',
    isFavorite: false
  },
  {
    id: 'song-of-the-lark',
    title: 'The Song of the Lark',
    author: 'Willa Cather',
    coverImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop',
    description: 'A soaring tale of an artist finding her wings and the grit required to pursue a dream to the very end.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/4042/pg4042-images.html',
    category: 'Becoming Strong',
    isFavorite: false
  },

  // --- WHIMSICAL / EXTRA COMFORT ---
  {
    id: 'anne-of-green-gables',
    title: 'Anne of Green Gables',
    author: 'L.M. Montgomery',
    coverImage: 'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?q=80&w=600&auto=format&fit=crop',
    description: 'A world of imagination and "kindred spirits" where every day is an adventure in wonder.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/45/pg45-images.html',
    category: 'Whimsical',
    isFavorite: true
  },
  {
    id: 'the-secret-garden',
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    coverImage: 'https://images.unsplash.com/photo-1543004471-240ce4775d3c?q=80&w=600&auto=format&fit=crop',
    description: 'A magical story of growth and renewal, proving that nature and hope can bring even the most dormant heart back to life.',
    sourceUrl: 'https://www.gutenberg.org/cache/epub/113/pg113-images.html',
    category: 'Whimsical',
    isFavorite: false
  }
];

export const COLORS = {
  crimson: '#990000',
  rosewood: '#550000',
  marigold: '#E67E22',
  amber: '#D35400',
  bone: '#FCF9F2',
  slate: '#2C3E50',
  charcoal: '#1A1A1A',
  pureWhite: '#FFFFFF',
  sepia: '#F4ECD8',
  sepiaText: '#5B4636',
  darkBg: '#0A0A0A'
};
