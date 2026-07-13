import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ClipboardList, 
  Users, 
  Settings as SettingsIcon, 
  Search, 
  Bell, 
  Plus, 
  Edit3, 
  Trash2, 
  TrendingUp, 
  Download, 
  Check, 
  Truck, 
  CheckCircle, 
  RefreshCw,
  X,
  AlertCircle
} from 'lucide-react';
import { Product, Order } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
  onUpdateOrderStatus: (orderId: string, newStatus: 'Yetkazilgan' | "Yo'lda" | 'Qabul qilindi' | 'Kutilmoqda' | 'Rad etilgan') => void;
  accounts: { name: string; phone: string; role: 'admin' | 'customer'; email?: string; isSuperAdmin?: boolean }[];
  currentUser: any;
  onAddAdminAccount: (name: string, phone: string, pass: string) => { success: boolean; message: string };
  onPrintReceipt: (order: Order) => void;
  notifications: { id: string; title: string; message: string; time: string; orderId: string; read: boolean }[];
  onClearNotification: (id: string) => void;
}

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'settings';

export default function AdminPanel({
  products,
  orders,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  accounts,
  currentUser,
  onAddAdminAccount,
  onPrintReceipt,
  notifications,
  onClearNotification
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [productSearch, setProductSearch] = useState('');
  
  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', phone: '', password: '' });
  const [adminError, setAdminError] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Add Form state
  const [addForm, setAddForm] = useState({
    name: '',
    category: 'Un mahsulotlari',
    price: 15000,
    stock: 50,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAFTqS2gl8NkjwTvS60EAmUgv0Dg1yPG8FlAEH4KaoWF23dkRC9fZAqaNAXORrNGoQ27hq0Jh5Eo7AL_dZwblj_hCJPM9kfm9SoM1wnFR2y8QuphBBVAcGpaEX_UpgvP_sUp2NJcmh_OIRS2EI0SVScd7kA6eBdQuPYwnGC6Ymcaaymb6HbGJSnRP5yRhVvpX7Ea5fh4udgYEZxoJruF5MP1miy_GC83BPDhuvb0mPiyWJ51nBmXFCePA'
  });

  // Edit Form state
  const [editForm, setEditForm] = useState<Product | null>(null);

  // Report download states
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Calculate statistics dynamically
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const todayOrdersCount = orders.length;
    const outOfStockCount = products.filter(p => p.stock === 0).length;

    return {
      totalProducts: products.length,
      todayOrdersCount,
      totalRevenue,
      outOfStockCount
    };
  }, [products, orders]);

  // Filtered products list for table
  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [products, productSearch]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.price) return;

    const newProduct: Product = {
      id: Math.floor(1000 + Math.random() * 9000),
      name: addForm.name,
      category: addForm.category,
      price: Number(addForm.price),
      stock: Number(addForm.stock),
      status: Number(addForm.stock) > 0 ? 'Mavjud' : 'Tugagan',
      image: addForm.image || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop'
    };

    onAddProduct(newProduct);
    setIsAddOpen(false);
    setAddForm({
      name: '',
      category: 'Un mahsulotlari',
      price: 15000,
      stock: 50,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAFTqS2gl8NkjwTvS60EAmUgv0Dg1yPG8FlAEH4KaoWF23dkRC9fZAqaNAXORrNGoQ27hq0Jh5Eo7AL_dZwblj_hCJPM9kfm9SoM1wnFR2y8QuphBBVAcGpaEX_UpgvP_sUp2NJcmh_OIRS2EI0SVScd7kA6eBdQuPYwnGC6Ymcaaymb6HbGJSnRP5yRhVvpX7Ea5fh4udgYEZxoJruF5MP1miy_GC83BPDhuvb0mPiyWJ51nBmXFCePA'
    });
  };

  const handleEditClick = (product: Product) => {
    setEditForm({ ...product });
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm) return;

    const updated: Product = {
      ...editForm,
      price: Number(editForm.price),
      stock: Number(editForm.stock),
      status: Number(editForm.stock) > 0 ? 'Mavjud' : 'Tugagan'
    };

    onUpdateProduct(updated);
    setIsEditOpen(false);
    setEditForm(null);
  };

  const handleDownloadReport = () => {
    setDownloadingReport(true);
    setTimeout(() => {
      setDownloadingReport(false);
      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
      }, 3000);
    }, 2000);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-brand-cream-dark/30">
      
      {/* Sidebar navigation */}
      <aside className="w-full lg:w-64 bg-brand-primary text-white shrink-0 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          {/* Brand header */}
          <div className="flex items-center gap-3 pb-6 border-b border-white/10">
            <div className="w-10 h-10 rounded-full bg-brand-secondary flex items-center justify-center font-serif text-lg font-bold text-white">
              SB
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold tracking-tight">Sherqul Bobo</h2>
              <span className="text-[10px] text-brand-border uppercase tracking-widest font-sans font-bold">Admin Panel</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {[
              { id: 'dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
              { id: 'products', label: 'Mahsulotlar', icon: ShoppingBag },
              { id: 'orders', label: 'Buyurtmalar', icon: ClipboardList },
              { id: 'customers', label: 'Mijozlar', icon: Users },
              { id: 'settings', label: 'Sozlamalar', icon: SettingsIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`btn-admin-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm font-sans font-semibold transition-colors cursor-pointer ${
                    isActive 
                      ? "bg-brand-secondary text-white" 
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-6 border-t border-white/10 text-xs text-white/50 font-sans">
          Boshqaruv Tizimi v2.4.0
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-10 space-y-8">
        
        {/* Topbar */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-md border border-brand-border/40 shadow-xs">
          <div>
            <h1 className="font-serif text-2xl text-brand-primary font-bold">
              {activeTab === 'dashboard' && "Boshqaruv Paneli"}
              {activeTab === 'products' && "Mahsulotlar Boshqaruvi"}
              {activeTab === 'orders' && "Buyurtmalar Jurnali"}
              {activeTab === 'customers' && "Xaridorlar Ro'yxati"}
              {activeTab === 'settings' && "Tizim Sozlamalari"}
            </h1>
            <p className="font-sans text-xs text-brand-taupe">
              Tizimdagi barcha faoliyatni real vaqt rejimida boshqarish.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Notification alert */}
            <button 
              onClick={() => setActiveTab('dashboard')}
              className="p-2 border border-brand-border rounded-full hover:bg-brand-cream transition-colors relative cursor-pointer" 
              title="Bildirishnomalar"
            >
              <Bell className="w-4 h-4 text-brand-primary" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-secondary rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
                  {notifications.length}
                </span>
              )}
            </button>
            
            {/* Admin profile */}
            <div className="flex items-center gap-3 border-l border-brand-border pl-4">
              <div className="w-9 h-9 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-white font-serif uppercase">
                {currentUser?.name ? currentUser.name[0] : 'A'}
              </div>
              <div>
                <h4 className="font-sans text-xs font-bold text-brand-primary">{currentUser?.name || "Administrator"}</h4>
                <p className="text-[10px] text-brand-taupe uppercase tracking-wider">
                  {currentUser?.isSuperAdmin ? "Super Admin" : "Tizim Admini"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white border border-brand-border/40 rounded-md shadow-xs hover:border-brand-secondary/20 transition-all">
            <p className="font-sans text-[10px] uppercase tracking-wider text-brand-taupe font-bold mb-1">Jami Mahsulotlar</p>
            <h3 className="font-serif text-2xl text-brand-primary font-bold">{stats.totalProducts} ta</h3>
            <span className="text-[10px] text-brand-green font-sans font-bold flex items-center gap-0.5 mt-2">
              <TrendingUp className="w-3 h-3" /> +12 ta yangi
            </span>
          </div>

          <div className="p-6 bg-white border border-brand-border/40 rounded-md shadow-xs hover:border-brand-secondary/20 transition-all">
            <p className="font-sans text-[10px] uppercase tracking-wider text-brand-taupe font-bold mb-1">Bugungi buyurtmalar</p>
            <h3 className="font-serif text-2xl text-brand-primary font-bold">{stats.todayOrdersCount} ta</h3>
            <span className="text-[10px] text-brand-secondary font-sans font-bold flex items-center gap-0.5 mt-2">
              Faol aloqada
            </span>
          </div>

          <div className="p-6 bg-white border border-brand-border/40 rounded-md shadow-xs hover:border-brand-secondary/20 transition-all">
            <p className="font-sans text-[10px] uppercase tracking-wider text-brand-taupe font-bold mb-1">Umumiy tushum</p>
            <h3 className="font-serif text-2xl text-brand-primary font-bold">{stats.totalRevenue.toLocaleString('uz-UZ')} UZS</h3>
            <span className="text-[10px] text-brand-green font-sans font-bold flex items-center gap-0.5 mt-2">
              <TrendingUp className="w-3 h-3" /> +15% o'sish
            </span>
          </div>

          <div className="p-6 bg-brand-primary text-white border border-brand-primary rounded-md shadow-xs relative overflow-hidden group">
            <p className="font-sans text-[10px] uppercase tracking-wider text-white/70 font-bold mb-1">Tugagan mahsulotlar</p>
            <h3 className="font-serif text-2xl text-white font-bold">{stats.outOfStockCount} xil</h3>
            <span className="text-[10px] text-brand-border font-sans font-bold flex items-center gap-1 mt-2">
              <AlertCircle className="w-3 h-3 text-brand-secondary" /> Tezroq qo'shing
            </span>
          </div>
        </section>

        {/* Dynamic Tab Views */}
        <AnimatePresence mode="wait">
          {activeTab === 'products' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 border-b border-brand-border pb-6">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-taupe w-4 h-4" />
                  <input 
                    type="text"
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-brand-border rounded text-sm focus:outline-brand-secondary"
                    placeholder="Mahsulotlarni qidirish..."
                  />
                </div>
                <button 
                  id="btn-admin-add-product"
                  onClick={() => setIsAddOpen(true)}
                  className="bg-brand-secondary hover:bg-brand-primary text-white px-5 py-2.5 rounded font-sans text-xs uppercase tracking-widest font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Yangi Mahsulot Qo'shish
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-white border border-brand-border rounded-md overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-brand-cream-dark/30 border-b border-brand-border">
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Rasm</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Nomi</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Bo'lim</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Narxi</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Qoldiq</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Holat</th>
                        <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold text-right">Amal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/40">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-brand-cream/10 transition-colors">
                          <td className="p-4">
                            <img 
                              src={p.image} 
                              alt={p.name}
                              className="w-12 h-12 object-cover rounded border border-brand-border/30"
                              referrerPolicy="no-referrer"
                            />
                          </td>
                          <td className="p-4 font-sans font-bold text-brand-primary">{p.name}</td>
                          <td className="p-4 text-xs font-semibold text-brand-taupe">{p.category}</td>
                          <td className="p-4 font-sans text-brand-primary font-semibold">
                            {p.price.toLocaleString('uz-UZ')} UZS
                          </td>
                          <td className="p-4 font-sans">{p.stock} ta</td>
                          <td className="p-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                              p.stock > 0 
                                ? "bg-brand-green/10 text-brand-green" 
                                : "bg-red-100 text-red-800"
                            }`}>
                              {p.stock > 0 ? 'Mavjud' : 'Tugagan'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                id={`btn-edit-prod-${p.id}`}
                                onClick={() => handleEditClick(p)}
                                className="p-2 text-brand-secondary hover:bg-brand-cream rounded transition-colors cursor-pointer"
                                title="Tahrirlash"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                id={`btn-delete-prod-${p.id}`}
                                onClick={() => onDeleteProduct(p.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="O'chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Left Column: Recent Orders Management */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-brand-border rounded-md shadow-xs p-6">
                  <h3 className="font-serif text-lg text-brand-primary font-bold mb-4">Mijozlardan oxirgi buyurtmalar</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-brand-cream-dark/30 border-b border-brand-border">
                          <th className="p-3 font-sans uppercase tracking-wider text-brand-primary font-bold">Kodi</th>
                          <th className="p-3 font-sans uppercase tracking-wider text-brand-primary font-bold">Mijoz</th>
                          <th className="p-3 font-sans uppercase tracking-wider text-brand-primary font-bold">Qiymati</th>
                          <th className="p-3 font-sans uppercase tracking-wider text-brand-primary font-bold">Holat</th>
                          <th className="p-3 font-sans uppercase tracking-wider text-brand-primary font-bold text-right">Amal (Chek & Holat)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border/40">
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-brand-taupe font-sans text-sm">
                              Hozircha buyurtmalar mavjud emas.
                            </td>
                          </tr>
                        ) : (
                          orders.map((o) => (
                            <tr key={o.id} className="hover:bg-brand-cream/10 transition-colors">
                              <td className="p-3 font-sans font-bold text-brand-primary">{o.id}</td>
                              <td className="p-3 font-sans text-brand-taupe">{o.customerName}</td>
                              <td className="p-3 font-sans font-semibold">{o.total.toLocaleString('uz-UZ')} UZS</td>
                              <td className="p-3">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  o.status === "Yetkazilgan" 
                                    ? "bg-brand-green/10 text-brand-green" 
                                    : o.status === "Yo'lda" 
                                    ? "bg-brand-secondary/10 text-brand-secondary"
                                    : o.status === "Kutilmoqda"
                                    ? "bg-amber-100 text-amber-800 animate-pulse"
                                    : o.status === "Rad etilgan"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}>
                                  {o.status}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex justify-end gap-1.5 flex-wrap">
                                  <button
                                    onClick={() => onPrintReceipt(o)}
                                    className="px-2 py-1 text-[10px] font-sans font-bold uppercase rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                                    title="Kvitansiyani chop etish"
                                  >
                                    Chek
                                  </button>

                                  {o.status === 'Kutilmoqda' ? (
                                    <>
                                      <button 
                                        onClick={() => onUpdateOrderStatus(o.id, 'Qabul qilindi')}
                                        className="px-2 py-1 text-[10px] font-sans font-bold uppercase rounded bg-brand-green text-white hover:bg-brand-green/90 transition-colors cursor-pointer"
                                        title="Buyurtmani qabul qilish"
                                      >
                                        Qabul
                                      </button>
                                      <button 
                                        onClick={() => onUpdateOrderStatus(o.id, 'Rad etilgan')}
                                        className="px-2 py-1 text-[10px] font-sans font-bold uppercase rounded bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                                        title="Buyurtmani rad etish"
                                      >
                                        Rad etish
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button 
                                        onClick={() => onUpdateOrderStatus(o.id, 'Qabul qilindi')}
                                        className={`px-1.5 py-1 text-[10px] font-sans font-bold uppercase rounded border tracking-wider transition-colors cursor-pointer ${
                                          o.status === 'Qabul qilindi' ? 'bg-blue-100 border-blue-300 text-blue-800' : 'bg-white border-brand-border hover:bg-brand-cream-dark text-brand-taupe'
                                        }`}
                                      >
                                        Qabul
                                      </button>
                                      <button 
                                        onClick={() => onUpdateOrderStatus(o.id, 'Yo\'lda')}
                                        className={`px-1.5 py-1 text-[10px] font-sans font-bold uppercase rounded border tracking-wider transition-colors cursor-pointer ${
                                          o.status === 'Yo\'lda' ? 'bg-brand-secondary/20 border-brand-secondary/40 text-brand-secondary' : 'bg-white border-brand-border hover:bg-brand-cream-dark text-brand-taupe'
                                        }`}
                                      >
                                        Yo'lda
                                      </button>
                                      <button 
                                        onClick={() => onUpdateOrderStatus(o.id, 'Yetkazilgan')}
                                        className={`px-1.5 py-1 text-[10px] font-sans font-bold uppercase rounded border tracking-wider transition-colors cursor-pointer ${
                                          o.status === 'Yetkazilgan' ? 'bg-brand-green/20 border-brand-green/40 text-brand-green' : 'bg-white border-brand-border hover:bg-brand-cream-dark text-brand-taupe'
                                        }`}
                                      >
                                        Yetkazildi
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Financial Report Center & Live Notifications */}
              <div className="space-y-6">
                <div className="bg-white border border-brand-border rounded-md shadow-xs p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg text-brand-primary font-bold mb-2">Hisobot Markazi</h3>
                    <p className="font-sans text-xs text-brand-taupe mb-6 leading-relaxed">
                      Do'konning oylik savdo rejalari va ko'rsatkichlari grafik tahlili.
                    </p>
                    
                    <div className="py-8 flex flex-col items-center justify-center relative">
                      {/* circular representation simulation */}
                      <div className="relative w-36 h-36 rounded-full border-8 border-brand-cream-dark flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-8 border-brand-secondary border-t-transparent border-l-transparent" />
                        <div className="text-center">
                          <span className="font-serif text-3xl font-bold text-brand-primary">75%</span>
                          <p className="text-[9px] font-sans text-brand-taupe uppercase tracking-wider font-semibold">Oylik Reja</p>
                        </div>
                      </div>
                      <p className="font-sans text-xs text-brand-primary mt-6 text-center leading-relaxed">
                        Savdo hajmi o'tgan oyga nisbatan <strong className="text-brand-green">14.2% ga yuqori</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-brand-border">
                    {downloadSuccess ? (
                      <div className="bg-brand-green/10 border border-brand-green/30 text-brand-green p-3 rounded text-center text-xs font-sans font-semibold flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" /> Excel shaklidagi hisobot yuklab olindi!
                      </div>
                    ) : (
                      <button 
                        onClick={handleDownloadReport}
                        disabled={downloadingReport}
                        className="w-full bg-brand-primary text-white hover:bg-brand-secondary py-3 rounded text-xs uppercase tracking-widest font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                      >
                        {downloadingReport ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Yuklanmoqda...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4" /> Hisobotni yuklab olish
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Notifications Feed */}
                <div className="bg-white border border-brand-border rounded-md shadow-xs p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-brand-border pb-3">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-brand-secondary animate-bounce" />
                      <h3 className="font-serif text-base text-brand-primary font-bold">Faol Bildirishnomalar</h3>
                    </div>
                    {notifications.length > 0 && (
                      <span className="text-[10px] bg-brand-secondary/10 text-brand-secondary font-bold px-2 py-0.5 rounded-full">
                        {notifications.length} yangi
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-brand-taupe text-xs font-sans">
                        Yangi bildirishnomalar yo'q. Barcha buyurtmalar ko'rib chiqilgan.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="p-3 bg-brand-cream/40 border border-brand-border/40 rounded flex flex-col gap-1.5 relative group">
                          <button 
                            onClick={() => onClearNotification(notif.id)}
                            className="absolute right-2 top-2 text-gray-400 hover:text-red-600 font-bold text-sm cursor-pointer"
                            title="O'chirish"
                          >
                            &times;
                          </button>
                          <h4 className="font-sans font-bold text-xs text-brand-primary pr-4 leading-tight">{notif.title}</h4>
                          <p className="font-sans text-[11px] text-brand-taupe leading-relaxed pr-4">{notif.message}</p>
                          <span className="text-[9px] text-brand-secondary font-mono self-end">{notif.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'orders' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-brand-border rounded-md shadow-xs p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-serif text-lg text-brand-primary font-bold">Barcha Buyurtmalar Ro'yxati</h3>
                <span className="font-sans text-xs text-brand-taupe font-semibold">Jami buyurtmalar: {orders.length} ta</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-brand-cream-dark/30 border-b border-brand-border">
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Kodi</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Xaridor</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Sana</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Qiymati</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Xarid qilinganlar</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Holat</th>
                      <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border/40">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-brand-taupe font-sans text-sm">
                          Buyurtmalar topilmadi.
                        </td>
                      </tr>
                    ) : (
                      orders.map((o) => (
                        <tr key={o.id} className="hover:bg-brand-cream/10 transition-colors">
                          <td className="p-4 font-sans font-bold text-brand-primary">{o.id}</td>
                          <td className="p-4 font-sans text-brand-primary font-medium">{o.customerName}</td>
                          <td className="p-4 font-sans text-brand-taupe">{o.date}</td>
                          <td className="p-4 font-sans font-bold">{o.total.toLocaleString('uz-UZ')} UZS</td>
                          <td className="p-4">
                            <p className="font-sans text-xs text-brand-taupe line-clamp-1 max-w-[200px]">
                              {o.items?.map(i => `${i.productName} (${i.quantity} ta)`).join(', ') || "Noma'lum"}
                            </p>
                          </td>
                          <td className="p-4">
                            <select 
                              value={o.status}
                              onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as any)}
                              className="bg-brand-cream border border-brand-border text-brand-primary text-xs font-semibold rounded p-1.5 focus:outline-brand-secondary outline-none"
                            >
                              <option value="Kutilmoqda">Kutilmoqda</option>
                              <option value="Qabul qilindi">Qabul qilindi</option>
                              <option value="Yo'lda">Yo'lda</option>
                              <option value="Yetkazilgan">Yetkazilgan</option>
                              <option value="Rad etilgan">Rad etilgan</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => onPrintReceipt(o)}
                                className="bg-brand-primary hover:bg-brand-secondary text-white text-[11px] font-sans font-bold uppercase tracking-wider px-3 py-1.5 rounded transition-all cursor-pointer shadow-xs flex items-center gap-1"
                              >
                                Chop etish
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'customers' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Admins block - only visible / manageable for Super Admin */}
              <div className="bg-white border border-brand-border rounded-md shadow-xs p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
                  <div>
                    <h3 className="font-serif text-lg text-brand-primary font-bold">Tizim Administratorlari</h3>
                    <p className="font-sans text-xs text-brand-taupe">Do'konni boshqarish ruxsatiga ega xodimlar ro'yxati</p>
                  </div>
                  {currentUser?.isSuperAdmin && (
                    <button
                      onClick={() => setIsAddAdminOpen(true)}
                      className="bg-brand-secondary hover:bg-brand-primary text-white text-xs font-sans font-bold uppercase tracking-wider px-4 py-2.5 rounded transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Yangi Admin Tayinlash
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {accounts.filter(acc => acc.role === 'admin').map((acc, index) => {
                    const initials = acc.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
                    return (
                      <div key={acc.phone} className="p-4 border border-brand-border rounded flex items-center justify-between gap-4 bg-brand-cream/10">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center font-serif text-lg font-bold text-white shrink-0 shadow-sm">
                            {initials || 'A'}
                          </div>
                          <div>
                            <h4 className="font-sans text-sm font-bold text-brand-primary">{acc.name}</h4>
                            <p className="text-xs text-brand-taupe font-semibold">{acc.phone}</p>
                            <span className={`inline-block text-[9px] font-bold font-sans uppercase tracking-wider mt-1 px-2 py-0.5 rounded ${
                              acc.isSuperAdmin 
                                ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                                : 'bg-blue-100 text-blue-800 border border-blue-200'
                            }`}>
                              {acc.isSuperAdmin ? 'Super Admin' : 'Admin'}
                            </span>
                          </div>
                        </div>
                        {acc.isSuperAdmin && (
                          <span className="text-[10px] text-amber-600 font-bold font-serif uppercase bg-amber-50 px-2 py-1 rounded">Bosh Boshqaruvchi</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Customers block */}
              <div className="bg-white border border-brand-border rounded-md shadow-xs p-6 space-y-6">
                <div className="border-b border-brand-border pb-4">
                  <h3 className="font-serif text-lg text-brand-primary font-bold">Ro'yxatdan o'tgan mijozlar</h3>
                  <p className="font-sans text-xs text-brand-taupe">Telefon raqami orqali ro'yxatdan o'tgan xaridorlar jurnali</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {accounts.filter(acc => acc.role === 'customer').length === 0 ? (
                    <div className="col-span-2 text-center py-8 text-brand-taupe text-sm">
                      Hozircha ro'yxatdan o'tgan mijozlar yo'q
                    </div>
                  ) : (
                    accounts.filter(acc => acc.role === 'customer').map((acc, index) => {
                      const initials = acc.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
                      const colors = ['bg-brand-secondary', 'bg-brand-primary', 'bg-brand-green', 'bg-amber-600', 'bg-purple-600', 'bg-rose-600'];
                      const colorClass = colors[index % colors.length];
                      return (
                        <div key={acc.phone} className="p-4 border border-brand-border rounded flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full ${colorClass} flex items-center justify-center font-serif text-lg font-bold text-white shrink-0 shadow-sm`}>
                            {initials || 'M'}
                          </div>
                          <div>
                            <h4 className="font-sans text-sm font-bold text-brand-primary">{acc.name}</h4>
                            <p className="text-xs text-brand-taupe font-semibold">{acc.phone}</p>
                            {acc.email && <p className="text-[11px] text-brand-taupe">{acc.email}</p>}
                            <p className="text-[11px] text-brand-secondary font-semibold font-sans uppercase tracking-wider mt-1">
                              Doimiy Xaridor
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-brand-border rounded-md shadow-xs p-6 max-w-2xl space-y-6"
            >
              <h3 className="font-serif text-lg text-brand-primary font-bold border-b border-brand-border pb-4">Do'kon Sozlamalari</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Do'kon Nomi</label>
                  <input 
                    type="text" 
                    defaultValue="Sherqul Bobo"
                    className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Manzil tavsifi</label>
                  <input 
                    type="text" 
                    defaultValue="Koson tumani, Nartichuqur MFY, Qashqadaryo viloyati."
                    className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Telefon raqami (Sall-markaz)</label>
                  <input 
                    type="text" 
                    defaultValue="+998 91 455 43 23"
                    className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                  />
                </div>
                <div className="pt-4">
                  <button className="bg-brand-secondary text-white hover:bg-brand-primary px-6 py-2.5 rounded text-xs uppercase tracking-widest font-bold transition-all cursor-pointer">
                    Sozlamalarni saqlash
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-lg w-full rounded-md shadow-2xl overflow-hidden"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-lg font-bold">Yangi Mahsulot Qo'shish</h3>
                  <p className="text-xs text-brand-border/80">Katalogingizga yangi tovar qo'shing</p>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-white/80 hover:text-white text-2xl font-sans">
                  &times;
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Mahsulot nomi</label>
                    <input 
                      type="text" 
                      required
                      value={addForm.name}
                      onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                      placeholder="E.g., Bug'doy Uni"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Bo'lim</label>
                    <select 
                      value={addForm.category}
                      onChange={e => setAddForm({ ...addForm, category: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary outline-none"
                    >
                      <option value="Un mahsulotlari">Un mahsulotlari</option>
                      <option value="Go'sht mahsulotlari">Go'sht mahsulotlari</option>
                      <option value="Ichimliklar">Ichimliklar</option>
                      <option value="Sut mahsulotlari">Sut mahsulotlari</option>
                      <option value="Yog'lar">Yog'lar</option>
                      <option value="Shirinliklar">Shirinliklar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Narxi (UZS)</label>
                    <input 
                      type="number" 
                      required
                      value={addForm.price}
                      onChange={e => setAddForm({ ...addForm, price: Number(e.target.value) })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Miqdori (Qoldiq)</label>
                    <input 
                      type="number" 
                      required
                      value={addForm.stock}
                      onChange={e => setAddForm({ ...addForm, stock: Number(e.target.value) })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Rasm URL manzili</label>
                    <input 
                      type="text" 
                      value={addForm.image}
                      onChange={e => setAddForm({ ...addForm, image: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setIsAddOpen(false)}
                    className="border border-brand-border px-4 py-2 rounded text-xs uppercase tracking-widest font-bold text-brand-primary"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    type="submit"
                    className="bg-brand-secondary hover:bg-brand-primary text-white px-6 py-2.5 rounded text-xs uppercase tracking-widest font-bold"
                  >
                    Qo'shish
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Product Modal */}
      <AnimatePresence>
        {isEditOpen && editForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-lg w-full rounded-md shadow-2xl overflow-hidden"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-lg font-bold">Mahsulotni tahrirlash</h3>
                  <p className="text-xs text-brand-border/80">O'zgarishlarni kiriting</p>
                </div>
                <button onClick={() => { setIsEditOpen(false); setEditForm(null); }} className="text-white/80 hover:text-white text-2xl font-sans">
                  &times;
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Mahsulot nomi</label>
                    <input 
                      type="text" 
                      required
                      value={editForm.name}
                      onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Bo'lim</label>
                    <select 
                      value={editForm.category}
                      onChange={e => setEditForm({ ...editForm, category: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary outline-none"
                    >
                      <option value="Un mahsulotlari">Un mahsulotlari</option>
                      <option value="Go'sht mahsulotlari">Go'sht mahsulotlari</option>
                      <option value="Ichimliklar">Ichimliklar</option>
                      <option value="Sut mahsulotlari">Sut mahsulotlari</option>
                      <option value="Yog'lar">Yog'lar</option>
                      <option value="Shirinliklar">Shirinliklar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Narxi (UZS)</label>
                    <input 
                      type="number" 
                      required
                      value={editForm.price}
                      onChange={e => setEditForm({ ...editForm, price: Number(e.target.value) })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Miqdori (Qoldiq)</label>
                    <input 
                      type="number" 
                      required
                      value={editForm.stock}
                      onChange={e => setEditForm({ ...editForm, stock: Number(e.target.value) })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Rasm URL manzili</label>
                    <input 
                      type="text" 
                      value={editForm.image}
                      onChange={e => setEditForm({ ...editForm, image: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => { setIsEditOpen(false); setEditForm(null); }}
                    className="border border-brand-border px-4 py-2 rounded text-xs uppercase tracking-widest font-bold text-brand-primary"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    type="submit"
                    className="bg-brand-secondary hover:bg-brand-primary text-white px-6 py-2.5 rounded text-xs uppercase tracking-widest font-bold"
                  >
                    O'zgarishlarni saqlash
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Admin Account Modal (Super Admin only) */}
      <AnimatePresence>
        {isAddAdminOpen && currentUser?.isSuperAdmin && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-md w-full rounded-md shadow-2xl overflow-hidden"
            >
              <div className="bg-brand-secondary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-lg font-bold">Yangi Admin Tayinlash</h3>
                  <p className="text-xs text-brand-border/80">Tizimga yangi administrator qo'shish</p>
                </div>
                <button onClick={() => { setIsAddAdminOpen(false); setAdminError(''); setAdminSuccess(''); }} className="text-white/80 hover:text-white text-2xl font-sans">
                  &times;
                </button>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  setAdminError('');
                  setAdminSuccess('');
                  if (!adminForm.name || !adminForm.phone || !adminForm.password) {
                    setAdminError("Iltimos barcha maydonlarni to'ldiring.");
                    return;
                  }
                  // Clean phone number format slightly if needed, but pass as is
                  const phoneReg = adminForm.phone.trim();
                  if (!phoneReg.startsWith('+998') || phoneReg.length < 12) {
                    setAdminError("Telefon raqami noto'g'ri formatda. Namuna: +998914554323");
                    return;
                  }
                  const res = onAddAdminAccount(adminForm.name.trim(), phoneReg, adminForm.password);
                  if (res.success) {
                    setAdminSuccess(res.message);
                    setAdminForm({ name: '', phone: '', password: '' });
                    setTimeout(() => {
                      setIsAddAdminOpen(false);
                      setAdminSuccess('');
                    }, 1800);
                  } else {
                    setAdminError(res.message);
                  }
                }} 
                className="p-6 space-y-4"
              >
                {adminError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-xs font-sans flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {adminError}
                  </div>
                )}
                {adminSuccess && (
                  <div className="bg-brand-green/10 border border-brand-green/30 text-brand-green p-3 rounded text-xs font-sans flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 shrink-0" /> {adminSuccess}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Xodim ismi (F.I.SH)</label>
                    <input 
                      type="text" 
                      required
                      value={adminForm.name}
                      onChange={e => setAdminForm({ ...adminForm, name: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                      placeholder="Masalan: Jamshid Karimov"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Telefon raqami (Login)</label>
                    <input 
                      type="text" 
                      required
                      value={adminForm.phone}
                      onChange={e => setAdminForm({ ...adminForm, phone: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                      placeholder="Masalan: +998901234567"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Parol</label>
                    <input 
                      type="password" 
                      required
                      value={adminForm.password}
                      onChange={e => setAdminForm({ ...adminForm, password: e.target.value })}
                      className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                      placeholder="Parolni kiriting"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => { setIsAddAdminOpen(false); setAdminError(''); setAdminSuccess(''); }}
                    className="border border-brand-border px-4 py-2 rounded text-xs uppercase tracking-widest font-bold text-brand-primary"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    type="submit"
                    className="bg-brand-secondary hover:bg-brand-primary text-white px-6 py-2.5 rounded text-xs uppercase tracking-widest font-bold"
                  >
                    Saqlash
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
