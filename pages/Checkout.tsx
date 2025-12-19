
import React, { useState } from 'react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { CreditCard, Truck, CheckCircle2 } from 'lucide-react';

const Checkout: React.FC = () => {
  const { cart, total, clearCart } = useCart();
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: profile?.nome || '',
    email: profile?.email || '',
    cpf: '',
    endereco: '',
    cidade: '',
    cep: '',
    paymentMethod: 'pix'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=checkout');
      return;
    }
    
    setLoading(true);

    try {
      const affiliateRef = localStorage.getItem('affiliate_ref');
      
      // 1. Create Order
      const orderRef = await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        produtos: cart,
        valorTotal: total,
        statusPagamento: 'pago', // Simulated as if payment was successful
        statusPedido: 'processando',
        afiliadoId: affiliateRef || null,
        criadoEm: serverTimestamp(),
        cliente: formData
      });

      // 2. Handle Affiliate Commission
      if (affiliateRef) {
        // Find affiliate by their code
        const q = query(collection(db, 'affiliates'), where('codigoReferencia', '==', affiliateRef));
        const affiliateSnap = await getDocs(q);
        
        if (!affiliateSnap.empty) {
          const affDoc = affiliateSnap.docs[0];
          const affData = affDoc.data();
          const commissionValue = (total * (affData.percentualComissao / 100));

          // Register commission
          await addDoc(collection(db, 'commissions'), {
            orderId: orderRef.id,
            afiliadoId: affDoc.id, // Using doc ID for simpler relationship
            valor: commissionValue,
            status: 'pendente',
            criadoEm: serverTimestamp()
          });

          // Update affiliate totals
          await updateDoc(doc(db, 'affiliates', affDoc.id), {
            saldo: increment(commissionValue),
            totalVendas: increment(1)
          });
        }
      }

      // 3. Clear Cart & State
      clearCart();
      localStorage.removeItem('affiliate_ref');
      setSuccess(true);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      alert('Erro ao processar pedido.');
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="flex justify-center">
          <div className="bg-green-100 text-green-600 p-6 rounded-full">
            <CheckCircle2 size={64} />
          </div>
        </div>
        <h1 className="text-3xl font-bold">Pedido Realizado com Sucesso!</h1>
        <p className="text-gray-500">Obrigado pela sua compra. Enviamos os detalhes do pedido para seu e-mail.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
        >
          Voltar para Loja
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Info */}
          <section className="bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
              <Truck className="text-indigo-600" />
              <span>Informações de Entrega</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                type="text" placeholder="Nome Completo" required 
                className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.nome} onChange={(e) => setFormData({...formData, nome: e.target.value})}
              />
              <input 
                type="email" placeholder="E-mail" required 
                className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
              <input 
                type="text" placeholder="CPF" required 
                className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.cpf} onChange={(e) => setFormData({...formData, cpf: e.target.value})}
              />
              <input 
                type="text" placeholder="CEP" required 
                className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.cep} onChange={(e) => setFormData({...formData, cep: e.target.value})}
              />
              <div className="md:col-span-2">
                <input 
                  type="text" placeholder="Endereço Completo" required 
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.endereco} onChange={(e) => setFormData({...formData, endereco: e.target.value})}
                />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
              <CreditCard className="text-indigo-600" />
              <span>Método de Pagamento</span>
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {['pix', 'cartão', 'boleto'].map(method => (
                <label key={method} className={`
                  flex flex-col items-center justify-center p-4 border rounded-xl cursor-pointer transition
                  ${formData.paymentMethod === method ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'hover:border-indigo-300'}
                `}>
                  <input 
                    type="radio" name="payment" value={method} className="hidden"
                    onChange={() => setFormData({...formData, paymentMethod: method})}
                  />
                  <span className="uppercase font-bold text-xs">{method}</span>
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Order Review */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="font-bold mb-4">Resumo do Pedido</h2>
            <div className="max-h-60 overflow-y-auto pr-2 space-y-4 mb-4">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{item.quantidade}x {item.nome}</span>
                  <span className="font-medium text-gray-900">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-indigo-600">R$ {total.toFixed(2)}</span>
              </div>
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold mt-6 hover:bg-green-700 transition disabled:bg-gray-400"
            >
              {loading ? 'Processando...' : `Pagar R$ ${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
