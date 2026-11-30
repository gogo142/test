import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product, onOpen, onLogin }) {
  const { user } = useAuth();

  function handleClick() {
    if (user) {
      onOpen && onOpen(product.id);
    } else {
      onLogin && onLogin();
    }
  }

  return (
    <div className="product-card">
      <div
        className="product-image-wrap clickable"
        onClick={() => onOpen && onOpen(product.id)}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="product-image-placeholder" />
        )}
      </div>

      <h3 className="clickable" onClick={() => onOpen && onOpen(product.id)}>
        {product.name}
      </h3>

      <button className="add-btn" onClick={handleClick}>
        Visa produkt
      </button>
    </div>
  );
}