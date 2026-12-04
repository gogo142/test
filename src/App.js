import { useState } from 'react';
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
import useReveal from './hooks/useReveal';
import Footer from './components/Footer';

function App() {
  const [page, setPage] = useState('shop');
  const [previousPage, setPreviousPage] = useState('shop');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('fruits');
  const [productId, setProductId] = useState(null);

  useReveal(page);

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

        {page === 'shop' && (
          <>
            <CategoryTiles onSelect={handleCategory} />
            <FeaturedProducts onOpen={openProduct} onLogin={openLogin} />
          </>
        )}
        {page === 'search' && (
          <SearchResults query={query} onBack={() => setPage('shop')} onOpen={openProduct} onLogin={openLogin} />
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
      <Footer />
    </>
  );
}

export default App;