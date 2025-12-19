
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { ChevronLeft, ShoppingCart, Heart, Share2 } from 'lucide-react';

const ProductDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as Product;
        setProduct({ ...data, id: docSnap.id });
        if (data.tamanhos?.length > 0) setSelectedSize(data.tamanhos[0]);
        if (data.cores?.length > 0) setSelectedColor(data.cores[0]);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      productId: product.id,
      nome: product.nome,
      preco: product.preco,
      quantidade: 1,
      tamanho: selectedSize,
      cor: selectedColor
    });
    navigate('/cart');
  };

  if (loading) return <div className="max-w-7xl mx-auto p-8 animate-pulse space-y-8">
    <div className="h-96 bg-gray-200 rounded-2xl w-full"></div>
  </div>;

  if (!product) return <div className="max-w-7xl mx-auto p-8">Produto não encontrado.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-indigo-600 mb-8 transition">
        <ChevronLeft size={20} />
        <span>Voltar</span>
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100">
            <img 
              src={product.imagens[0] || `https://picsum.photos/seed/${product.id}/800/1000`} 
              alt={product.nome} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {product.imagens.map((img, i) => (
              <div key={i} className="aspect-square rounded-lg overflow-hidden bg-gray-100 cursor-pointer border-2 hover:border-indigo-500">
                <img src={img} alt={`${product.nome} ${i}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.nome}</h1>
            <p className="text-2xl font-bold text-indigo-600">R$ {product.preco.toFixed(2)}</p>
          </div>

          <div className="prose prose-sm text-gray-600">
            <p>{product.descricao}</p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Escolha o Tamanho</h3>
            <div className="flex flex-wrap gap-3">
              {product.tamanhos?.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 border rounded-lg transition ${
                    selectedSize === size ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 hover:border-indigo-500'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Cores Disponíveis</h3>
            <div className="flex flex-wrap gap-3">
              {product.cores?.map(color => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 py-2 border rounded-lg transition ${
                    selectedColor === color ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 hover:border-indigo-500'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-4 pt-4">
            <button 
              onClick={handleAddToCart}
              className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition"
            >
              <ShoppingCart size={20} />
              <span>Adicionar ao Carrinho</span>
            </button>
            <button className="p-4 border rounded-xl text-gray-400 hover:text-red-500 hover:border-red-500 transition">
              <Heart size={24} />
            </button>
            <button className="p-4 border rounded-xl text-gray-400 hover:text-indigo-600 hover:border-indigo-600 transition">
              <Share2 size={24} />
            </button>
          </div>

          <div className="border-t pt-8 space-y-4">
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <span className="material-icons text-green-500">local_shipping</span>
              <span>Frete grátis para todo o Brasil em compras acima de R$ 199</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <span className="material-icons text-blue-500">security</span>
              <span>Compra 100% segura e garantia de 30 dias</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
