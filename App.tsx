
import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  CreditCard, 
  LogOut, 
  Menu, 
  X, 
  Search, 
  Plus, 
  AlertTriangle,
  TrendingUp,
  ChevronRight,
  Printer,
  UserPlus,
  LogIn,
  Trash2,
  Edit3,
  CheckCircle,
  Clock,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { INITIAL_STATE } from './services/mockData';
import { AppState, UserRole, InvoiceStatus, Product, Customer, Invoice, User, Payment } from './types';

// --- SECURITY UTILS (Simulation of Backend Hashing) ---
const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "pharmakin-salt"); // Simple salt simulation
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

const STORAGE_KEY = 'pharmagp_app_state';
const AUTH_STORE_KEY = 'pharmagp_users';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_STATE;
      }
    }
    return INITIAL_STATE;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'products' | 'invoices' | 'payments'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const isLoggedIn = !!state.user;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // --- ACTIONS ---
  const handleAuthSuccess = (user: User) => {
    setState(prev => ({ ...prev, user }));
  };

  const handleLogout = () => {
    // Suppression explicite de la session
    setState(prev => {
      const newState = { ...prev, user: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      return newState;
    });
    setActiveTab('dashboard');
  };

  // --- CRUD Handlers ---
  const addCustomer = (c: Customer) => setState(prev => ({ ...prev, customers: [...prev.customers, c] }));
  const updateCustomer = (updatedC: Customer) => setState(prev => ({ ...prev, customers: prev.customers.map(c => c.id === updatedC.id ? updatedC : c) }));
  const deleteCustomer = (id: string) => {
    if(window.confirm("Supprimer définitivement ce client ?")) {
      setState(prev => ({ ...prev, customers: prev.customers.filter(c => c.id !== id) }));
    }
  };

  const addProduct = (p: Product) => setState(prev => ({ ...prev, products: [...prev.products, p] }));
  const updateProduct = (updatedP: Product) => setState(prev => ({ ...prev, products: prev.products.map(p => p.id === updatedP.id ? updatedP : p) }));
  const deleteProduct = (id: string) => {
    if(window.confirm("Retirer ce produit ?")) {
      setState(prev => ({ ...prev, products: prev.products.filter(p => p.id !== id) }));
    }
  };

  const addInvoice = (inv: Invoice) => setState(prev => ({ ...prev, invoices: [inv, ...prev.invoices] }));
  const deleteInvoice = (id: string) => {
    if(window.confirm("Supprimer cette facture ?")) {
      setState(prev => ({ ...prev, invoices: prev.invoices.filter(i => i.id !== id) }));
    }
  };
  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setState(prev => ({ ...prev, invoices: prev.invoices.map(i => i.id === id ? { ...i, status } : i) }));
  };

  const addPayment = (pay: Payment) => {
    setState(prev => {
      const newPayments = [...prev.payments, pay];
      const newInvoices = prev.invoices.map(inv => inv.id === pay.invoiceId ? { ...inv, status: InvoiceStatus.PAID } : inv);
      return { ...prev, payments: newPayments, invoices: newInvoices };
    });
  };

  if (!isLoggedIn) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900 font-inter">
      {/* Mobile Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-green-600 text-white rounded-lg shadow-xl active:scale-95 transition-transform">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 shadow-lg lg:shadow-none`}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-10 group">
              <div className="w-12 h-12 bg-green-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-green-100 group-hover:rotate-6 transition-transform">pG</div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-green-700">pharmaGP</h1>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pharmakin Systems</p>
              </div>
            </div>
            <nav className="space-y-1">
              <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} />
              <NavItem icon={<Users size={20} />} label="Clients" active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setIsSidebarOpen(false); }} />
              <NavItem icon={<Package size={20} />} label="Catalogue & Stock" active={activeTab === 'products'} onClick={() => { setActiveTab('products'); setIsSidebarOpen(false); }} />
              <NavItem icon={<FileText size={20} />} label="Facturation" active={activeTab === 'invoices'} onClick={() => { setActiveTab('invoices'); setIsSidebarOpen(false); }} />
              <NavItem icon={<CreditCard size={20} />} label="Trésorerie" active={activeTab === 'payments'} onClick={() => { setActiveTab('payments'); setIsSidebarOpen(false); }} />
            </nav>
          </div>
          <div className="mt-auto p-6 border-t border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-green-700 font-black">
                {state.user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold text-gray-800 truncate">{state.user?.name}</p>
                <p className="text-[10px] font-bold text-green-600 uppercase">{state.user?.role}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout} 
              className="flex items-center gap-3 text-sm font-bold text-gray-500 hover:text-red-600 transition-all w-full py-2 px-1 group"
            >
              <div className="p-2 rounded-lg bg-white group-hover:bg-red-50 shadow-sm border border-gray-100">
                <LogOut size={16} />
              </div>
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto h-screen p-4 lg:p-10">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">
              {activeTab === 'dashboard' && "Tableau de Bord"}
              {activeTab === 'clients' && "Annuaire Clients"}
              {activeTab === 'products' && "Inventaire Pharmaceutique"}
              {activeTab === 'invoices' && "Documents Commerciaux"}
              {activeTab === 'payments' && "Journal des Paiements"}
            </h2>
            <p className="text-gray-500 font-medium mt-1">Gérez l'activité de Pharmakin en temps réel.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-2 text-sm font-bold text-gray-600">
             <Clock size={16} className="text-green-500" />
             {new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
          </div>
        </header>

        {activeTab === 'dashboard' && <DashboardView state={state} />}
        {activeTab === 'clients' && <ClientsView state={state} onAdd={addCustomer} onUpdate={updateCustomer} onDelete={deleteCustomer} />}
        {activeTab === 'products' && <ProductsView state={state} onAdd={addProduct} onUpdate={updateProduct} onDelete={deleteProduct} />}
        {activeTab === 'invoices' && <InvoicesView state={state} onAdd={addInvoice} onDelete={deleteInvoice} onStatusChange={updateInvoiceStatus} />}
        {activeTab === 'payments' && <PaymentsView state={state} onAdd={addPayment} />}
      </main>
    </div>
  );
}

// --- SHARED UI COMPONENTS ---

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 ${active ? 'bg-green-600 text-white shadow-xl shadow-green-100 translate-x-1' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}>
      {icon} <span>{label}</span>
    </button>
  );
}

function AuthView({ onAuthSuccess }: { onAuthSuccess: (user: User) => void }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Simulation de délai réseau
    await new Promise(r => setTimeout(r, 800));

    const usersStr = localStorage.getItem(AUTH_STORE_KEY) || '[]';
    const users = JSON.parse(usersStr);
    const foundUser = users.find((u: any) => u.email === email);

    if (foundUser) {
      const hashedPassword = await hashPassword(password);
      if (foundUser.passwordHash === hashedPassword) {
        onAuthSuccess({
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role
        });
      } else {
        setError("Mot de passe incorrect. Veuillez réessayer.");
      }
    } else {
      setError("Aucun compte associé à cet email.");
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as UserRole;

    if (password.length < 6) {
      setError("Le mot de passe doit faire au moins 6 caractères.");
      setLoading(false);
      return;
    }

    const usersStr = localStorage.getItem(AUTH_STORE_KEY) || '[]';
    const users = JSON.parse(usersStr);

    if (users.some((u: any) => u.email === email)) {
      setError("Cet email est déjà utilisé.");
      setLoading(false);
      return;
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      passwordHash,
      role
    };

    users.push(newUser);
    localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(users));

    onAuthSuccess({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    });
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 font-inter">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 border border-gray-100">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-green-600 rounded-3xl flex items-center justify-center text-white font-black text-3xl mb-6 shadow-2xl shadow-green-100">pG</div>
          <h1 className="text-4xl font-black text-green-700 tracking-tighter">pharmaGP</h1>
          <p className="text-gray-400 font-bold uppercase text-[11px] tracking-[0.2em] mt-2">Accès Sécurisé Pharmakin</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-2xl flex items-center gap-3 border border-red-100 animate-in fade-in slide-in-from-top-2">
            <AlertTriangle size={20} className="shrink-0" />
            <p className="font-bold">{error}</p>
          </div>
        )}

        <form className="space-y-5" onSubmit={isRegistering ? handleRegister : handleLogin}>
          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Nom & Prénom</label>
                <input name="name" type="text" placeholder="Ex: Marc Lavoie" required className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all bg-gray-50 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Fonction pG</label>
                <select name="role" required className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none bg-gray-50 text-sm font-bold cursor-pointer">
                  <option value={UserRole.COMMERCIAL}>Commercial</option>
                  <option value={UserRole.MANAGER}>Gestionnaire</option>
                  <option value={UserRole.ADMIN}>Administrateur</option>
                </select>
              </div>
            </>
          )}
          
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Email pro</label>
            <input name="email" type="email" placeholder="votre@pharmagp.com" required className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all bg-gray-50 text-sm font-bold" />
          </div>
          
          <div className="relative">
            <label className="block text-xs font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Mot de passe</label>
            <div className="relative">
              <input 
                name="password" 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                required 
                className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all bg-gray-50 text-sm font-bold" 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-green-100 hover:bg-green-700 hover:-translate-y-1 flex items-center justify-center gap-3 mt-10 transition-all disabled:opacity-70 disabled:translate-y-0"
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : (isRegistering ? <UserPlus size={24} /> : <LogIn size={24} />)} 
            <span className="text-lg">{isRegistering ? "Créer l'accès" : "S'identifier"}</span>
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-100 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            {isRegistering ? "Déjà membre de l'équipe ?" : "Nouvel arrivant chez Pharmakin ?"}
          </p>
          <button 
            onClick={() => { setIsRegistering(!isRegistering); setError(null); }} 
            className="text-green-600 font-black hover:text-green-800 transition-colors text-sm underline decoration-2 underline-offset-4"
          >
            {isRegistering ? "Connexion directe" : "Demander mes identifiants"}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- VIEW COMPONENTS (Dashboard, Clients, etc.) ---

function DashboardView({ state }: { state: AppState }) {
  const stats = useMemo(() => {
    const totalSales = state.invoices.reduce((acc, curr) => acc + curr.total, 0);
    const unpaidInvoices = state.invoices.filter(i => i.status === InvoiceStatus.UNPAID);
    const lowStockCount = state.products.filter(p => p.stockQty <= p.minThreshold).length;
    return {
      totalSales,
      invoiceCount: state.invoices.length,
      unpaidCount: unpaidInvoices.length,
      unpaidTotal: unpaidInvoices.reduce((acc, curr) => acc + curr.total, 0),
      lowStockCount
    };
  }, [state]);

  const chartData = [
    { name: 'Jan', sales: 0 }, { name: 'Fév', sales: 0 }, { name: 'Mar', sales: 0 },
    { name: 'Avr', sales: 0 }, { name: 'Mai', sales: 0 }, { name: 'Juin', sales: stats.totalSales || 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="CA Global" value={formatCurrency(stats.totalSales)} sub="Performance nette" icon={<TrendingUp size={28} className="text-green-600" />} color="bg-green-50" />
        <StatCard label="Documents" value={stats.invoiceCount.toString()} sub="Factures émises" icon={<FileText size={28} className="text-blue-600" />} color="bg-blue-50" />
        <StatCard label="Créances" value={formatCurrency(stats.unpaidTotal)} sub={`${stats.unpaidCount} dossiers`} icon={<AlertTriangle size={28} className="text-red-600" />} color="bg-red-50" />
        <StatCard label="Stock Alert" value={stats.lowStockCount.toString()} sub="Seuils critiques" icon={<Package size={28} className="text-orange-600" />} color="bg-orange-50" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-xl text-gray-800 tracking-tight">Courbe de Croissance</h3>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase">
              <div className="w-3 h-3 rounded-full bg-green-500"></div> Ventes ($)
            </div>
          </div>
          {state.invoices.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} />
                  <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '15px' }} />
                  <Bar dataKey="sales" fill="#16A34A" radius={[10, 10, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-gray-300 gap-4 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100">
               <TrendingUp size={48} />
               <p className="font-bold text-sm">Prêt pour les premières ventes Pharmakin.</p>
            </div>
          )}
        </div>
        
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="font-black text-xl text-gray-800 tracking-tight mb-8">Stock à réapprovisionner</h3>
          <div className="space-y-4">
            {state.products.filter(p => p.stockQty <= p.minThreshold).map(p => (
              <div key={p.id} className="flex items-center gap-4 p-4 rounded-2xl bg-orange-50 border border-orange-100 group hover:bg-orange-100 transition-all cursor-pointer">
                <div className="p-3 bg-white rounded-xl shadow-sm text-orange-600"><Package size={20} /></div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-black text-sm text-gray-800 truncate">{p.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-orange-700 uppercase">Stock: {p.stockQty}</span>
                    <span className="w-1 h-1 rounded-full bg-orange-300"></span>
                    <span className="text-[10px] font-bold text-orange-400 uppercase">Min: {p.minThreshold}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="text-orange-300 group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
            {state.products.filter(p => p.stockQty <= p.minThreshold).length === 0 && (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500">
                  <CheckCircle size={32} />
                </div>
                <p className="text-gray-400 font-bold text-sm italic">Inventaire optimisé.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon, color }: { label: string, value: string, sub: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-7 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 relative overflow-hidden group">
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 group-hover:scale-110 transition-transform ${color}`}></div>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ${color} shadow-sm group-hover:rotate-3 transition-transform`}>{icon}</div>
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
      <h4 className="text-3xl font-black mt-2 text-gray-900 tracking-tight">{value}</h4>
      <p className="text-xs text-gray-400 mt-2 font-bold">{sub}</p>
    </div>
  );
}

function ClientsView({ state, onAdd, onUpdate, onDelete }: { state: AppState, onAdd: (c: Customer) => void, onUpdate: (c: Customer) => void, onDelete: (id: string) => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingClient, setEditingClient] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = state.customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const clientData: Customer = {
      id: editingClient?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      createdAt: editingClient?.createdAt || new Date().toISOString().split('T')[0],
    };
    editingClient ? onUpdate(clientData) : onAdd(clientData);
    setIsModalOpen(false);
    setEditingClient(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row gap-6 justify-between items-center bg-gray-50/30">
        <div className="relative w-full md:w-[450px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input type="text" placeholder="Rechercher par nom ou email..." className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 text-sm font-bold shadow-sm transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <button onClick={() => { setEditingClient(null); setIsModalOpen(true); }} className="w-full md:w-auto flex items-center justify-center gap-3 bg-green-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-green-100 hover:bg-green-700 transition-all active:scale-95">
          <Plus size={20} /> <span>Nouveau Client</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white text-gray-400 text-[10px] uppercase tracking-[0.2em] font-black border-b border-gray-50">
              <th className="px-8 py-5">Entité / Client</th>
              <th className="px-8 py-5">Communication</th>
              <th className="px-8 py-5">Localisation</th>
              <th className="px-8 py-5 text-right">Gestion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-green-50/30 transition-colors group">
                <td className="px-8 py-6">
                   <div className="font-black text-gray-900 group-hover:text-green-700 transition-colors">{c.name}</div>
                   <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1">CODE: {c.id.substr(0,8)}</div>
                </td>
                <td className="px-8 py-6">
                   <div className="text-sm font-bold text-gray-700">{c.email}</div>
                   <div className="text-xs font-bold text-gray-400 mt-0.5">{c.phone}</div>
                </td>
                <td className="px-8 py-6 text-xs font-bold text-gray-500 max-w-xs truncate">{c.address}</td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setEditingClient(c); setIsModalOpen(true); }} className="p-3 bg-white border border-gray-100 text-green-600 hover:bg-green-600 hover:text-white rounded-xl shadow-sm transition-all" title="Modifier"><Edit3 size={16} /></button>
                    <button onClick={() => onDelete(c.id)} className="p-3 bg-white border border-gray-100 text-red-600 hover:bg-red-600 hover:text-white rounded-xl shadow-sm transition-all" title="Supprimer"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="px-8 py-24 text-center text-gray-400 font-bold italic text-sm bg-gray-50/10">Aucun client ne correspond à ces critères.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black mb-8 text-gray-900 tracking-tight">{editingClient ? 'Modifier Profil' : 'Enregistrer Client'}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Raison Sociale / Nom</label>
                <input name="name" defaultValue={editingClient?.name} placeholder="Pharmacie Centrale, Clinique..." required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Email</label>
                  <input name="email" type="email" defaultValue={editingClient?.email} placeholder="contact@pro.com" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Téléphone</label>
                  <input name="phone" defaultValue={editingClient?.phone} placeholder="+243..." className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1 tracking-widest">Adresse de Siège / Livraison</label>
                <textarea name="address" defaultValue={editingClient?.address} placeholder="Numéro, Avenue, Quartier, Ville..." className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 h-32 font-bold text-sm resize-none" />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => { setIsModalOpen(false); setEditingClient(null); }} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-500 hover:bg-gray-200 transition-colors">Annuler</button>
                <button type="submit" className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-black shadow-xl shadow-green-100 hover:bg-green-700 transition-all">Sauvegarder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductsView({ state, onAdd, onUpdate, onDelete }: { state: AppState, onAdd: (p: Product) => void, onUpdate: (p: Product) => void, onDelete: (id: string) => void }) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData: Product = {
      id: editingProduct?.id || Math.random().toString(36).substr(2, 4),
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      stockQty: parseInt(formData.get('stock') as string),
      minThreshold: parseInt(formData.get('min') as string),
    };
    editingProduct ? onUpdate(productData) : onAdd(productData);
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {state.products.map(p => (
          <div key={p.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group relative hover:shadow-2xl hover:-translate-y-1 transition-all">
            <div className="flex justify-between mb-4">
              <div className="px-3 py-1 bg-gray-50 rounded-lg text-[9px] font-black text-gray-400 tracking-widest uppercase">REF-{p.id.toUpperCase()}</div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 bg-white/90 backdrop-blur-md p-1.5 rounded-xl border border-gray-50 shadow-sm">
                <button onClick={() => { setEditingProduct(p); setIsModalOpen(true); }} className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors" title="Modifier"><Edit3 size={14} /></button>
                <button onClick={() => onDelete(p.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors" title="Supprimer"><Trash2 size={14} /></button>
              </div>
            </div>
            <h4 className="font-black text-lg text-gray-900 mb-2 group-hover:text-green-700 transition-colors truncate pr-10">{p.name}</h4>
            <p className="text-green-600 font-black text-3xl mb-6 tracking-tighter">{formatCurrency(p.price)}</p>
            <div className="flex justify-between items-center text-sm bg-gray-50 p-4 rounded-2xl">
              <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Disponibilité</span>
              <span className={`px-3 py-1 rounded-full font-black text-[10px] uppercase ${p.stockQty <= p.minThreshold ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                {p.stockQty} u.
              </span>
            </div>
          </div>
        ))}
        <button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }} className="border-3 border-dashed border-gray-200 rounded-[2rem] p-10 flex flex-col items-center justify-center text-gray-300 hover:border-green-400 hover:text-green-600 hover:bg-green-50/20 transition-all min-h-[220px] group">
          <div className="w-16 h-16 rounded-3xl bg-gray-50 group-hover:bg-white group-hover:shadow-lg flex items-center justify-center transition-all mb-4">
            <Plus size={32} /> 
          </div>
          <span className="font-black text-sm uppercase tracking-[0.2em]">Nouveau Produit</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black mb-8 text-gray-900 tracking-tight">{editingProduct ? 'Modifier Référence' : 'Nouveau Produit'}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-2 block tracking-widest">Désignation Commerciale</label>
                <input name="name" defaultValue={editingProduct?.name} placeholder="Ex: Panado 500mg, Boîte 10" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm shadow-sm transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-2 block tracking-widest">Prix Unitaire ($)</label>
                  <input name="price" type="number" step="0.01" defaultValue={editingProduct?.price} placeholder="0.00" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm shadow-sm transition-all" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-2 block tracking-widest">Quantité Initiale</label>
                  <input name="stock" type="number" defaultValue={editingProduct?.stockQty} placeholder="0" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm shadow-sm transition-all" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-2 block tracking-widest">Seuil de Vigilance</label>
                <input name="min" type="number" defaultValue={editingProduct?.minThreshold || 10} placeholder="Alerter à..." className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm shadow-sm transition-all" />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => { setIsModalOpen(false); setEditingProduct(null); }} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-500 hover:bg-gray-200 transition-colors">Annuler</button>
                <button type="submit" className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-black shadow-xl shadow-green-100 hover:bg-green-700 transition-all">Valider pG</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function InvoicesView({ state, onAdd, onDelete, onStatusChange }: { state: AppState, onAdd: (i: Invoice) => void, onDelete: (id: string) => void, onStatusChange: (id: string, s: InvoiceStatus) => void }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState('');
  const [selectedItems, setSelectedItems] = useState<{id: string, qty: number}[]>([]);

  const totalPrice = selectedItems.reduce((acc, curr) => {
    const p = state.products.find(prod => prod.id === curr.id);
    return acc + (p ? p.price * curr.qty : 0);
  }, 0);

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
        <div>
          <h3 className="font-black text-2xl text-gray-900 tracking-tight">Registre de Facturation</h3>
          <p className="text-sm font-bold text-gray-400 mt-1">Historique des transactions Pharmakin.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-green-700 flex items-center gap-3 shadow-xl shadow-green-100 transition-all active:scale-95">
          <Plus size={20} /> Établir Facture
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white text-gray-400 text-[10px] uppercase tracking-[0.2em] font-black border-b border-gray-50">
              <th className="px-10 py-6">ID Facture</th>
              <th className="px-10 py-6">Destinataire</th>
              <th className="px-10 py-6 text-center">Émission</th>
              <th className="px-10 py-6">Total Net</th>
              <th className="px-10 py-6 text-center">État</th>
              <th className="px-10 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {state.invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-green-50/20 transition-colors group">
                <td className="px-10 py-7 text-sm font-black text-gray-900">{inv.id}</td>
                <td className="px-10 py-7 text-sm font-bold text-gray-700">{inv.customerName}</td>
                <td className="px-10 py-7 text-xs font-bold text-gray-400 text-center">{inv.createdAt}</td>
                <td className="px-10 py-7 text-base font-black text-green-700">{formatCurrency(inv.total)}</td>
                <td className="px-10 py-7 text-center">
                  <select 
                    value={inv.status} 
                    onChange={(e) => onStatusChange(inv.id, e.target.value as InvoiceStatus)}
                    className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase outline-none transition-all cursor-pointer border-2 shadow-sm ${inv.status === InvoiceStatus.PAID ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}
                  >
                    {Object.values(InvoiceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-10 py-7 text-right">
                  <div className="flex justify-end gap-2">
                    <button className="p-3 bg-white border border-gray-100 text-gray-400 hover:text-green-600 hover:border-green-200 rounded-xl shadow-sm transition-all" title="Imprimer"><Printer size={16} /></button>
                    <button onClick={() => onDelete(inv.id)} className="p-3 bg-white border border-gray-100 text-red-400 hover:text-red-600 hover:border-red-200 rounded-xl shadow-sm transition-all" title="Supprimer"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {state.invoices.length === 0 && (
              <tr><td colSpan={6} className="px-10 py-32 text-center text-gray-300 font-bold italic text-sm">Aucune activité enregistrée.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-12 shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in duration-200">
            <h3 className="text-3xl font-black mb-10 text-green-700 flex items-center gap-4">
              <FileText size={32} />
              Nouvelle Facture pG
            </h3>
            <div className="space-y-8 overflow-y-auto pr-4 custom-scrollbar">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-3 block ml-1 tracking-[0.2em]">Sélection Client</label>
                <select className="w-full px-6 py-5 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm cursor-pointer shadow-sm transition-all" onChange={(e) => setSelectedClient(e.target.value)} value={selectedClient}>
                  <option value="">-- Sélectionner dans l'annuaire --</option>
                  {state.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-4 block ml-1 tracking-[0.2em]">Articles à Facturer</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {state.products.map(p => (
                    <button 
                      key={p.id} 
                      onClick={() => setSelectedItems(prev => {
                        const existing = prev.find(item => item.id === p.id);
                        if (existing) return prev.map(item => item.id === p.id ? { ...item, qty: item.qty + 1 } : item);
                        return [...prev, { id: p.id, qty: 1 }];
                      })} 
                      className="text-left p-5 rounded-2xl bg-gray-50 hover:bg-green-50 transition-all border border-gray-100 hover:border-green-200 group shadow-sm active:scale-95"
                    >
                      <p className="text-xs font-black truncate group-hover:text-green-700 transition-colors">{p.name}</p>
                      <p className="text-[11px] text-green-600 font-black mt-1 uppercase">{formatCurrency(p.price)}</p>
                    </button>
                  ))}
                </div>
              </div>

              {selectedItems.length > 0 && (
                <div className="border-t border-gray-100 pt-10 animate-in fade-in slide-in-from-top-4 duration-500">
                  <h4 className="text-sm font-black mb-6 text-gray-800 uppercase tracking-widest">Récapitulatif de Vente</h4>
                  <div className="space-y-3 mb-8">
                    {selectedItems.map(item => {
                      const p = state.products.find(prod => prod.id === item.id);
                      return (
                        <div key={item.id} className="flex justify-between items-center bg-gray-50 p-5 rounded-2xl group shadow-sm">
                          <span className="flex-1 font-bold text-gray-700">{p?.name}</span>
                          <div className="flex items-center gap-6">
                             <div className="flex items-center gap-3 bg-white px-3 py-2 rounded-xl border border-gray-100 shadow-sm">
                               <button onClick={() => setSelectedItems(prev => prev.map(i => i.id === item.id ? { ...i, qty: Math.max(0, i.qty - 1) } : i).filter(i => i.qty > 0))} className="text-gray-400 hover:text-red-500 font-bold px-1">-</button>
                               <span className="w-8 text-center text-sm font-black">{item.qty}</span>
                               <button onClick={() => setSelectedItems(prev => prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i))} className="text-gray-400 hover:text-green-500 font-bold px-1">+</button>
                             </div>
                             <span className="font-black text-gray-900 min-w-[100px] text-right text-base">{formatCurrency((p?.price || 0) * item.qty)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="p-8 bg-green-600 rounded-[2rem] font-black text-white flex justify-between items-center shadow-2xl shadow-green-100 translate-y-2">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Montant Total Net</span>
                      <span className="text-xl tracking-tight mt-1 uppercase">Total Facturé</span>
                    </div>
                    <span className="text-5xl tracking-tighter">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-6 pt-12 mt-auto">
              <button onClick={() => { setShowModal(false); setSelectedItems([]); setSelectedClient(''); }} className="flex-1 py-5 bg-gray-100 rounded-2xl font-black text-gray-500 hover:bg-gray-200 transition-colors">Annuler</button>
              <button disabled={!selectedClient || selectedItems.length === 0} onClick={() => {
                const client = state.customers.find(c => c.id === selectedClient);
                onAdd({
                  id: `INV-${Math.floor(1000 + Math.random() * 8999)}`,
                  customerId: selectedClient,
                  customerName: client?.name || '?',
                  total: totalPrice,
                  status: InvoiceStatus.UNPAID,
                  dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
                  createdAt: new Date().toISOString().split('T')[0],
                  items: selectedItems.map(i => {
                    const p = state.products.find(prod => prod.id === i.id)!;
                    return { productId: p.id, name: p.name, qty: i.qty, unitPrice: p.price };
                  })
                });
                setShowModal(false);
                setSelectedItems([]);
                setSelectedClient('');
              }} className="flex-1 py-5 bg-green-600 text-white rounded-2xl font-black shadow-2xl shadow-green-100 disabled:opacity-50 transition-all hover:bg-green-700 active:scale-95">ÉDITER LE DOCUMENT</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsView({ state, onAdd }: { state: AppState, onAdd: (p: Payment) => void }) {
  const [showModal, setShowModal] = useState(false);
  const unpaidInvoices = state.invoices.filter(i => i.status !== InvoiceStatus.PAID);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const invoiceId = formData.get('invoiceId') as string;
    const invoice = state.invoices.find(i => i.id === invoiceId);
    if (invoice) {
      onAdd({
        id: Math.random().toString(36).substr(2, 9),
        invoiceId,
        amount: invoice.total,
        method: formData.get('method') as any,
        date: new Date().toISOString().split('T')[0],
      });
      setShowModal(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
          <div>
            <h3 className="font-black text-2xl text-gray-900 tracking-tight">Flux Financiers</h3>
            <p className="text-sm font-bold text-gray-400 mt-1">Encaissements et trésorerie Pharmakin.</p>
          </div>
          <button onClick={() => setShowModal(true)} className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-xl shadow-green-100 transition-all hover:bg-green-700 active:scale-95">
            <Plus size={20} /> Nouveau Paiement
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white text-gray-400 text-[10px] uppercase tracking-[0.2em] font-black border-b border-gray-50">
                <th className="px-10 py-6">Date Transaction</th>
                <th className="px-10 py-6 text-center">Réf. Document</th>
                <th className="px-10 py-6">Encaissement Net</th>
                <th className="px-10 py-6">Canal Bancaire</th>
                <th className="px-10 py-6 text-right">Preuve pG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {state.payments.map(p => (
                <tr key={p.id} className="hover:bg-green-50/20 transition-colors">
                  <td className="px-10 py-7 text-sm font-bold text-gray-500">{p.date}</td>
                  <td className="px-10 py-7 text-sm font-black text-gray-900 text-center">{p.invoiceId}</td>
                  <td className="px-10 py-7 text-lg font-black text-green-700">{formatCurrency(p.amount)}</td>
                  <td className="px-10 py-7">
                    <span className="text-[10px] font-black px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 uppercase border border-blue-100">
                      {p.method}
                    </span>
                  </td>
                  <td className="px-10 py-7 text-[10px] font-black text-gray-300 text-right uppercase tracking-tighter">TX-{p.id.substr(0, 10)}</td>
                </tr>
              ))}
              {state.payments.length === 0 && (
                <tr><td colSpan={5} className="px-10 py-32 text-center text-gray-300 font-bold italic text-sm">Zéro mouvement financier constaté.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] p-12 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black mb-8 text-green-700 flex items-center gap-4">
              <CreditCard size={28} />
              Encaisser un Règlement
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-3 block tracking-widest">Sélectionner la Facture Due</label>
                <select name="invoiceId" required className="w-full px-6 py-5 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm cursor-pointer shadow-sm transition-all">
                  <option value="">-- Factures en attente --</option>
                  {unpaidInvoices.map(i => <option key={i.id} value={i.id}>{i.id} - {i.customerName} ({formatCurrency(i.total)})</option>)}
                </select>
                {unpaidInvoices.length === 0 && <p className="text-[10px] text-red-500 mt-3 font-black uppercase tracking-widest">Aucune créance en cours.</p>}
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1 mb-3 block tracking-widest">Mode de versement</label>
                <select name="method" required className="w-full px-6 py-5 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 font-bold text-sm cursor-pointer shadow-sm transition-all">
                  <option value="CASH">Espèces (Comptoir)</option>
                  <option value="VIREMENT">Virement SWIFT / SEPA</option>
                  <option value="AUTRE">Autres Canaux</option>
                </select>
              </div>
              <div className="flex gap-4 pt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-gray-100 rounded-2xl font-black text-gray-500 hover:bg-gray-200 transition-colors">Annuler</button>
                <button type="submit" disabled={unpaidInvoices.length === 0} className="flex-1 py-5 bg-green-600 text-white rounded-2xl font-black shadow-2xl shadow-green-100 hover:bg-green-700 transition-all disabled:opacity-50 active:scale-95">CONFIRMER L'ENCAISSEMENT</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
