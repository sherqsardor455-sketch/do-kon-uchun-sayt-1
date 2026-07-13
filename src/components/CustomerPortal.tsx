import React, { useState, useMemo } from 'react';
import { 
  ShoppingBag, 
  CreditCard, 
  Heart, 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  MapPin, 
  Phone, 
  Calendar,
  X,
  Clock,
  Sparkles,
  ArrowRight,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { Product, Order, CustomerProfile, SMSMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerPortalProps {
  products: Product[];
  orders: Order[];
  customerProfile: CustomerProfile;
  cart: { product: Product; quantity: number }[];
  onSetCart: (cart: { product: Product; quantity: number }[]) => void;
  onPlaceOrder: (order: Order) => void;
  onUpdateProductStock: (id: number, newStock: number) => void;
  selectedCategoryFilter?: string;
  onPrintReceipt: (order: Order) => void;
  smsHistory?: SMSMessage[];
}

export default function CustomerPortal({
  products,
  orders,
  customerProfile,
  cart,
  onSetCart,
  onPlaceOrder,
  onUpdateProductStock,
  selectedCategoryFilter = "",
  onPrintReceipt,
  smsHistory = []
}: CustomerPortalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(selectedCategoryFilter);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'success'>('cart');
  const [shippingInfo, setShippingInfo] = useState({
    address: customerProfile.phone.includes("Koson") ? customerProfile.phone : "Koson tumani, Nartichuqur MFY",
    phone: customerProfile.phone
  });
  const [successOrderId, setSuccessOrderId] = useState('');
  const [smsFilter, setSmsFilter] = useState<string>('all');

  // Filter SMS messages for this customer
  const userSMSList = useMemo(() => {
    const list = smsHistory.filter(sms => 
      sms.customerName === customerProfile.name || 
      sms.phone === customerProfile.phone ||
      (customerProfile.phone && sms.phone.replace(/[\s\+]/g, '') === customerProfile.phone.replace(/[\s\+]/g, ''))
    );
    if (smsFilter === 'all') return list;
    return list.filter(sms => sms.status === smsFilter);
  }, [smsHistory, customerProfile, smsFilter]);

  // Categories list for tabs
  const categoriesList = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.category)));
    return ["Barchasi", ...list];
  }, [products]);

  // Filter products based on search & category
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            p.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "Barchasi" || categoryFilter === "" || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, categoryFilter]);

  // Compute stats based on orders for this user (Azamat Sherqulov)
  const stats = useMemo(() => {
    const userOrders = orders.filter(o => o.customerName === customerProfile.name);
    const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = userOrders.length;

    // Simple calculation for favorite (the one ordered most)
    const productCounts: { [key: string]: number } = {};
    userOrders.forEach(o => {
      if (o.items) {
        o.items.forEach(item => {
          productCounts[item.productName] = (productCounts[item.productName] || 0) + item.quantity;
        });
      }
    });
    let favoriteProduct = "Yo'q";
    let maxCount = 0;
    Object.entries(productCounts).forEach(([name, count]) => {
      if (count > maxCount) {
        maxCount = count;
        favoriteProduct = name;
      }
    });

    return {
      totalSpent,
      orderCount,
      favoriteProduct
    };
  }, [orders, customerProfile.name]);

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) return; // cannot add more than stock
      onSetCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      onSetCart([...cart, { product, quantity: 1 }]);
    }
  };

  const handleQuantityChange = (productId: number, delta: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;
    
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      onSetCart(cart.filter(i => i.product.id !== productId));
    } else {
      // Check stock
      const prod = products.find(p => p.id === productId);
      if (prod && newQty > prod.stock) return; // exceeds stock
      onSetCart(cart.map(i => 
        i.product.id === productId 
          ? { ...i, quantity: newQty } 
          : i
      ));
    }
  };

  const handleRemoveFromCart = (productId: number) => {
    onSetCart(cart.filter(i => i.product.id !== productId));
  };

  const totalCartCost = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  const handleCheckout = () => {
    setCheckoutStep('shipping');
  };

  const handlePlaceOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const newId = `#SB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: newId,
      customerName: customerProfile.name,
      date: "Bugun",
      status: "Qabul qilindi",
      total: totalCartCost,
      items: cart.map(item => ({
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      }))
    };

    // Deduct stock
    cart.forEach(item => {
      const remainingStock = Math.max(0, item.product.stock - item.quantity);
      onUpdateProductStock(item.product.id, remainingStock);
    });

    onPlaceOrder(newOrder);
    setSuccessOrderId(newId);
    setCheckoutStep('success');
    onSetCart([]); // clear cart
  };

  const closeCartModal = () => {
    setIsCartOpen(false);
    setCheckoutStep('cart');
  };

  return (
    <div className="relative min-h-screen pb-16">
      {/* Top Banner section */}
      <section className="mb-12 bg-white p-8 rounded-md border border-brand-border/40">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <span className="font-sans text-xs text-brand-secondary font-bold uppercase tracking-wider mb-2 block">
              Mijoz Shaxsiy Kabineti
            </span>
            <h1 className="font-serif text-3xl md:text-4xl text-brand-primary mb-2 font-bold">Xush kelibsiz!</h1>
            <p className="font-sans text-sm text-brand-taupe max-w-2xl leading-relaxed">
              Sizning shaxsiy profilingiz va buyurtmalar tarixi. Biz bilan sara va tabiiy mahsulotlardan hamisha bahramand bo'ling.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button 
              id="btn-customer-cart-open"
              onClick={() => setIsCartOpen(true)}
              className="bg-brand-primary text-white hover:bg-brand-secondary px-6 py-3 rounded font-sans text-xs uppercase tracking-widest transition-colors flex items-center gap-2 cursor-pointer shadow-sm relative"
            >
              <ShoppingCart className="w-4 h-4" /> Savatni ko'rish
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-secondary text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bento Grid Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          <div className="p-6 bg-brand-cream-dark/40 border border-brand-border/50 rounded-md flex flex-col justify-between h-40 hover:border-brand-secondary/30 transition-all">
            <ShoppingBag className="text-brand-secondary w-8 h-8" />
            <div>
              <p className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-semibold mb-1">Umumiy xarajat</p>
              <p className="font-serif text-2xl text-brand-primary font-bold">
                {stats.totalSpent.toLocaleString('uz-UZ')} UZS
              </p>
            </div>
          </div>

          <div className="p-6 bg-white border border-brand-border/50 rounded-md flex flex-col justify-between h-40 hover:border-brand-secondary/30 transition-all">
            <CreditCard className="text-brand-secondary w-8 h-8" />
            <div>
              <p className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-semibold mb-1">Buyurtmalar soni</p>
              <p className="font-serif text-2xl text-brand-primary font-bold">
                {stats.orderCount} ta
              </p>
            </div>
          </div>

          <div className="p-6 bg-brand-primary text-white border border-brand-primary/20 rounded-md flex flex-col justify-between h-40 relative overflow-hidden group">
            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Heart className="w-32 h-32 text-white fill-white" />
            </div>
            <Heart className="text-brand-secondary w-8 h-8 fill-brand-secondary" />
            <div>
              <p className="font-sans text-xs text-white/70 uppercase tracking-wider font-semibold mb-1">Sevimli mahsulot</p>
              <p className="font-serif text-2xl text-white font-bold">
                {stats.favoriteProduct}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shopping Catalog Section */}
      <section className="mb-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 border-b border-brand-border pb-6">
          <div>
            <h2 className="font-serif text-2xl text-brand-primary font-bold mb-1">Yangi mahsulotlar xarid qiling</h2>
            <p className="font-sans text-sm text-brand-taupe">Do'kondagi barcha mavjud tovarlar ro'yxati</p>
          </div>
          
          <div className="relative w-full md:w-96 shrink-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-taupe w-4 h-4" />
            <input 
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-brand-border rounded-full focus:ring-1 focus:ring-brand-primary focus:border-brand-primary outline-none transition-all text-sm"
              placeholder="Mahsulotlarni qidirish..."
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categoriesList.map((cat, idx) => (
            <button
              key={idx}
              id={`tab-cat-${idx}`}
              onClick={() => setCategoryFilter(cat === "Barchasi" ? "" : cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-sans font-semibold transition-all cursor-pointer ${
                (cat === "Barchasi" && categoryFilter === "") || categoryFilter === cat
                  ? "bg-brand-primary text-white shadow-sm"
                  : "bg-white border border-brand-border text-brand-primary hover:bg-brand-cream-dark"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded border border-brand-border/40">
            <p className="font-sans text-brand-taupe mb-2">Qidiruvga mos mahsulotlar topilmadi.</p>
            <button 
              onClick={() => { setSearchTerm(''); setCategoryFilter(''); }}
              className="text-brand-secondary font-semibold text-xs uppercase tracking-wider"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((p) => {
              const inCartCount = cart.find(item => item.product.id === p.id)?.quantity || 0;
              return (
                <div 
                  key={p.id}
                  id={`prod-shop-card-${p.id}`}
                  className="group border border-brand-border bg-white overflow-hidden rounded-md transition-all duration-300 hover:border-brand-primary/40 flex flex-col justify-between"
                >
                  <div className="aspect-square relative overflow-hidden bg-brand-cream-dark">
                    <img 
                      src={p.image} 
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    {p.stock <= 0 && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="bg-brand-primary text-white text-xs px-3 py-1 font-semibold uppercase tracking-wider rounded">
                          Tugagan
                        </span>
                      </div>
                    )}
                    {p.stock > 0 && p.stock <= 5 && (
                      <div className="absolute top-3 left-3 bg-brand-secondary text-white text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider rounded">
                        Kam qoldi: {p.stock} ta
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-sans text-[11px] text-brand-secondary uppercase tracking-wider mb-1 font-semibold">
                        {p.category}
                      </p>
                      <h3 className="font-serif text-lg text-brand-primary mb-3 font-semibold line-clamp-1">
                        {p.name}
                      </h3>
                    </div>
                    <div className="flex justify-between items-center mt-auto pt-2 border-t border-brand-border/20">
                      <div>
                        <p className="text-[10px] text-brand-taupe uppercase tracking-wider font-semibold">Narxi</p>
                        <span className="font-sans text-sm md:text-base font-bold text-brand-primary">
                          {p.price.toLocaleString('uz-UZ')} UZS
                        </span>
                      </div>
                      
                      <button 
                        id={`btn-add-cart-${p.id}`}
                        onClick={() => handleAddToCart(p)}
                        disabled={p.stock <= 0}
                        className={`p-2 border rounded-full transition-all flex items-center justify-center cursor-pointer relative ${
                          p.stock <= 0 
                            ? "border-brand-border text-brand-border bg-brand-cream-dark cursor-not-allowed" 
                            : "border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white"
                        }`}
                        title={p.stock <= 0 ? "Mahsulot tugagan" : "Savatga qo'shish"}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        {inCartCount > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 bg-brand-secondary text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                            {inCartCount}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Order History Section */}
      <section className="mb-12">
        <h2 className="font-serif text-2xl text-brand-primary mb-6 font-bold">Buyurtmalar Tarixi</h2>
        <div className="bg-white border border-brand-border rounded-md overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-brand-cream-dark/30 border-b border-brand-border">
                  <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Buyurtma #</th>
                  <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Sana</th>
                  <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Holat</th>
                  <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold">Jami summasi</th>
                  <th className="p-4 font-sans text-xs uppercase tracking-wider text-brand-primary font-bold text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {orders.filter(o => o.customerName === customerProfile.name).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-brand-taupe font-sans text-xs italic">
                      Sizda hozircha buyurtmalar mavjud emas.
                    </td>
                  </tr>
                ) : (
                  orders.filter(o => o.customerName === customerProfile.name).map((o) => (
                    <tr key={o.id} className="hover:bg-brand-cream/10 transition-colors">
                      <td className="p-4 font-sans font-bold text-brand-primary">{o.id}</td>
                      <td className="p-4 font-sans text-brand-taupe">{o.date}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          o.status === "Yetkazilgan" 
                            ? "bg-brand-green/10 text-brand-green" 
                            : o.status === "Yo'lda" 
                            ? "bg-brand-secondary/10 text-brand-secondary font-semibold"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4 font-sans text-brand-primary font-semibold">
                        {o.total.toLocaleString('uz-UZ')} UZS
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => setSelectedOrder(o)}
                          className="text-brand-secondary hover:text-brand-primary font-sans text-xs uppercase tracking-widest font-bold cursor-pointer"
                        >
                          Batafsil
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mening SMS xabarlarim Section */}
      <section className="mb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b border-brand-border/45 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-secondary/15 rounded-xl text-brand-secondary">
              <MessageSquare className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <h2 className="font-serif text-2xl text-brand-primary font-bold">Mening SMS xabarlarim</h2>
              <p className="font-sans text-xs text-brand-taupe">Buyurtmalaringiz holati o'zgarishi bo'yicha yuborilgan rasmiy SMS xabarlar</p>
            </div>
          </div>

          {/* Filter sub-navigation */}
          <div className="flex flex-wrap gap-1 bg-brand-cream-dark/50 p-1 rounded-lg border border-brand-border/60">
            {[
              { key: 'all', label: 'Barchasi' },
              { key: 'Kutilmoqda', label: 'Kutilmoqda' },
              { key: 'Qabul qilindi', label: 'Tasdiqlangan' },
              { key: 'Yo\'lda', label: 'Yo\'lda' },
              { key: 'Yetkazilgan', label: 'Yetkazilgan' },
              { key: 'Rad etilgan', label: 'Rad etilgan' }
            ].map(filter => (
              <button
                key={filter.key}
                onClick={() => setSmsFilter(filter.key)}
                className={`px-2.5 py-1.5 rounded text-[9px] font-sans font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  smsFilter === filter.key
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-brand-primary hover:bg-brand-cream'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* SMS list container */}
        <div className="bg-white border border-brand-border rounded-lg shadow-xs overflow-hidden p-6">
          {userSMSList.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-brand-cream-dark/40 flex items-center justify-center mx-auto text-brand-taupe">
                <Smartphone className="w-6 h-6 text-brand-secondary/65" />
              </div>
              <div>
                <p className="font-serif text-base text-brand-primary font-bold">SMS xabarlar mavjud emas</p>
                <p className="font-sans text-xs text-brand-taupe max-w-sm mx-auto mt-1">
                  Tanlangan filtrga mos keluvchi SMSlar topilmadi. Yangi buyurtma berilganda yoki uning holati o'zgartirilganda bu yerda xabarlar paydo bo'ladi.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {userSMSList.map((sms) => {
                const statusColors: Record<string, string> = {
                  'Yetkazilgan': 'bg-brand-green/10 text-brand-green border-brand-green/20',
                  'Yo\'lda': 'bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20',
                  'Qabul qilindi': 'bg-blue-500/10 text-blue-700 border-blue-500/20',
                  'Kutilmoqda': 'bg-amber-500/10 text-amber-700 border-amber-500/20',
                  'Rad etilgan': 'bg-rose-500/10 text-rose-700 border-rose-500/20'
                };

                return (
                  <div 
                    key={sms.id}
                    className="flex items-start gap-4 p-4 rounded-xl border border-brand-border/40 hover:border-brand-primary/25 transition-all hover:bg-brand-cream-dark/10"
                  >
                    {/* Circle Avatar for SMS Sender */}
                    <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center font-serif font-bold text-xs shrink-0 select-none shadow-sm">
                      SB
                    </div>
                    
                    {/* SMS Content */}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-bold text-brand-primary">Sherqul Bobo (SMS)</span>
                          <span className="text-[9px] px-1.5 py-0.5 font-mono text-brand-taupe bg-brand-cream-dark border border-brand-border/50 rounded">
                            {sms.phone}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {sms.status && (
                            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${statusColors[sms.status] || 'bg-slate-100 text-slate-800'}`}>
                              {sms.status === 'Qabul qilindi' ? 'Tasdiqlandi' : sms.status}
                            </span>
                          )}
                          <span className="text-[10px] text-brand-taupe flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-brand-taupe" />
                            {sms.timestamp}
                          </span>
                        </div>
                      </div>

                      {/* Message Speech Bubble */}
                      <div className="bg-brand-cream-dark/20 text-brand-primary text-xs p-3.5 rounded-2xl rounded-tl-none border border-brand-border/30 max-w-3xl leading-relaxed font-sans">
                        {sms.message}
                      </div>

                      {/* Interactive Deep Link to associated order details */}
                      {sms.orderId && (
                        <div className="flex justify-start pt-1">
                          <button
                            onClick={() => {
                              const assoc = orders.find(o => o.id === sms.orderId);
                              if (assoc) {
                                setSelectedOrder(assoc);
                              }
                            }}
                            className="text-[11px] font-sans font-bold text-brand-secondary hover:text-brand-primary transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <span>#{sms.orderId} buyurtma tafsilotlarini ko'rish</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Cart Modal Dialog / Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-end z-50">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="bg-brand-cream border-l border-brand-border max-w-md w-full h-full flex flex-col justify-between shadow-2xl relative"
            >
              {/* Cart Header */}
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-brand-secondary" />
                  <h3 className="font-serif text-xl font-bold">Xarid savati</h3>
                </div>
                <button 
                  onClick={closeCartModal}
                  className="text-white/80 hover:text-white p-1"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Steps indicators */}
              <div className="flex border-b border-brand-border bg-white text-xs font-sans uppercase font-bold text-center">
                <div className={`flex-1 py-3 ${checkoutStep === 'cart' ? 'bg-brand-cream-dark text-brand-primary border-b-2 border-brand-secondary' : 'text-brand-taupe'}`}>
                  1. Savatcha
                </div>
                <div className={`flex-1 py-3 ${checkoutStep === 'shipping' ? 'bg-brand-cream-dark text-brand-primary border-b-2 border-brand-secondary' : 'text-brand-taupe'}`}>
                  2. Ma'lumotlar
                </div>
                <div className={`flex-1 py-3 ${checkoutStep === 'success' ? 'bg-brand-cream-dark text-brand-primary border-b-2 border-brand-secondary' : 'text-brand-taupe'}`}>
                  3. Tayyor
                </div>
              </div>

              {/* Cart Items Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {checkoutStep === 'cart' && (
                  cart.length === 0 ? (
                    <div className="text-center py-20">
                      <ShoppingBag className="w-12 h-12 text-brand-border mx-auto mb-4" />
                      <p className="font-sans text-brand-taupe mb-4 text-sm">Savatchangiz bo'sh. Mahsulotlar qo'shing!</p>
                      <button 
                        onClick={closeCartModal}
                        className="bg-brand-primary text-white hover:bg-brand-secondary px-5 py-2 rounded text-xs uppercase tracking-widest font-bold"
                      >
                        Katalogga qaytish
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.product.id} className="flex gap-4 p-3 bg-white rounded border border-brand-border/40 hover:border-brand-border transition-colors">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-serif text-sm text-brand-primary font-bold line-clamp-1">{item.product.name}</h4>
                            <p className="text-xs text-brand-taupe mt-0.5">
                              {item.product.price.toLocaleString('uz-UZ')} UZS / dona
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center border border-brand-border rounded overflow-hidden bg-brand-cream">
                              <button 
                                onClick={() => handleQuantityChange(item.product.id, -1)}
                                className="px-2 py-1 hover:bg-brand-cream-dark text-brand-primary"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 py-0.5 text-xs font-bold text-brand-primary">
                                {item.quantity}
                              </span>
                              <button 
                                onClick={() => handleQuantityChange(item.product.id, 1)}
                                className="px-2 py-1 hover:bg-brand-cream-dark text-brand-primary"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button 
                              onClick={() => handleRemoveFromCart(item.product.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )
                )}

                {checkoutStep === 'shipping' && (
                  <form onSubmit={handlePlaceOrderSubmit} className="space-y-4">
                    <h4 className="font-serif text-base text-brand-primary font-bold border-b border-brand-border pb-2 mb-4">
                      Yetkazib berish ma'lumotlari
                    </h4>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Xaridor</label>
                      <input 
                        type="text" 
                        disabled
                        value={customerProfile.name}
                        className="w-full bg-brand-cream-dark border border-brand-border rounded px-3 py-2 text-sm text-brand-taupe cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Yetkazib berish manzili</label>
                      <input 
                        type="text" 
                        required
                        value={shippingInfo.address}
                        onChange={e => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                        placeholder="E.g., Koson tuman, Nartichuqur"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Bog'lanish telefoni</label>
                      <input 
                        type="tel" 
                        required
                        value={shippingInfo.phone}
                        onChange={e => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                        placeholder="E.g., +998 91 455 43 23"
                      />
                    </div>
                    
                    <div className="bg-brand-secondary/5 border border-brand-secondary/20 p-4 rounded text-xs text-brand-secondary flex items-start gap-2 mt-4 leading-relaxed">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>Tezkor Yetkazish:</strong> Koson tuman bo'ylab buyurtmalar 1 soat davomida eshik tagigacha bepul yetkaziladi. To'lov mahsulotni qabul qilganda amalga oshiriladi.
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-brand-secondary text-white hover:bg-brand-primary py-3 rounded text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer mt-6"
                    >
                      Buyurtmani tasdiqlash
                    </button>
                  </form>
                )}

                {checkoutStep === 'success' && (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 bg-brand-green/20 text-brand-green rounded-full flex items-center justify-center mx-auto scale-110">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-brand-primary">Buyurtmangiz qabul qilindi!</h3>
                    <p className="font-sans text-sm text-brand-taupe px-4">
                      Buyurtma kodi: <strong className="text-brand-primary font-bold">{successOrderId}</strong>. Tez orada operatorlarimiz telefon orqali aloqaga chiqishadi.
                    </p>
                    <div className="pt-6">
                      <button 
                        onClick={closeCartModal}
                        className="bg-brand-primary text-white hover:bg-brand-secondary px-8 py-3 rounded text-xs uppercase tracking-widest font-bold"
                      >
                        Xaridni davom ettirish
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Cart Footer */}
              {cart.length > 0 && checkoutStep === 'cart' && (
                <div className="p-6 bg-white border-t border-brand-border space-y-4">
                  <div className="flex justify-between items-center text-brand-primary font-bold">
                    <span className="font-serif text-base">Jami summa:</span>
                    <span className="font-sans text-xl">{totalCartCost.toLocaleString('uz-UZ')} UZS</span>
                  </div>
                  <button 
                    onClick={handleCheckout}
                    className="w-full bg-brand-secondary text-white hover:bg-brand-primary py-3.5 rounded text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                  >
                    Buyurtma berish <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-lg w-full rounded-md shadow-2xl overflow-hidden"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-lg font-bold">Buyurtma tafsilotlari</h3>
                  <p className="text-xs text-brand-border/80">Kodi: {selectedOrder.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="text-white/85 hover:text-white text-2xl font-sans"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Status progression */}
                <div className="space-y-2">
                  <h4 className="font-sans text-xs uppercase tracking-wider text-brand-taupe font-bold">Holat</h4>
                  <div className="relative flex justify-between text-[11px] font-sans font-bold text-brand-taupe">
                    <div className="absolute top-1.5 left-0 right-0 h-[3px] bg-brand-border/40 z-0" />
                    <div 
                      className="absolute top-1.5 left-0 h-[3px] bg-brand-secondary z-0 transition-all duration-500" 
                      style={{ 
                        width: selectedOrder.status === 'Yetkazilgan' ? '100%' : selectedOrder.status === 'Yo\'lda' ? '50%' : '5%' 
                      }}
                    />
                    
                    <div className="z-10 flex flex-col items-center">
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center text-[8px] bg-white ${selectedOrder.status !== 'Yetkazilgan' ? 'border-brand-secondary text-brand-secondary' : 'border-brand-green text-brand-green'}`}>
                        ✓
                      </div>
                      <span className="mt-1 text-brand-primary">Qabul qilindi</span>
                    </div>
                    <div className="z-10 flex flex-col items-center">
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center text-[8px] bg-white ${
                        selectedOrder.status === 'Yo\'lda' || selectedOrder.status === 'Yetkazilgan' 
                          ? 'border-brand-secondary text-brand-secondary bg-brand-secondary/10' 
                          : 'border-brand-border'
                      }`}>
                        🚚
                      </div>
                      <span className={selectedOrder.status === 'Yo\'lda' || selectedOrder.status === 'Yetkazilgan' ? 'mt-1 text-brand-primary' : 'mt-1'}>Yo'lda</span>
                    </div>
                    <div className="z-10 flex flex-col items-center">
                      <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center text-[8px] bg-white ${
                        selectedOrder.status === 'Yetkazilgan' 
                          ? 'border-brand-green bg-brand-green text-white' 
                          : 'border-brand-border'
                      }`}>
                        ✓
                      </div>
                      <span className={selectedOrder.status === 'Yetkazilgan' ? 'mt-1 text-brand-green font-bold' : 'mt-1'}>Yetkazilgan</span>
                    </div>
                  </div>
                </div>

                {/* Items bought */}
                <div>
                  <h4 className="font-sans text-xs uppercase tracking-wider text-brand-taupe font-bold mb-3 border-b border-brand-border pb-1">Xarid qilingan tovarlar</h4>
                  <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <div className="font-sans text-brand-primary">
                          {item.productName} <span className="text-xs text-brand-taupe ml-1">x {item.quantity}</span>
                        </div>
                        <span className="font-sans text-brand-primary font-semibold">
                          {(item.price * item.quantity).toLocaleString('uz-UZ')} UZS
                        </span>
                      </div>
                    )) || (
                      <div className="text-xs text-brand-taupe italic">Tafsilotlar yo'q</div>
                    )}
                  </div>
                </div>

                {/* Info block */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-brand-border/40 text-xs text-brand-taupe">
                  <div>
                    <span className="block font-sans font-bold text-brand-primary mb-0.5 uppercase tracking-wider text-[10px]">Yetkazish manzili:</span>
                    <span className="font-sans">{customerProfile.phone.includes("Koson") ? customerProfile.phone : "Koson tumani, Nartichuqur MFY"}</span>
                  </div>
                  <div>
                    <span className="block font-sans font-bold text-brand-primary mb-0.5 uppercase tracking-wider text-[10px]">Sana:</span>
                    <span className="font-sans">{selectedOrder.date}</span>
                  </div>
                </div>

                {/* Final Total */}
                <div className="pt-4 border-t border-brand-border flex justify-between items-center text-brand-primary font-bold">
                  <span className="font-serif text-base">Jami qiymat:</span>
                  <span className="font-sans text-lg">{selectedOrder.total.toLocaleString('uz-UZ')} UZS</span>
                </div>

                {/* Print button for customer */}
                <div className="pt-4 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      onPrintReceipt(selectedOrder);
                    }}
                    className="bg-brand-secondary hover:bg-brand-primary text-white text-xs font-sans font-bold uppercase tracking-wider px-4 py-2.5 rounded transition-colors cursor-pointer w-full text-center"
                  >
                    Kvitansiyani chop etish
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
