
import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      const q = query(collection(db, 'products'), where('ativo', '==', true));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(items);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-12 h-64 md:h-96">
        <img 
          src="https://picsum.photos/seed/fashion1/1200/600" 
          alt="Banner" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-white text-center px-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Nova Coleção 2024</h1>
          <p className="text-lg md:text-xl mb-8">Estilo, conforto e exclusividade em cada peça.</p>
          <button className="bg-white text-gray-900 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition">Ver Coleção</button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 space-y-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Categorias</h3>
            <div className="space-y-2">
              {['Lançamentos', 'Masculino', 'Feminino', 'Infantil', 'Promoção'].map(cat => (
                <label key={cat} className="flex items-center space-x-2 cursor-pointer group">
                  <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
                  <span className="text-gray-600 group-hover:text-indigo-600 transition">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Nossos Produtos</h2>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Buscar produtos..." 
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="animate-pulse bg-gray-200 rounded-xl h-80"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <Link to={`/product/${product.id}`} key={product.id} className="group">
                  <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                    <div className="aspect-[3/4] overflow-hidden relative">
                      <img 
                        src={product.imagens[0] || `https://picsum.photos/seed/${product.id}/400/500`} 
                        alt={product.nome} 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      {product.estoque < 5 && (
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] uppercase font-bold px-2 py-1 rounded">Últimas unidades</span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 line-clamp-1">{product.nome}</h3>
                      <p className="text-gray-500 text-sm mb-2">{product.categoria || 'Moda'}</p>
                      <p className="text-lg font-bold text-indigo-600">R$ {product.preco.toFixed(2)}</p>
                    </div>
                  </div>
                </Link>
              ))}
              {filteredProducts.length === 0 && (
                <div className="col-span-full py-20 text-center text-gray-500">
                  Nenhum produto encontrado para sua busca.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
