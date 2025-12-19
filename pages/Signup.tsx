
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserRole } from '../types';
import { UserPlus, Mail, Lock, User as UserIcon } from 'lucide-react';

const Signup: React.FC = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    password: '',
    tipo: UserRole.CLIENT
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user } = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      // Create User Profile
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        nome: formData.nome,
        email: formData.email,
        tipo: formData.tipo,
        status: 'ativo',
        criadoEm: serverTimestamp()
      });

      // If Affiliate, create Affiliate record
      if (formData.tipo === UserRole.AFFILIATE) {
        const refCode = formData.nome.toLowerCase().replace(/\s/g, '') + Math.floor(1000 + Math.random() * 9000);
        await setDoc(doc(db, 'affiliates', user.uid), {
          userId: user.uid,
          codigoReferencia: refCode,
          percentualComissao: 10, // Default 10%
          saldo: 0,
          totalVendas: 0,
          totalCliques: 0
        });
      }

      navigate('/');
    } catch (err: any) {
      setError('Erro ao criar conta. Verifique os dados.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-extrabold text-gray-900">Comece sua jornada</h2>
        <p className="mt-2 text-gray-600">Escolha como você quer usar o MODAAPP</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border">
          <form className="space-y-6" onSubmit={handleSignup}>
            {/* Account Type Selector */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({...formData, tipo: UserRole.CLIENT})}
                className={`py-3 rounded-xl text-sm font-bold border transition ${formData.tipo === UserRole.CLIENT ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-500 hover:border-indigo-300'}`}
              >
                Sou Cliente
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, tipo: UserRole.AFFILIATE})}
                className={`py-3 rounded-xl text-sm font-bold border transition ${formData.tipo === UserRole.AFFILIATE ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-500 hover:border-indigo-300'}`}
              >
                Quero ser Afiliado
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Nome Completo</label>
              <div className="mt-1 relative">
                <input
                  type="text" required value={formData.nome} onChange={(e) => setFormData({...formData, nome: e.target.value})}
                  className="appearance-none block w-full px-10 py-3 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="João Silva"
                />
                <UserIcon className="absolute left-3 top-3.5 text-gray-400" size={20} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">E-mail</label>
              <div className="mt-1 relative">
                <input
                  type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="appearance-none block w-full px-10 py-3 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="seu@email.com"
                />
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Senha</label>
              <div className="mt-1 relative">
                <input
                  type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="appearance-none block w-full px-10 py-3 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="No mínimo 6 caracteres"
                />
                <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

            <div>
              <button
                type="submit" disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition disabled:bg-gray-400"
              >
                {loading ? 'Criando Conta...' : 'Cadastrar agora'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Já tem uma conta?{' '}
              <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500">
                Fazer login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
