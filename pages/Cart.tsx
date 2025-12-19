
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';

const CartPage: React.FC = () => {
  const { cart, total, removeFromCart, updateQuantity } = useCart();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Seu carrinho está vazio</h2>
        <p className="text-gray-500 mb-8">Que tal explorar nossos produtos e encontrar algo incrível?</p>
        <Link to="/" className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
          Ver Produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Seu Carrinho</h1>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-6">
          {cart.map((item) => (
            <div key={`${item.productId}-${item.tamanho}-${item.cor}`} className="bg-white p-4 rounded-2xl flex items-center space-x-4 border shadow-sm">
              <img 
                src={`https://picsum.photos/seed/${item.productId}/200/200`} 
                alt={item.nome} 
                className="w-24 h-24 object-cover rounded-xl"
              />
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-bold text-gray-900">{item.nome}</h3>
                  <button 
                    onClick={() => removeFromCart(item.productId, item.tamanho, item.cor)}
                    className="text-gray-400 hover:text-red-500 transition"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-2">Tam: {item.tamanho} | Cor: {item.cor}</p>
                <div className="flex justify-between items-center">
                  <div className="flex items-center border rounded-lg">
                    <button 
                      onClick={() => updateQuantity(item.productId, item.tamanho, item.cor, item.quantidade - 1)}
                      className="p-1 hover:text-indigo-600 transition"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantidade}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.tamanho, item.cor, item.quantidade + 1)}
                      className="p-1 hover:text-indigo-600 transition"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <p className="font-bold text-indigo-600">R$ {(item.preco * item.quantidade).toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white p-8 rounded-2xl border shadow-sm h-fit space-y-6">
          <h2 className="text-xl font-bold">Resumo do Pedido</h2>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Frete</span>
              <span className="text-green-500 font-medium">Grátis</span>
            </div>
            <div className="border-t pt-4 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <Link to="/checkout" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition">
            <span>Ir para Checkout</span>
            <ArrowRight size={20} />
          </Link>

          <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">
            Pagamento 100% seguro via Stripe/Mercado Pago
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
