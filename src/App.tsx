import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  User, 
  Settings, 
  ShoppingBag, 
  ChevronRight, 
  Store,
  ChevronDown,
  Info,
  Lock,
  Unlock,
  LogOut,
  LogIn,
  UserPlus,
  Phone,
  ShieldCheck,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { Product, Order, Review, CustomerProfile, SMSMessage } from './types';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_ORDERS, 
  INITIAL_REVIEWS, 
  INITIAL_CUSTOMER 
} from './data';
import LandingPage from './components/LandingPage';
import CustomerPortal from './components/CustomerPortal';
import AdminPanel from './components/AdminPanel';
import { motion, AnimatePresence } from 'motion/react';

type ViewRole = 'landing' | 'customer' | 'admin';

export interface UserAccount {
  name: string;
  phone: string;
  role: 'admin' | 'customer';
  email?: string;
  avatar?: string;
  password?: string;
  isSuperAdmin?: boolean;
}

const SEED_ACCOUNTS: UserAccount[] = [
  {
    name: "Sardorbek sherqulov",
    phone: "+998914554323",
    role: "admin",
    email: "sherqsardor455@gmail.com",
    avatar: "S",
    password: "12345678",
    isSuperAdmin: true
  },
  {
    name: "Azamat Sherqulov",
    phone: "+998 90 123 45 67",
    role: "customer",
    email: "sherqsardor455@gmail.com",
    avatar: "A"
  }
];

const sanitizePhone = (ph: string) => ph.replace(/\D/g, '');

