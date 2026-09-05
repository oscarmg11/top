'use client';
import AnimatedBrand from './AnimatedBrand';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../components/ui/dropdown-menu';

export default function SiteNav({
  category = 'games',
  slug,
  editing = false,
  displayName = '',
  profileSlug,
}: {
  category?: 'games' | 'movies' | 'profile';
  slug?: string;
  editing?: boolean;
  displayName?: string;
  profileSlug?: string;
}) {
  const profile =
    slug || profileSlug
      ? `/u/${encodeURIComponent(slug || profileSlug || '')}`
      : '/editor';
  const categories = [
    {
      key: 'games',
      name: 'Juegos',
      href: editing ? '/editor' : slug ? `${profile}#games` : '/',
    },
    {
      key: 'movies',
      name: 'Películas',
      href: editing ? '/editor/movies' : slug ? `${profile}#movies` : '/movies',
    },
  ];
  return (
    <nav className="nav-shell shared-nav" aria-label="Navegación principal">
      <AnimatedBrand />
      <div className="nav-links">
        <DropdownMenu>
          <DropdownMenuTrigger className="category-trigger">
            MI TOP 5 <span aria-hidden="true">⌄</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="category-menu" sideOffset={18}>
            {categories.map((item) => (
              <DropdownMenuItem
                key={item.key}
                render={<a href={item.href} />}
                className="category-option"
                aria-current={category === item.key ? 'page' : undefined}
              >
                {item.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <a href={profile}>PERFIL</a>
      </div>
      <a
        className="profile-button"
        href={
          editing
            ? category === 'movies'
              ? '/movies'
              : '/'
            : category === 'movies'
              ? '/editor/movies'
              : '/editor'
        }
      >
        <span>{displayName.slice(0, 2).toUpperCase() || 'MY'}</span>
        <b>{editing ? 'VER MI FIVE' : 'EDITAR MI FIVE'}</b>
      </a>
    </nav>
  );
}
