import { useState, useRef, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { searchProducts } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { IoSearchOutline, IoPersonCircleOutline, IoCartOutline } from 'react-icons/io5';

export default function Header({ onSearch, onLogin, showSearch }) {

  const [activeIndex, setActiveIndex] = useState(-1);
  useEffect(() => {
  if (!showSearch) {
    setQuery('');
    setSearchOpen(false);
  }
}, [showSearch]);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const { itemCount, setIsOpen } = useCart();
  const { user, logout } = useAuth();

  const suggestions = searchProducts(query).slice(0, 5);

  function handleKeyDown(e) {
  if (!showSuggestions || !query.trim() || suggestions.length === 0) {
    if (e.key === 'Escape') setShowSuggestions(false);
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    setActiveIndex((i) => (i + 1) % suggestions.length);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
  } else if (e.key === 'Enter' && activeIndex >= 0) {
    e.preventDefault();
    submit(suggestions[activeIndex].name);
    setActiveIndex(-1);
  } else if (e.key === 'Escape') {
    setShowSuggestions(false);
    setActiveIndex(-1);
  }
}

  function submit(text) {
    const value = text.trim();
    if (!value) return;
    onSearch(value);
    setQuery(value);
    setShowSuggestions(false);
    window.scrollTo(0, 0);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!searchOpen) {
      setSearchOpen(true);
      setTimeout(() => inputRef.current && inputRef.current.focus(), 0);
      return;
    }
    if (query.trim()) {
      submit(query);
    } else {
      setSearchOpen(false);
    }
  }

  function handleBlur() {
    setTimeout(() => {
      setShowSuggestions(false);
      if (!query.trim()) setSearchOpen(false);
    }, 150);
  }

  return (
    <header>
      <div className="header-main">
        <a href="/" className="logo">PrimaFresh</a>
        {showSearch && (
        <form
          onSubmit={handleSubmit}
          className={`search ${searchOpen ? 'is-open' : ''}`}
        >
          <div className="search-box">
            <input
              ref={inputRef}
              type="search"
              placeholder="Sök..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
                setActiveIndex(-1);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
            />
            {showSuggestions && query.trim() && (
              <ul className="suggestions">
                {suggestions.length === 0 ? (
                  <li className="no-match">Ingen matchning</li>
                ) : (
                 suggestions.map((p, index) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={index === activeIndex ? 'active' : ''}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => submit(p.name)}
                      >
                        {p.name}
                        {user && <span>€{p.price.toFixed(2)} / {p.unit}</span>}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
          <button type="submit" className="search-submit" aria-label="Sök">
            <IoSearchOutline />
          </button>
        </form>
        )}
        {user ? (
          <div className="account">
            <span className="account-name">Hej, {user.name.split(' ')[0]}</span>
            <button className="link-btn logout-btn" onClick={logout}>Logga ut</button>
          </div>
        ) : (
          <button className="icon-btn" onClick={onLogin} aria-label="Logga in">
            <IoPersonCircleOutline />
          </button>
        )}

        <button
          className="icon-btn cart-icon"
          onClick={() => setIsOpen(true)}
          aria-label="Order"
        >
          <IoCartOutline />
          <span className="cart-count">{itemCount}</span>
        </button>
      </div>
    </header>
  );
}