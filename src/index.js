import ReactDOM from 'react-dom/client';
import App from './App';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { PriceProvider } from './context/PriceContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <AuthProvider>
        <PriceProvider>
            <CartProvider>
                <App />
            </CartProvider>
        </PriceProvider>
    </AuthProvider>
);
