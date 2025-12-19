
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Order, UserProfile, Affiliate } from '../types';
import { Plus, Trash2, Edit, LayoutDashboard, ShoppingBag, Users, BarChart3, X } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    nome: '', preco: 0, estoque: 0, descricao: '', imagens: [], tamanhos: ['P', 'M', 'G'], cores: ['Preto', 'Branco'], ativo: true
  });

  useEffect(() => {
    const fetchData = async () => {
      const prodSnap = await getDocs(collection(db, 'products'));
      setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
      
      const orderSnap = await getDocs(collection(db, 'orders'));
      setOrders(orderSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));

      const userSnap = await getDocs(collection(db, 'users'));
      setUsers(userSnap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
      
      setLoading(false);
    };
    if (isAdmin) fetchData();
  }, [isAdmin]);

  const handleSaveProduct = async () => {
    try {
      const prodRef = doc(collection(db, 'products'));
      await setDoc(prodRef, {
        ...newProduct,
        id: prodRef.id,
        criadoEm: serverTimestamp()
      });
      alert('Produto salvo!');
      setShowModal(false);
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Excluir este produto?')) {
      await deleteDoc(doc(db, 'products', id));
      setProducts(products.filter(p => p.id !== id));
    }
  };

  if (!isAdmin) return <div className="p-8 text-center">Acesso restrito ao administrador.</div>;
  if (loading) return <div className="p-8 text-center animate-pulse">Carregando dados do mestre...</div>;

  const totalRevenue = orders.reduce((acc, o) => acc + o.valorTotal, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Painel Administrativo</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center space-x-2 hover:bg-indigo-700 transition"
        >
          <Plus size={20} />
          <span>Novo Produto</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-green-100 text-green-600 rounded-full"><BarChart3 size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Receita Total</p>
            <p className="text-2xl font-bold">R$ {totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-blue-100 text-blue-600 rounded-full"><ShoppingBag size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Total Pedidos</p>
            <p className="text-2xl font-bold">{orders.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-indigo-100 text-indigo-600 rounded-full"><Users size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Afiliados</p>
            <p className="text-2xl font-bold">{users.filter(u => u.tipo === 'afiliado').length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-gray-100 text-gray-600 rounded-full"><LayoutDashboard size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Produtos</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-bold">Gerenciar Produtos</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-[10px] tracking-widest">
              <tr>
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4">Preço</th>
                <th className="px-6 py-4">Estoque</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map(p => (
                <tr key={p.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <img src={`https://picsum.photos/seed/${p.id}/50/50`} className="w-10 h-10 rounded-lg object-cover" />
                      <span className="font-medium text-gray-900">{p.nome}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">R$ {p.preco.toFixed(2)}</td>
                  <td className="px-6 py-4">{p.estoque} un.</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {p.ativo ? 'ATIVO' : 'INATIVO'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button className="text-gray-400 hover:text-indigo-600 transition"><Edit size={18} /></button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="text-gray-400 hover:text-red-500 transition"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Produto */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg">Novo Produto</h3>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <div className="p-6 space-y-4">
              <input 
                type="text" placeholder="Nome do Produto" 
                className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                value={newProduct.nome} onChange={e => setNewProduct({...newProduct, nome: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" placeholder="Preço (R$)" 
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newProduct.preco} onChange={e => setNewProduct({...newProduct, preco: Number(e.target.value)})}
                />
                <input 
                  type="number" placeholder="Estoque" 
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newProduct.estoque} onChange={e => setNewProduct({...newProduct, estoque: Number(e.target.value)})}
                />
              </div>
              <textarea 
                placeholder="Descrição" rows={4}
                className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                value={newProduct.descricao} onChange={e => setNewProduct({...newProduct, descricao: e.target.value})}
              ></textarea>
              <button 
                onClick={handleSaveProduct}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition"
              >
                Salvar Produto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
