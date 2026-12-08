import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import CartPanel from './components/CartPanel';
import CategoryTiles from './components/CategoryTiles';
import FeaturedProducts from './components/FeaturedProducts';
import Checkout from './components/Checkout';
import SearchResults from './components/SearchResults';
import CategoryPage from './components/CategoryPage';
import ProductPage from './components/ProductPage';
import AuthPage from './components/AuthPage';
import AccountPage from './components/AccountPage';
import Admin from './components/Admin';
import { useAuth } from './context/AuthContext';
import { api } from './api';
import useReveal from './hooks/useReveal';
import Footer from './components/Footer';
import { CiCirclePlus } from "react-icons/ci";
import { TbArrowBack } from "react-icons/tb";

function App() {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'admin';

  const [page, setPage] = useState('shop');
  const [previousPage, setPreviousPage] = useState('shop');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('fruits');
  const [productId, setProductId] = useState(null);
  const [unseen, setUnseen] = useState(0);

  useReveal(page);

  // Admin only: check for new orders every 5 seconds
  useEffect(() => {
    if (!isAdmin) {
      setUnseen(0);
      return;
    }
    async function check() {
      try {
        const { count } = await api('/orders/unseen-count');
        setUnseen(count);
      } catch (err) {
        // ignore, try again next time
      }
    }
    check();
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer);
  }, [isAdmin, page]);

  function handleSearch(text) {
    setQuery(text);
    setPage('search');
  }

  function handleCategory(slug) {
    setCategory(slug);
    setPage('category');
    window.scrollTo(0, 0);
  }

  function openProduct(id) {
    if (page !== 'product') setPreviousPage(page);
    setProductId(id);
    setPage('product');
    window.scrollTo(0, 0);
  }

  function openLogin() {
    setPage('auth');
    window.scrollTo(0, 0);
  }

  function closeProduct() {
    setPage(previousPage);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <Header
        onSearch={handleSearch}
        onLogin={openLogin}
        showSearch={page === 'shop' || page === 'product' || page === 'category'}
      />
      <CartPanel onCheckout={() => setPage('checkout')} />

      <main>
        {page === 'auth' && (
          <AuthPage onDone={() => setPage('shop')} onBack={() => setPage('shop')} />
        )}

        {page === 'account' && user && (
          <AccountPage
            onBack={() => setPage('shop')}
            onDeleted={() => setPage('shop')}
          />
        )}

        {page === 'admin' && isAdmin && <Admin />}

        {page === 'shop' && (
          <>
            <CategoryTiles onSelect={handleCategory} />
            <FeaturedProducts onOpen={openProduct} onLogin={openLogin} />
          </>
        )}

        {page === 'search' && (
          <SearchResults
            query={query}
            onBack={() => setPage('shop')}
            onOpen={openProduct}
            onLogin={openLogin}
          />
        )}

        {page === 'category' && (
          <CategoryPage
            slug={category}
            onSelect={handleCategory}
            onBack={() => setPage('shop')}
            onOpen={openProduct}
            onLogin={openLogin}
          />
        )}

        {page === 'product' && (
          <ProductPage
            key={productId}
            productId={productId}
            onOpen={openProduct}
            onBack={closeProduct}
            onLogin={openLogin}
          />
        )}

        {page === 'checkout' && <Checkout onBack={() => setPage('shop')} />}
      </main>

      {isAdmin && (
        <div style={{ textAlign: 'center', marginTop: 60, marginBottom: -70 }}>
          <button
            className="link-btn"
            style={{ color: '#000', fontSize: 30 }}
            onClick={() => {
              setPage(page === 'admin' ? 'shop' : 'admin');
              window.scrollTo(0, 0);
            }}
          >
            {page === 'admin' ? <TbArrowBack /> : <CiCirclePlus />}
            {unseen > 0 && page !== 'admin' && (
              <span
                style={{
                  background: '#b00020',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '1px 6px',
                  marginLeft: 6,
                  fontSize: 11,
                }}
              >
                {unseen}
              </span>
            )}
          </button>
        </div>
      )}

      {user && !isAdmin && (
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button
            className="link-btn"
            style={{ color: '#666', fontSize: 13 }}
            onClick={() => {
              setPage('account');
              window.scrollTo(0, 0);
            }}
          >
            Mitt konto
          </button>
        </div>
      )}

      <Footer />
    </>
  );
}

export default App;