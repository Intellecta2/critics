import React from 'react';
import { Search } from 'lucide-react';

const Header = ({ page, setPage, name, signedIn }) => {
  const navItems = [
    { key: 'home', label: 'Home' },
    { key: 'watch', label: 'Watch' },
      { key: 'mylist', label: 'My List' },
    { key: 'search', label: 'Search' },
  ];

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-10)' }}>
        {/* Brand logo */}
        <button className="header__logo" onClick={() => setPage('home')}>
          Critics
        </button>

        {/* Desktop navigation */}
        <nav className="header__nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              className={`header__nav-link ${
                page === item.key ? 'header__nav-link--active' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="header__actions">
        {/* Account (desktop only, via CSS) */}
        <span className="header__user-id">
          {signedIn ? name : <button className="sign-link" onClick={() => setPage('login')}>Sign In</button>}
        </span>

        {/* Mobile search button (hidden on desktop via CSS) */}
        <button
          className="header__search-mobile"
          onClick={() => setPage('search')}
          aria-label="Search"
        >
          <Search style={{ width: 28, height: 28 }} />
        </button>

        {/* User avatar / profile button */}
        <button
          aria-label="My profile"
          onClick={() => setPage('profile')}
          className={`header__avatar ${page === 'profile' ? 'header__avatar--active' : ''}`}
        >
          {name[0].toUpperCase()}
        </button>
      </div>
    </header>
  );
};

export default Header;
