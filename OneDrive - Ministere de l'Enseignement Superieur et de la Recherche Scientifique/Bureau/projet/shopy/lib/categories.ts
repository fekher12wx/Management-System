export interface CategoryType {
  name: string;
  sub: string[];
  icon: string;
}

export const categories: CategoryType[] = [
  {
    name: 'Smartphones',
    sub: ['iPhone', 'Samsung', 'Android', 'Accessories'],
    icon: '📱',
  },
  {
    name: 'Computers',
    sub: ['Laptops', 'Desktops', 'Gaming PCs', 'Components'],
    icon: '💻',
  },
  {
    name: 'Audio',
    sub: ['Headphones', 'Speakers', 'Microphones', 'Systems'],
    icon: '🎧',
  },
  {
    name: 'Gaming',
    sub: ['Consoles', 'Controllers', 'Games', 'Accessories'],
    icon: '🎮',
  },
  {
    name: 'Accessories',
    sub: ['Chargers', 'Cases', 'Cables', 'Storage'],
    icon: '🔌',
  },
]; 