export default function App() {
  const [currentView, setCurrentView] = useState<ViewRole>('landing');
  
  // Auth States
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('sb_accounts');
    let loadedAccounts: UserAccount[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loadedAccounts = parsed;
        }
      } catch (e) { console.error(e); }
    }
    
    if (loadedAccounts.length === 0) {
      loadedAccounts = [...SEED_ACCOUNTS];
    }

    // Always ensure the Super Admin account is present and has the correct password '12345678'
    const superAdminExists = loadedAccounts.some(acc => sanitizePhone(acc.phone) === "998914554323" && acc.isSuperAdmin);
    if (!superAdminExists) {
      loadedAccounts.push({
        name: "Sardorbek sherqulov",
        phone: "+998914554323",
        role: "admin",
        email: "sherqsardor455@gmail.com",
        avatar: "S",
        password: "12345678",
        isSuperAdmin: true
      });
    } else {
      loadedAccounts = loadedAccounts.map(acc => {
        if (sanitizePhone(acc.phone) === "998914554323" && acc.isSuperAdmin) {
          return { ...acc, password: "12345678" };
        }
        return acc;
      });
    }

    return loadedAccounts;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('sb_current_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalType, setAuthModalType] = useState<'login' | 'register'>('login');
  const [selectedAuthRole, setSelectedAuthRole] = useState<'admin' | 'customer' | 'superadmin'>('customer');
  
  // Shared States
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(INITIAL_CUSTOMER);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  const [smsHistory, setSmsHistory] = useState<SMSMessage[]>(() => {
    const saved = localStorage.getItem('sb_sms_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Seed some mock SMS history for default user "Azamat Sherqulov"
    return [
      {
        id: 'sms-init-1',
        phone: '+998 91 455 43 23',
        customerName: 'Azamat Sherqulov',
        message: "Sherqul Bobo: Hurmatli Azamat Sherqulov, sizning #ORD-8821 buyurtmangiz muvaffaqiyatli qabul qilindi va tayyorlanmoqda. Rahmat!",
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleString('uz-UZ'),
        orderId: 'ORD-8821',
        status: 'Qabul qilindi'
      },
      {
        id: 'sms-init-2',
        phone: '+998 91 455 43 23',
        customerName: 'Azamat Sherqulov',
        message: "Sherqul Bobo: Hurmatli Azamat Sherqulov, sizning #ORD-8821 buyurtmangiz muvaffaqiyatli yetkazildi. Bizni tanlaganingiz uchun rahmat!",
        timestamp: new Date(Date.now() - 2.9 * 24 * 60 * 60 * 1000).toLocaleString('uz-UZ'),
        orderId: 'ORD-8821',
        status: 'Yetkazilgan'
      },
      {
        id: 'sms-init-3',
        phone: '+998 91 455 43 23',
        customerName: 'Azamat Sherqulov',
        message: "Sherqul Bobo: Hurmatli Azamat Sherqulov, sizning #ORD-9043 buyurtmangiz muvaffaqiyatli qabul qilindi. Tez orada yo'lga chiqadi. Rahmat!",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toLocaleString('uz-UZ'),
        orderId: 'ORD-9043',
        status: 'Qabul qilindi'
      }
    ];
  });

  // Custom States
  const [notifications, setNotifications] = useState<any[]>(() => {
    const saved = localStorage.getItem('sb_notifications');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });
  const [activeToast, setActiveToast] = useState<{ id: string; title: string; message: string; orderId?: string } | null>(null);
  const [activeSMSToast, setActiveSMSToast] = useState<{ id: string; phone: string; message: string; customerName: string; status: string } | null>(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);

  // Auto-dismiss SMS Toast after 7 seconds
  useEffect(() => {
    if (activeSMSToast) {
      const timer = setTimeout(() => {
        setActiveSMSToast(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [activeSMSToast]);

  // Save accounts and current user to localStorage on change
  useEffect(() => {
    localStorage.setItem('sb_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('sb_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('sb_sms_history', JSON.stringify(smsHistory));
  }, [smsHistory]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('sb_current_user', JSON.stringify(currentUser));
      if (currentUser.role === 'customer') {
        setCustomerProfile({
          name: currentUser.name,
          type: "Premium Mijoz",
          avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuByZG6cu9XVvI7JTQoUd58L8qorX5O_jpDSDswfXoy2m8-20icBtASwqjQ4Ioh_0YPI21oaH3EKQxdeqoKLhMJtr9navsWdoGkkb_WXh8gheF9PlVPQzq1E5l3z0HfjGWsNcadBFYSzlGqSFIn8VfiO3YFb4vQ62MvvTcID9X6NkzQbsqhYzakc82s1r7_9rcO00MEk6vBoPT3sfellchTTQwDdMRaBgbBcoFCtsCkjqpDbosMB5RVGVQ",
          email: currentUser.email || "customer@gmail.com",
          phone: currentUser.phone
        });
      }
    } else {
      localStorage.removeItem('sb_current_user');
    }
  }, [currentUser]);

  // Handlers
  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(start);
        osc.stop(start + duration);
      };
      
      const now = ctx.currentTime;
      playTone(587.33, now, 0.12); // D5
      playTone(880.00, now + 0.1, 0.25); // A5
    } catch (e) {
      console.error("Audio chime error:", e);
    }
  };

  const playSMSChimeSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      
      const now = ctx.currentTime;
      playTone(987.77, now, 0.08); // B5
      playTone(1318.51, now + 0.08, 0.15); // E6
    } catch (e) {
      console.error("SMS sound error:", e);
    }
  };

  const handleLogin = (phone: string, role: 'admin' | 'customer' | 'superadmin', password?: string): boolean => {
    const cleanInputPhone = sanitizePhone(phone);
    if (role === 'superadmin') {
      const found = accounts.find(acc => sanitizePhone(acc.phone) === cleanInputPhone && acc.role === 'admin' && acc.isSuperAdmin);
      if (found) {
        if (found.password === password) {
          setCurrentUser(found);
          setCurrentView('admin');
          return true;
        }
      }
      return false;
    }
    const found = accounts.find(acc => sanitizePhone(acc.phone) === cleanInputPhone && acc.role === role);
    if (found) {
      if (role === 'admin') {
        if (found.password === password) {
          setCurrentUser(found);
          setCurrentView(role);
          return true;
        }
        return false;
      } else {
        setCurrentUser(found);
        setCurrentView(role);
        return true;
      }
    }
    return false;
  };

  const handleRegister = (name: string, phone: string, role: 'admin' | 'customer' | 'superadmin', email?: string): boolean => {
    if (role === 'admin' || role === 'superadmin') return false; // Admins can only be registered by Super Admin

    const cleanInputPhone = sanitizePhone(phone);
    const duplicate = accounts.some(acc => sanitizePhone(acc.phone) === cleanInputPhone && acc.role === role);
    if (duplicate) {
      return false;
    }

    const newAcc: UserAccount = {
      name: name.trim(),
      phone: phone.trim(),
      role: 'customer',
      email: email?.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      avatar: name.trim().split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    };

    const updated = [...accounts, newAcc];
    setAccounts(updated);
    setCurrentUser(newAcc);
    setCurrentView('customer');
    return true;
  };

  const handleAddAdminBySuperAdmin = (name: string, phone: string, password: string): { success: boolean; message: string } => {
    const cleanInputPhone = sanitizePhone(phone);
    if (cleanInputPhone === '998914554323') {
      return { success: false, message: "Super admin hisobi allaqachon mavjud." };
    }
    
    const duplicate = accounts.some(acc => sanitizePhone(acc.phone) === cleanInputPhone && acc.role === 'admin');
    if (duplicate) {
      return { success: false, message: "Ushbu telefon raqamiga ega admin allaqachon ro'yxatdan o'tgan." };
    }

    const newAdminAcc: UserAccount = {
      name: name.trim(),
      phone: phone.trim(),
      role: 'admin',
      password: password,
      avatar: name.trim().split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    };

    setAccounts(prev => [...prev, newAdminAcc]);
    return { success: true, message: "Yangi admin muvaffaqiyatli ro'yxatdan o'tkazildi!" };
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('landing');
  };

  const [authForm, setAuthForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authSuccessMsg, setAuthSuccessMsg] = useState('');

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccessMsg('');

    if (authModalType === 'login') {
      const success = handleLogin(authForm.phone, selectedAuthRole, authForm.password);
      if (success) {
        setAuthSuccessMsg("Tizimga muvaffaqiyatli kirdingiz!");
        setTimeout(() => {
          setIsAuthModalOpen(false);
          setAuthSuccessMsg('');
          setAuthForm({ name: '', phone: '', email: '', password: '' });
        }, 1200);
      } else {
        setAuthError(selectedAuthRole === 'superadmin' 
          ? "Telefon raqami yoki parol noto'g'ri (Super Admin)."
          : selectedAuthRole === 'admin' 
          ? "Telefon raqami yoki parol noto'g'ri. Qayta tekshiring."
          : "Ushbu telefon raqamiga mos keluvchi mijoz hisobi topilmadi."
        );
      }
    } else {
      if (!authForm.name) {
        setAuthError("Iltimos ismingizni kiriting.");
        return;
      }
      const success = handleRegister(authForm.name, authForm.phone, 'customer', authForm.email);
      if (success) {
        setAuthSuccessMsg("Hisob muvaffaqiyatli yaratildi va tizimga kirildi!");
        setTimeout(() => {
          setIsAuthModalOpen(false);
          setAuthSuccessMsg('');
          setAuthForm({ name: '', phone: '', email: '', password: '' });
        }, 1200);
      } else {
        setAuthError("Ushbu telefon raqami allaqachon ro'yxatdan o'tgan.");
      }
    }
  };

  const handleAddReview = (newReview: Review) => {
    setReviews([newReview, ...reviews]);
  };

  const handleNavigateToShop = (category?: string) => {
    if (category) {
      setCategoryFilter(category);
    } else {
      setCategoryFilter('');
    }
    setCurrentView('customer');
  };

  const handlePlaceOrder = (newOrder: Order) => {
    const pendingOrder: Order = {
      ...newOrder,
      status: 'Kutilmoqda'
    };
    setOrders([pendingOrder, ...orders]);

    // Send notifications
    const newNotif = {
      id: 'notif-' + Math.floor(1000 + Math.random() * 9000),
      title: "Yangi buyurtma kelib tushdi!",
      message: `${pendingOrder.customerName} tomonidan ${pendingOrder.total.toLocaleString('uz-UZ')} UZS qiymatidagi buyurtma berildi.`,
      time: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
      orderId: pendingOrder.id,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    playNotificationSound();

    // Show visual toast
    setActiveToast({
      id: newNotif.id,
      title: newNotif.title,
      message: newNotif.message,
      orderId: newNotif.orderId
    });

    // Create client SMS and add to history
    const customerAccount = accounts.find(acc => acc.name === pendingOrder.customerName && acc.role === 'customer');
    const customerPhone = customerAccount ? customerAccount.phone : '+998 91 455 43 23';
    const initSMS: SMSMessage = {
      id: 'sms-' + Math.floor(10000 + Math.random() * 90000),
      phone: customerPhone,
      customerName: pendingOrder.customerName,
      message: `Sherqul Bobo: Hurmatli ${pendingOrder.customerName}, sizning ${pendingOrder.id}-sonli buyurtmangiz qabul qilindi va ko'rib chiqilmoqda. Tez orada xabar beramiz!`,
      timestamp: new Date().toLocaleString('uz-UZ'),
      orderId: pendingOrder.id,
      status: 'Kutilmoqda'
    };
    setSmsHistory(prev => [initSMS, ...prev]);

    // Trigger visual SMS Toast
    setActiveSMSToast({
      id: initSMS.id,
      phone: initSMS.phone,
      message: initSMS.message,
      customerName: initSMS.customerName,
      status: 'Kutilmoqda'
    });
    playSMSChimeSound();
  };

  const handleUpdateProductStock = (id: number, newStock: number) => {
    setProducts(prevProducts => 
      prevProducts.map(p => 
        p.id === id 
          ? { ...p, stock: newStock, status: newStock > 0 ? 'Mavjud' : 'Tugagan' } 
          : p
      )
    );
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts([newProduct, ...products]);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(prevProducts => 
      prevProducts.map(p => p.id === updatedProduct.id ? updatedProduct : p)
    );
  };

  const handleDeleteProduct = (id: number) => {
    setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: 'Yetkazilgan' | 'Yo\'lda' | 'Qabul qilindi' | 'Kutilmoqda' | 'Rad etilgan') => {
    setOrders(prevOrders => {
      const updated = prevOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
      
      const order = prevOrders.find(o => o.id === orderId);
      if (order) {
        // Find customer account for phone number, or default to a standard format
        const customerAccount = accounts.find(acc => acc.name === order.customerName && acc.role === 'customer');
        const customerPhone = customerAccount ? customerAccount.phone : '+998 91 455 43 23';
        
        let smsMessage = '';
        if (newStatus === 'Qabul qilindi') {
          smsMessage = `Sherqul Bobo: Hurmatli ${order.customerName}, sizning ${order.id}-sonli buyurtmangiz muvaffaqiyatli tasdiqlandi. Tez orada yo'lga chiqadi. Rahmat!`;
        } else if (newStatus === 'Yetkazilgan') {
          smsMessage = `Sherqul Bobo: Hurmatli ${order.customerName}, sizning ${order.id}-sonli buyurtmangiz muvaffaqiyatli yetkazildi. Bizni tanlaganingiz uchun rahmat!`;
        } else if (newStatus === 'Yo\'lda') {
          smsMessage = `Sherqul Bobo: Hurmatli ${order.customerName}, sizning ${order.id}-sonli buyurtmangiz kuryerga topshirildi va hozir yo'lda. Tez orada yetkaziladi!`;
        } else if (newStatus === 'Rad etilgan') {
          smsMessage = `Sherqul Bobo: Hurmatli ${order.customerName}, afsuski sizning ${order.id}-sonli buyurtmangiz rad etildi. Batafsil ma'lumot uchun biz bilan bog'laning.`;
        } else if (newStatus === 'Kutilmoqda') {
          smsMessage = `Sherqul Bobo: Hurmatli ${order.customerName}, sizning ${order.id}-sonli buyurtmangiz ko'rib chiqilmoqda.`;
        }

        if (smsMessage) {
          const smsId = 'sms-' + Math.floor(10000 + Math.random() * 90000);
          
          setSmsHistory(prev => [
            {
              id: smsId,
              phone: customerPhone,
              customerName: order.customerName,
              message: smsMessage,
              timestamp: new Date().toLocaleString('uz-UZ'),
              orderId: order.id,
              status: newStatus
            },
            ...prev
          ]);

          setActiveSMSToast({
            id: smsId,
            phone: customerPhone,
            message: smsMessage,
            customerName: order.customerName,
            status: newStatus
          });
          
          playSMSChimeSound();
        }
      }
      
      return updated;
    });
  };

  const scrollToSection = (id: string) => {
    if (currentView !== 'landing') {
      setCurrentView('landing');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream">
      
      {/* Top Universal App Bar & Role Selector */}
      <header className="bg-brand-primary border-b border-brand-border/10 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row items-center justify-between py-4 gap-4">
          
          {/* Logo Brand area */}
          <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => setCurrentView('landing')}>
            <div className="w-9 h-9 rounded-full bg-brand-secondary flex items-center justify-center text-white font-serif font-bold text-lg shadow-sm">
              S
            </div>
            <div>
              <span className="font-serif text-lg font-bold text-white tracking-wide block leading-none">
                Sherqul Bobo
              </span>
              <span className="text-[9px] text-brand-border uppercase tracking-widest font-sans font-bold">
                An'anaviy Sifat
              </span>
            </div>
          </div>

          {/* Nav Links for main site */}
          {currentView === 'landing' && (
            <nav className="hidden lg:flex items-center gap-8 text-xs font-sans font-bold uppercase tracking-widest">
              <button 
                onClick={() => scrollToSection('products')}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                Bo'limlar
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                Biz haqimizda
              </button>
              <button 
                onClick={() => scrollToSection('testimonials')}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                Mijozlar fikri
              </button>
              <button 
                onClick={() => scrollToSection('location')}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                Manzilimiz
              </button>
            </nav>
          )}

          {/* Header Actions - Auth & Quick Panel Access */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 shrink-0 w-full md:w-auto justify-center md:justify-end">
            
            {/* Quick Panel Access for Logged In Users */}
            {currentUser && (
              <div className="flex items-center gap-2">
                {currentUser.role === 'customer' && (
                  <button
                    onClick={() => setCurrentView(currentView === 'customer' ? 'landing' : 'customer')}
                    className="bg-brand-secondary hover:bg-brand-secondary/80 text-white text-xs font-sans font-bold uppercase tracking-wider px-3.5 py-1.5 rounded transition-all cursor-pointer"
                  >
                    {currentView === 'customer' ? "Do'konga qaytish" : "Mijoz Portali"}
                  </button>
                )}
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView(currentView === 'admin' ? 'landing' : 'admin')}
                    className="bg-brand-secondary hover:bg-brand-secondary/80 text-white text-xs font-sans font-bold uppercase tracking-wider px-3.5 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{currentView === 'admin' ? "Do'konga qaytish" : "Admin Panel"}</span>
                  </button>
                )}
              </div>
            )}

            {/* Auth Button or Profile Display */}
            <div className="flex items-center gap-3">
              {!currentUser ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setAuthModalType('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="text-white hover:bg-white/10 px-3 py-1.5 rounded text-[10px] sm:text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer border border-white/10"
                  >
                    Kirish
                  </button>
                  <button
                    onClick={() => {
                      setAuthModalType('register');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-brand-secondary hover:bg-brand-secondary/80 text-white px-3 py-1.5 rounded text-[10px] sm:text-xs font-sans font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                  >
                    Ro'yxatdan o'tish
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-full border border-white/5 text-[10px] sm:text-xs">
                    <div className="w-5 h-5 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-white text-[10px] uppercase">
                      {currentUser.avatar || currentUser.name[0]}
                    </div>
                    <span className="text-white font-sans font-semibold max-w-[80px] truncate">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <span className="text-[8px] bg-white/20 text-white font-bold px-1 py-0.2 rounded uppercase tracking-wider scale-90">
                      {currentUser.isSuperAdmin ? 'Super' : currentUser.role === 'admin' ? 'Admin' : 'Mijoz'}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-white/70 hover:text-white p-1 rounded hover:bg-white/10 transition-all cursor-pointer"
                    title="Chiqish"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* Main Content View Switcher */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="container mx-auto px-6 py-8 max-w-7xl"
          >
            {currentView === 'landing' && (
              <LandingPage 
                products={products}
                reviews={reviews}
                onAddReview={handleAddReview}
                onNavigateToShop={handleNavigateToShop}
              />
            )}

            {currentView === 'customer' && (
              currentUser?.role === 'customer' ? (
                <CustomerPortal 
                  products={products}
                  orders={orders}
                  customerProfile={customerProfile}
                  cart={cart}
                  onSetCart={setCart}
                  onPlaceOrder={handlePlaceOrder}
                  onUpdateProductStock={handleUpdateProductStock}
                  selectedCategoryFilter={categoryFilter}
                  onPrintReceipt={setSelectedReceiptOrder}
                  smsHistory={smsHistory}
                />
              ) : (
                <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-brand-border rounded-md shadow-md space-y-6 my-12">
                  <div className="w-16 h-16 bg-brand-secondary/10 text-brand-secondary rounded-full flex items-center justify-center mx-auto">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h2 className="font-serif text-2xl text-brand-primary font-bold">Mijoz Ruxsati</h2>
                  <p className="font-sans text-sm text-brand-taupe leading-relaxed">
                    Shaxsiy kabinetingizga kirish, buyurtma berish va xaridlar tarixingizni ko'rish uchun tizimga mijoz sifatida kiring.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedAuthRole('customer');
                      setAuthModalType('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-brand-primary text-white hover:bg-brand-secondary px-6 py-3 rounded text-xs uppercase tracking-widest font-bold transition-all shadow-md cursor-pointer w-full"
                  >
                    Mijoz sifatida kirish
                  </button>
                </div>
              )
            )}

            {currentView === 'admin' && (
              currentUser?.role === 'admin' ? (
                <AdminPanel 
                  products={products}
                  orders={orders}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  accounts={accounts}
                  currentUser={currentUser}
                  onAddAdminAccount={handleAddAdminBySuperAdmin}
                  onPrintReceipt={setSelectedReceiptOrder}
                  notifications={notifications}
                  onClearNotification={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
                />
              ) : (
                <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-brand-border rounded-md shadow-md space-y-6 my-12">
                  <div className="w-16 h-16 bg-brand-secondary/10 text-brand-secondary rounded-full flex items-center justify-center mx-auto">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h2 className="font-serif text-2xl text-brand-primary font-bold">Administrator Ruxsati</h2>
                  <p className="font-sans text-sm text-brand-taupe leading-relaxed">
                    Boshqaruv paneliga kirish uchun tizimga administrator sifatida kirishingiz lozim.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedAuthRole('admin');
                      setAuthModalType('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-brand-primary text-white hover:bg-brand-secondary px-6 py-3 rounded text-xs uppercase tracking-widest font-bold transition-all shadow-md cursor-pointer w-full"
                  >
                    Admin sifatida kirish
                  </button>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Universal Footer */}
      <footer className="bg-brand-primary text-white py-12 border-t border-brand-border/10">
        <div className="container mx-auto px-6 max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-serif text-lg font-bold mb-4">Sherqul Bobo</h3>
            <p className="font-sans text-xs text-brand-border/75 leading-relaxed max-w-xs">
              Koson tumanining eng ishonchli oilaviy oziq-ovqat va non mahsulotlari yetkazib beruvchi markazi. Sifat an'anasi hamisha barqaror!
            </p>
          </div>
          <div>
            <h4 className="font-sans text-xs uppercase tracking-wider font-bold mb-4 text-brand-border">Tezkor havolalar</h4>
            <ul className="space-y-2 text-xs font-sans text-brand-border/75 font-semibold">
              <li><button onClick={() => setCurrentView('landing')} className="hover:text-white transition-colors cursor-pointer">Asosiy sahifa</button></li>
              <li><button onClick={() => setCurrentView('customer')} className="hover:text-white transition-colors cursor-pointer">Mijoz portali</button></li>
              <li><button onClick={() => setCurrentView('admin')} className="hover:text-white transition-colors cursor-pointer">Boshqaruv markazi</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-xs uppercase tracking-wider font-bold mb-4 text-brand-border">Aloqa &amp; Manzil</h4>
            <p className="font-sans text-xs text-brand-border/75 mb-2 leading-relaxed">
              Manzil: Koson tumani, Nartichuqur MFY, Qashqadaryo viloyati.
            </p>
            <p className="font-sans text-xs text-brand-border/75">
              Telefon: +998 91 455 43 23
            </p>
          </div>
        </div>
        <div className="container mx-auto px-6 max-w-7xl border-t border-white/10 mt-10 pt-6 text-center text-[10px] text-brand-border/50 font-sans">
          &copy; {new Date().getFullYear()} Sherqul Bobo do'koni. Barcha huquqlar himoyalangan.
        </div>
      </footer>

      {/* Auth Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-md w-full rounded-md shadow-2xl overflow-hidden font-sans text-brand-primary"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-xl font-bold">
                    {authModalType === 'login' ? "Tizimga Kirish" : "Ro'yxatdan o'tish"}
                  </h3>
                  <p className="text-xs text-brand-border/80">
                    {authModalType === 'login' ? "Telefon raqamingiz orqali shaxsiy kabinetga kiring" : "Sherqul Bobo do'konida yangi hisob oching"}
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setIsAuthModalOpen(false);
                    setAuthError('');
                    setAuthSuccessMsg('');
                  }} 
                  className="text-white/80 hover:text-white text-2xl font-sans font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Role Switcher tabs - only show on login, since admins are added by super admin */}
                {authModalType === 'login' && (
                  <div className="flex gap-2 p-1 bg-black/5 rounded border border-brand-border/30">
                    <button
                      type="button"
                      onClick={() => setSelectedAuthRole('customer')}
                      className={`flex-1 py-2 text-center rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        selectedAuthRole === 'customer' 
                          ? 'bg-brand-secondary text-white shadow-xs' 
                          : 'text-brand-taupe hover:text-brand-primary'
                      }`}
                    >
                      Mijoz
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedAuthRole('admin')}
                      className={`flex-1 py-2 text-center rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        selectedAuthRole === 'admin' 
                          ? 'bg-brand-secondary text-white shadow-xs' 
                          : 'text-brand-taupe hover:text-brand-primary'
                      }`}
                    >
                      Tizim Admini
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedAuthRole('superadmin')}
                      className={`flex-1 py-2 text-center rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        selectedAuthRole === 'superadmin' 
                          ? 'bg-brand-secondary text-white shadow-xs' 
                          : 'text-brand-taupe hover:text-brand-primary'
                      }`}
                    >
                      Super Admin
                    </button>
                  </div>
                )}

                {authError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-xs font-semibold flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 bg-brand-green/10 border border-brand-green/30 text-brand-green rounded text-xs font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-brand-green" />
                    <span>{authSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authModalType === 'register' && (
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-bold text-brand-taupe mb-1">To'liq ismingiz</label>
                      <input 
                        type="text"
                        required
                        value={authForm.name}
                        onChange={e => setAuthForm({ ...authForm, name: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary outline-none text-brand-primary"
                        placeholder="Dilshodbek Valiyev"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-bold text-brand-taupe mb-1">Telefon raqamingiz</label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                        <Phone className="w-4 h-4 text-brand-taupe" />
                        <span className="text-sm font-bold text-brand-primary font-sans">+998</span>
                      </div>
                      <input 
                        type="text"
                        pattern="\d*"
                        inputMode="numeric"
                        required
                        value={authForm.phone.replace(/^\+998/, '')}
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 9);
                          setAuthForm({ ...authForm, phone: val ? `+998${val}` : '' });
                        }}
                        className="w-full bg-white border border-brand-border rounded pl-18 pr-3 py-2 text-sm focus:outline-brand-secondary outline-none text-brand-primary font-mono tracking-wider"
                        placeholder="901234567"
                      />
                    </div>
                  </div>

                  {(selectedAuthRole === 'admin' || selectedAuthRole === 'superadmin') && authModalType === 'login' && (
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-bold text-brand-taupe mb-1">Parol</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-taupe" />
                        <input 
                          type="password"
                          required
                          value={authForm.password || ''}
                          onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                          className="w-full bg-white border border-brand-border rounded pl-10 pr-3 py-2 text-sm focus:outline-brand-secondary outline-none text-brand-primary"
                          placeholder="Parolingizni kiriting"
                        />
                      </div>
                    </div>
                  )}

                  {authModalType === 'register' && (
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-bold text-brand-taupe mb-1">Email (ixtiyoriy)</label>
                      <input 
                        type="email"
                        value={authForm.email}
                        onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary outline-none text-brand-primary"
                        placeholder="user@example.com"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-brand-primary text-white hover:bg-brand-secondary py-3 rounded text-xs uppercase tracking-widest font-bold transition-all shadow-md cursor-pointer mt-2"
                  >
                    {authModalType === 'login' ? "Tizimga kirish" : "Ro'yxatdan o'tish"}
                  </button>
                </form>

                <div className="text-center pt-4 border-t border-brand-border/40">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalType(authModalType === 'login' ? 'register' : 'login');
                      setAuthError('');
                    }}
                    className="text-xs text-brand-secondary hover:underline font-semibold"
                  >
                    {authModalType === 'login' 
                      ? "Yangi hisob yaratish (Ro'yxatdan o'tish)" 
                      : "Sizda allaqachon hisob bormi? Kirish"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Thermal Receipt Print Modal */}
      <AnimatePresence>
        {selectedReceiptOrder && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white text-black max-w-sm w-full rounded shadow-2xl p-6 flex flex-col font-mono text-xs border border-gray-300 relative"
            >
              <button 
                onClick={() => setSelectedReceiptOrder(null)}
                className="absolute right-4 top-4 text-gray-500 hover:text-black font-sans font-bold text-lg cursor-pointer"
                title="Yopish"
              >
                &times;
              </button>

              {/* Printable Receipt Area */}
              <div id="printable-receipt-modal" className="bg-white text-black p-4 border border-dashed border-gray-400 select-none">
                <div className="text-center space-y-1 mb-4">
                  <h3 className="font-serif text-base font-bold uppercase tracking-tight">SHERQUL BOBO</h3>
                  <p className="text-[10px] font-sans text-gray-600">Yopgan non, un va tabiiy mahsulotlar</p>
                  <p className="text-[9px] font-sans text-gray-500">Koson tumani, Nartichuqur MFY, Qashqadaryo</p>
                  <p className="text-[9px] font-sans text-gray-500">Tel: +998 91 455 43 23</p>
                  <p className="text-[10px] mt-2">--------------------------------</p>
                  <p className="font-bold text-[10px] uppercase">XARID CHEKI (RECEIPT)</p>
                  <p className="text-[10px]">--------------------------------</p>
                </div>

                <div className="space-y-1 mb-4 text-[10px]">
                  <p><strong>Sana:</strong> {selectedReceiptOrder.date}</p>
                  <p><strong>Buyurtma kodi:</strong> #{selectedReceiptOrder.id}</p>
                  <p><strong>Mijoz:</strong> {selectedReceiptOrder.customerName}</p>
                  <p><strong>Holat:</strong> <span className="uppercase">{selectedReceiptOrder.status}</span></p>
                </div>

                <div className="border-t border-dashed border-gray-400 pt-2 mb-3">
                  <table className="w-full text-left text-[10px] border-collapse">
                    <thead>
                      <tr className="border-b border-dashed border-gray-400">
                        <th className="pb-1 font-bold">Mahsulot</th>
                        <th className="pb-1 text-center font-bold">Soni</th>
                        <th className="pb-1 text-right font-bold">Narxi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dashed divide-gray-200">
                      {selectedReceiptOrder.items?.map((item, index) => (
                        <tr key={index} className="py-1">
                          <td className="py-1 max-w-[120px] truncate">{item.productName}</td>
                          <td className="py-1 text-center">{item.quantity}</td>
                          <td className="py-1 text-right">{(item.price * item.quantity).toLocaleString('uz-UZ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-dashed border-gray-400 pt-2 mb-4 space-y-1">
                  <div className="flex justify-between font-bold text-[11px]">
                    <span>JAMI TO'LOV:</span>
                    <span>{selectedReceiptOrder.total.toLocaleString('uz-UZ')} UZS</span>
                  </div>
                  <p className="text-[10px]">--------------------------------</p>
                </div>

                <div className="text-center space-y-2 mt-4">
                  {/* barcode mock */}
                  <div className="flex justify-center items-center gap-0.5 h-8 bg-gray-50 border border-gray-100 p-1">
                    {[1,2,4,1,3,1,2,4,2,1,3,1,4,1,2,3,1,2,4,2].map((w, idx) => (
                      <div key={idx} className="bg-black h-full" style={{ width: `${w}px` }} />
                    ))}
                  </div>
                  <p className="text-[8px] tracking-widest text-gray-500">*{selectedReceiptOrder.id}*</p>
                  <p className="text-[9px] italic font-sans text-gray-600 mt-2">Xaridingiz uchun rahmat! Bizni tanlaganingizdan mamnunmiz.</p>
                </div>
              </div>

              {/* Print action buttons (hidden when printing) */}
              <div className="mt-6 flex gap-2 no-print">
                <button 
                  onClick={() => window.print()}
                  className="flex-1 bg-brand-primary text-white hover:bg-brand-secondary py-2.5 rounded font-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Chop etish
                </button>
                <button 
                  onClick={() => setSelectedReceiptOrder(null)}
                  className="flex-1 bg-brand-cream-dark text-brand-primary hover:bg-brand-border py-2.5 rounded font-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Floating Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-brand-primary text-white border border-brand-secondary p-4 rounded-md shadow-2xl flex flex-col gap-2 font-sans no-print"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-brand-secondary animate-pulse shrink-0" />
                <h4 className="font-serif font-bold text-sm tracking-wide text-white">
                  {activeToast.title}
                </h4>
              </div>
              <button
                onClick={() => setActiveToast(null)}
                className="text-white/70 hover:text-white font-bold text-sm leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>
            <p className="text-xs text-brand-border/90 leading-relaxed">
              {activeToast.message}
            </p>
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => {
                  setCurrentView('admin');
                  setActiveToast(null);
                }}
                className="self-end text-[10px] bg-brand-secondary hover:bg-brand-secondary/80 text-white font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-all cursor-pointer"
              >
                Batafsil
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-time SMS Notification Toast Simulation */}
      <AnimatePresence>
        {activeSMSToast && (
          <motion.div
            initial={{ opacity: 0, x: 100, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 18, stiffness: 120 }}
            className="fixed top-24 right-6 z-50 max-w-sm w-full bg-slate-900/95 text-white border border-slate-700/50 p-4.5 rounded-2xl shadow-2xl flex flex-col gap-2.5 font-sans no-print"
          >
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5 text-brand-secondary">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Yangi SMS xabar</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Hozir</span>
                <button
                  onClick={() => setActiveSMSToast(null)}
                  className="text-slate-400 hover:text-white font-bold text-sm leading-none cursor-pointer"
                >
                  &times;
                </button>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-800 rounded-full text-slate-300">
                <Smartphone className="w-5 h-5 text-brand-secondary" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-xs text-slate-200">
                    Sherqul Bobo (SMS)
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {activeSMSToast.phone}
                  </span>
                </div>
                <div className="text-xs text-slate-300 bg-slate-800/50 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed">
                  {activeSMSToast.message}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-500 border-t border-slate-800 pt-1.5">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Mijoz qurilmasiga yetkazildi
              </span>
              <span className="italic">Simulyatsiya</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
