import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product, onOpen, onLogin }) {
  const { user } = useAuth();

  return (
    <div className="product-card" onClick={() => onOpen && onOpen(product.id)}>
      <div
        className="product-image-wrap clickable"
        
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

      <h3 className="clickable">
        {product.name}
      </h3>

      <button className="add-btn">
        Visa produkt
      </button>
    </div>
  );
}