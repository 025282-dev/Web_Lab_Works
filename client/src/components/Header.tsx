import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function Header() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <header className="site-header">
        <div className="container header-inner">
            <Link to="/" className="brand">
                Auction
            </Link>
            <nav className="nav-actions">
                <Link to="/">Каталог лотів</Link>
                <button type="button" onClick={toggleTheme} className="btn-secondary">
                    {theme === 'light' ? 'Темна тема' : 'Світла тема'}
                </button>
            </nav>
        </div>
    </header>
  );
}  