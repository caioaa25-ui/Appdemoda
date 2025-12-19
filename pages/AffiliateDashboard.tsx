
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Affiliate, Commission } from '../types';
import { Share2, TrendingUp, Users, Wallet, Copy, Check } from 'lucide-react';

const AffiliateDashboard: React.FC = () => {
  const { user, isAffiliate } = useAuth();
  const [affiliateData, setAffiliateData] = useState<Affiliate | null>(null);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchAffiliateData = async () => {
      if (!user) return;
      const docRef = doc(db, 'affiliates', user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setAffiliateData(docSnap.data() as Affiliate);
      }

      const q = query(
        collection(db, 'commissions'), 
        where('afiliadoId', '==', user.uid),
        orderBy('criadoEm', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const comms = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Commission));
      setCommissions(comms);
      
      setLoading(false);
    };

    if (isAffiliate) fetchAffiliateData();
  }, [user, isAffiliate]);

  const copyLink = () => {
    if (!affiliateData) return;
    const url = `${window.location.origin}/?ref=${affiliateData.codigoReferencia}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isAffiliate) return <div className="p-8 text-center">Acesso restrito a afiliados.</div>;
  if (loading) return <div className="p-8 animate-pulse text-center">Carregando painel...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Painel do Afiliado</h1>
          <p className="text-gray-500">Acompanhe seu desempenho e ganhos em tempo real.</p>
        </div>
        <div className="bg-indigo-600 text-white p-4 rounded-2xl flex items-center space-x-4 shadow-lg w-full md:w-auto">
          <Wallet size={32} />
          <div>
            <p className="text-xs uppercase font-bold opacity-80">Saldo Disponível</p>
            <p className="text-2xl font-bold">R$ {affiliateData?.saldo.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Referral Link Card */}
      <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <Share2 size={24} />
          </div>
          <div>
            <h3 className="font-bold">Seu link de indicação</h3>
            <p className="text-sm text-gray-500">Compartilhe e ganhe {affiliateData?.percentualComissao}% em cada venda.</p>
          </div>
        </div>
        <div className="flex w-full md:w-auto border rounded-xl overflow-hidden">
          <input 
            type="text" readOnly 
            value={`${window.location.origin}/?ref=${affiliateData?.codigoReferencia}`} 
            className="bg-gray-50 px-4 py-3 outline-none flex-1 text-sm md:w-64"
          />
          <button 
            onClick={copyLink}
            className="bg-indigo-600 text-white px-6 py-3 font-bold hover:bg-indigo-700 transition flex items-center space-x-2"
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            <span>{copied ? 'Copiado!' : 'Copiar'}</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-blue-100 text-blue-600 rounded-full"><TrendingUp size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Vendas Realizadas</p>
            <p className="text-2xl font-bold">{affiliateData?.totalVendas}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-green-100 text-green-600 rounded-full"><Users size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Cliques no Link</p>
            <p className="text-2xl font-bold">{affiliateData?.totalCliques}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-purple-100 text-purple-600 rounded-full"><Wallet size={24} /></div>
          <div>
            <p className="text-gray-500 text-sm">Comissão Média</p>
            <p className="text-2xl font-bold">{affiliateData?.percentualComissao}%</p>
          </div>
        </div>
      </div>

      {/* Commissions History */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-bold">Histórico de Comissões</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-[10px] tracking-widest">
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">ID Pedido</th>
                <th className="px-6 py-4">Valor Pedido</th>
                <th className="px-6 py-4">Comissão</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {commissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500">Nenhuma comissão registrada ainda.</td>
                </tr>
              ) : (
                commissions.map(c => (
                  <tr key={c.id}>
                    <td className="px-6 py-4">{new Date(c.criadoEm?.toDate()).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4 font-mono text-gray-400">#{c.orderId.slice(-6)}</td>
                    <td className="px-6 py-4">R$ {(c.valor / 0.1).toFixed(2)}</td> {/* Simulated base value */}
                    <td className="px-6 py-4 font-bold text-indigo-600">R$ {c.valor.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${c.status === 'pendente' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboard;
