import React, { useState, useRef } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Heart, 
  Send, 
  MessageSquare,
  ArrowRight,
  Info
} from 'lucide-react';
import { Product, Review } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  products: Product[];
  reviews: Review[];
  onAddReview: (review: Review) => void;
  onNavigateToShop: (category?: string) => void;
}

export default function LandingPage({ 
  products, 
  reviews, 
  onAddReview, 
  onNavigateToShop 
}: LandingPageProps) {
  // Contact Modal state
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [contactSuccess, setContactSuccess] = useState(false);

  // New Review state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ author: '', rating: 5, text: '' });

  // Slider reference for Categories
  const categoriesRef = useRef<HTMLDivElement>(null);

  const categories = [
    {
      name: "Un mahsulotlari",
      desc: "Har kuni yangi yopilgan issiq non va mazali pishiriqlar.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUbVVXFYJjez3FflyFWu18IIjz3MwZDCvyF5GQ59t5xi3BJzo9unDcCCLJuWPgoUr1Z3MdPXoCJImbuWSzCp5vT0z5w-ngw2fcNfOS1n8XOvSRq5HDRGkEQNsCz_hfBwokfUTG73wzwD7aTRhICbCJQu_BgK7TIqbZfAYDOreqjv-yeElI4FV_OA4qRn_ZegUrUuQmnfx8Rk03gtfKnPosYSDq4FsmnqSakpAaVUdzioP9_aM5Jor4Uw",
    },
    {
      name: "Go'sht mahsulotlari",
      desc: "Halol va sifatli, har kuni yangi keltirilgan go'sht mahsulotlari.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC6g4inHlyauFpREUnm_d5zhX7KMkEXvQWh_nVdB2kBf5feSPxYurs5FB_RCzUuL3MgBHYbGhiUujGJc0EL_mTsQqpoInv-mtgz37soWz7lqPENpWkVh5aC_zIt3LH_QH6C1-5B6DZbAxlTFnYTqzDC0gexT_GUFuGLmhStA6KQkJ0dPNn2XU1dKvJv7vn_mfDgxTwTuZqn3SM-rpje9xRz3AGwh0X9QUVTDKD0Y_yUUFNy1zUsG3Wa5g",
    },
    {
      name: "Ichimliklar",
      desc: "Salqin va tabiiy sharbatlar, shifobaxsh ichimliklar to'plami.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBJCWCJbnpLTc-R339EWQYoeCaaNnv-DzriABalVy2zd2ZkOQ74Jv_gcmJI8ZsYsG8-riU-QqtwA0e_r-z41YsZ2sH8dbBUULaEFcbJZ2F9cogYN_jsSv71o8VnaBtJrwBgba3XPstj_oY-Xcv_wJaNC7t4HqPbxfbCX_XEA8_MNvxPquVG3qFgEhrnWO3WWwKqAQ9YwUDhp23oCJkI2R1_F7w2Ofg37pDMbuj4T85zj_iRGC1-ogRWRA",
    },
    {
      name: "Kundalik ehtiyojlar",
      desc: "Sut, tuxum, guruch va boshqa eng zarur oziq-ovqat mahsulotlari.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA8BVK3rL4QpF9lZgtJ8H4AIJs_BctMuxH2q-qiO-qG3GqgwzDvdkSYmLXnfJ4tP0q35CM7qntQXXdFyF7k2jCDO9lXN4nMWSmfkMWSQKiRHjQymR_5l-0IiwxOn1mMjzUYz9vUE4kBj-XlxSjPEfw5-xhQcRAuO9DQoBvfERLrgVfBqropu38qCyRPCw_jJXimnVeiKnccPwv9GtdRzLsbb1Mnvy9u3vh-bJWZwQrKRjpAyEpzXmYPig",
    }
  ];

  const handleCategoryScroll = (direction: 'left' | 'right') => {
    if (categoriesRef.current) {
      const scrollAmount = 300;
      categoriesRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const submitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) return;
    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setIsContactOpen(false);
      setContactForm({ name: '', phone: '', message: '' });
    }, 2500);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.author || !reviewForm.text) return;
    onAddReview({
      id: `rev-${Date.now()}`,
      author: reviewForm.author,
      rating: reviewForm.rating,
      text: reviewForm.text
    });
    setIsReviewOpen(false);
    setReviewForm({ author: '', rating: 5, text: '' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div 
            className="w-full h-full bg-cover bg-center scale-105 opacity-80"
            style={{ 
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBpxuxpOutaa5JwdJy-RumXGNpwMCsFBpRjxXuVngT6YmxTdo_cFHz3HD40QfFRtDHseN3EZgEtRsnV2ewcUi5SaUsgxi_Oekz4291CW6mMnL0p27w-RKcnairjIxNYmN6LovNoAm3V4RtLqExX91uisG8HNhySdyX05BRACOMktoh-GddCpZn2zwlwZxzGmIDBbqwx4mvpjyrOHQjUQWeDKjR5q3bBkIV5OKIEYtETWc1WaB3L6-RqqQ')` 
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-cream via-brand-cream/90 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 max-w-7xl">
          <div className="max-w-3xl">
            <span className="font-sans text-xs text-brand-secondary font-semibold uppercase tracking-[0.2em] mb-4 block">
              An'anaviy Sifat &amp; Ishonch
            </span>
            <h1 className="font-serif text-4xl md:text-6xl text-brand-primary mb-6 leading-tight font-bold">
              Sherqul Bobo — Sifat va an'analar maskani
            </h1>
            <p className="font-sans text-base md:text-lg text-brand-taupe mb-8 max-w-xl leading-relaxed">
              Kundalik ehtiyojingiz uchun eng sara oziq-ovqat mahsulotlari: issiq non, yangi halol go'sht va sarxil mevalar. Har bir mahsulot ortida oilaviy sadoqat turadi.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                id="btn-explore-products"
                onClick={() => onNavigateToShop()}
                className="bg-brand-primary text-white hover:bg-brand-secondary px-8 py-4 rounded-md font-sans text-xs uppercase tracking-widest transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer"
              >
                Mahsulotlar bilan tanishing
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                id="btn-our-story"
                onClick={() => scrollToSection('about')}
                className="border border-brand-primary text-brand-primary hover:bg-brand-primary/5 px-8 py-4 rounded-md font-sans text-xs uppercase tracking-widest transition-all duration-300 cursor-pointer"
              >
                Bizning hikoyamiz
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-brand-cream border-t border-brand-border/30" id="products">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 border-b border-brand-border pb-6">
            <div>
              <h2 className="font-serif text-3xl text-brand-primary mb-2 font-bold">Bizning bo'limlar</h2>
              <p className="font-sans text-sm text-brand-taupe">Eng yangi va tabiiy oziq-ovqat mahsulotlari saralab olingan.</p>
            </div>
            <div className="flex gap-2">
              <button 
                id="btn-scroll-left"
                onClick={() => handleCategoryScroll('left')}
                className="w-11 h-11 rounded-full border border-brand-border flex items-center justify-center hover:bg-brand-cream-dark transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 text-brand-primary" />
              </button>
              <button 
                id="btn-scroll-right"
                onClick={() => handleCategoryScroll('right')}
                className="w-11 h-11 rounded-full border border-brand-border flex items-center justify-center hover:bg-brand-cream-dark transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 text-brand-primary" />
              </button>
            </div>
          </div>

          <div 
            ref={categoriesRef}
            className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categories.map((cat, idx) => (
              <div 
                key={idx}
                id={`cat-card-${idx}`}
                onClick={() => onNavigateToShop(cat.name)}
                className="group cursor-pointer min-w-[280px] md:min-w-[320px] max-w-[350px] snap-start flex-1"
              >
                <div className="aspect-[4/5] mb-4 overflow-hidden rounded-md border border-brand-border/40 bg-brand-cream-dark transition-all duration-500 group-hover:border-brand-secondary/50 relative">
                  <img 
                    src={cat.image} 
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <span className="text-white text-xs font-semibold uppercase tracking-widest flex items-center gap-1">
                      Xarid qilish <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                <h3 className="font-serif text-xl text-brand-primary mb-1 font-semibold group-hover:text-brand-secondary transition-colors">
                  {cat.name}
                </h3>
                <p className="font-sans text-sm text-brand-taupe line-clamp-2">
                  {cat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section: Bento Grid Layout */}
      <section className="py-20 bg-brand-cream-dark/40 border-y border-brand-border/40" id="about">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Story Text */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <span className="font-sans text-xs text-brand-secondary uppercase tracking-widest mb-3 block font-semibold">
                Biz haqimizda
              </span>
              <h2 className="font-serif text-3xl md:text-4xl text-brand-primary mb-6 font-bold leading-tight">
                Oila an'anasi, zamonaviy sifat
              </h2>
              <p className="font-sans text-brand-taupe mb-8 leading-relaxed">
                Sherqul bobo oziq-ovqat do'koni o'n yilliklardan buyon mahalliy aholiga astoydil xizmat qilib kelmoqda. Bizning oliy maqsadimiz faqatgina mahsulot sotish emas, balki har bir o'zbek oilasi dasturxoniga eng toza, sifatli va barakali ne'matlarni yetkazishdir. 
              </p>
              <div className="grid grid-cols-2 gap-6 border-t border-brand-border/50 pt-8">
                <div>
                  <div className="font-serif text-4xl text-brand-primary mb-1 font-bold">10+</div>
                  <p className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-semibold">Yillik tajriba</p>
                </div>
                <div>
                  <div className="font-serif text-4xl text-brand-primary mb-1 font-bold">500+</div>
                  <p className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-semibold">Xil mahsulotlar</p>
                </div>
              </div>
            </div>

            {/* Visual Bento Box */}
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-md overflow-hidden border border-brand-border/40 h-full min-h-[300px]">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjtibSmFpV8rYGZrQbZ83f__-t1vaSNSPzCfeQgAe2rcMrtnWnwAJjLDvNjaGhTzYPOfVXZSqZUNiSBW-QOMWq7xhHu3HH6LOQT3D7I5TzqMKAP00uRnEpPGFusTbHhliLuUbCLOi2StHBaeDJpHZAtuVMl57W1bgTJisYiNZjSgvIDwvmVH2Jh3DV7QEtg8xWrxWogkI_0Sf3c2cQpUDNvPn3bt1XVFfPC1c7_iXlAhZR4c_KBepC8A" 
                  alt="Storefront photo of Sherqul Bobo"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-6 flex flex-col justify-between">
                <div className="bg-brand-cream p-6 rounded-md border border-brand-border/30 flex-1 flex flex-col justify-center">
                  <ShieldCheck className="text-brand-secondary w-9 h-9 mb-4" />
                  <h4 className="font-serif text-lg text-brand-primary mb-1 font-semibold">Sifat kafolati</h4>
                  <p className="font-sans text-sm text-brand-taupe">Do'konimizdagi har bir mahsulot qattiq ekologik va tibbiy nazoratdan o'tkaziladi.</p>
                </div>
                <div className="bg-brand-secondary/10 p-6 rounded-md border border-brand-secondary/20 flex-1 flex flex-col justify-center">
                  <Heart className="text-brand-secondary w-9 h-9 mb-4" />
                  <h4 className="font-serif text-lg text-brand-secondary mb-1 font-semibold">Mijoz sadoqati</h4>
                  <p className="font-sans text-sm text-brand-secondary/80">Sizning ishonchingiz va oilangiz salomatligi bizning eng oliy yutug'imizdir.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-brand-cream" id="testimonials">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
            <div className="text-center md:text-left">
              <span className="font-sans text-xs text-brand-secondary uppercase tracking-widest mb-1 block font-semibold">
                Mijozlarimiz fikri
              </span>
              <h2 className="font-serif text-3xl text-brand-primary font-bold">Sherqul Bobo do'koni haqida</h2>
            </div>
            <button 
              id="btn-open-review"
              onClick={() => setIsReviewOpen(true)}
              className="bg-brand-primary text-white hover:bg-brand-secondary px-6 py-3 rounded-md font-sans text-xs uppercase tracking-widest transition-colors cursor-pointer flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" /> Fikr qoldirish
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div 
                key={rev.id}
                className="p-8 bg-brand-cream border border-brand-border/50 rounded-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-4 text-brand-secondary">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-brand-secondary" />
                    ))}
                  </div>
                  <p className="font-sans text-sm text-brand-primary italic mb-6 leading-relaxed">
                    "{rev.text}"
                  </p>
                </div>
                <p className="font-sans text-xs text-brand-taupe uppercase tracking-widest font-bold">
                  — {rev.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map & Location Section */}
      <section className="py-20 bg-brand-cream-dark border-t border-brand-border/40" id="location">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Map Placeholder Graphic with High Style */}
            <div className="order-2 lg:order-1">
              <div className="aspect-video w-full rounded-md overflow-hidden border border-brand-border shadow-md relative group">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4xRE6Bvjn4CFur3FEa4BzFydZKisxObuwSctVIQ1_V-DLbSK3onQA54gDKjn4m_CvDa6TkUAmHcQE4R20lCZ_2v1oGuymKtvlAQ5QxEX0hs3e91ljTR774a2RsPnwZsgCAA8bBm9pdpLQImZVvFGf9StL-1o-VzrYIQtiEfoxGcEAVAe3LyNDaHPLDQ8iej2W2vSB8BXG6MRZJ7rEZCR8gC8iyOwHd18M6h8Q3XXWOFv1gv_LDZ0V4Q" 
                  alt="Map graphic representing Koson District in Uzbekistan"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-brand-primary/10 transition-colors duration-300 group-hover:bg-transparent" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm border border-brand-border px-3 py-1.5 rounded text-xs font-sans text-brand-primary shadow-sm flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-secondary" /> Qashqadaryo viloyati, Koson tumani
                </div>
              </div>
            </div>

            {/* Address Info Cards */}
            <div className="order-1 lg:order-2 space-y-8">
              <div>
                <span className="font-sans text-xs text-brand-secondary uppercase tracking-widest mb-2 block font-semibold">
                  Bizning Manzil
                </span>
                <h2 className="font-serif text-3xl text-brand-primary mb-6 font-bold">Qayerdamiz?</h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary/5 flex items-center justify-center border border-brand-border/40 shrink-0">
                      <MapPin className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <h4 className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-bold mb-1">Manzil</h4>
                      <p className="font-sans text-sm text-brand-primary">Koson tumani, Nartichuqur MFY, Qashqadaryo viloyati.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary/5 flex items-center justify-center border border-brand-border/40 shrink-0">
                      <Phone className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <h4 className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-bold mb-1">Telefon</h4>
                      <p className="font-sans text-sm text-brand-primary">+998 91 455 43 23</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary/5 flex items-center justify-center border border-brand-border/40 shrink-0">
                      <Clock className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <h4 className="font-sans text-xs text-brand-taupe uppercase tracking-wider font-bold mb-1">Ish Vaqti</h4>
                      <p className="font-sans text-sm text-brand-primary">Har kuni: 07:00 — 22:00</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating message shortcut */}
      <button 
        id="btn-contact-fab"
        onClick={() => setIsContactOpen(true)}
        className="fixed bottom-6 right-6 bg-brand-secondary hover:bg-brand-primary text-white p-4 rounded-full shadow-lg transition-colors cursor-pointer z-40 flex items-center gap-2"
        title="Biz bilan bog'laning"
      >
        <MessageSquare className="w-5 h-5" />
        <span className="text-xs font-semibold uppercase tracking-wider hidden md:inline">Bog'lanish</span>
      </button>

      {/* Contact Modal Dialog */}
      <AnimatePresence>
        {isContactOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-md w-full rounded-md shadow-xl overflow-hidden"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-xl font-bold">Bog'lanish</h3>
                  <p className="text-xs text-brand-border/80">Bizga xabar qoldiring, tez orada aloqaga chiqamiz</p>
                </div>
                <button 
                  onClick={() => setIsContactOpen(false)}
                  className="text-white/80 hover:text-white text-xl font-sans"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={submitContact} className="p-6 space-y-4">
                {contactSuccess ? (
                  <div className="text-center py-6 space-y-3">
                    <div className="w-12 h-12 bg-brand-green/20 rounded-full flex items-center justify-center mx-auto text-brand-green">
                      <Send className="w-6 h-6" />
                    </div>
                    <h4 className="font-serif text-lg text-brand-primary font-bold">Xabaringiz yuborildi!</h4>
                    <p className="font-sans text-sm text-brand-taupe">Tez orada operatorlarimiz siz bilan bog'lanishadi.</p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Ismingiz</label>
                      <input 
                        type="text" 
                        required
                        value={contactForm.name}
                        onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                        placeholder="Azamat"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Telefon raqamingiz</label>
                      <input 
                        type="tel" 
                        required
                        value={contactForm.phone}
                        onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                        placeholder="+998 90 123 45 67"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Xabar matni</label>
                      <textarea 
                        rows={3}
                        value={contactForm.message}
                        onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                        placeholder="Savollaringiz yoki fikringiz..."
                      />
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-brand-secondary text-white hover:bg-brand-primary py-3 rounded text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer"
                    >
                      Xabarni yuborish
                    </button>
                  </>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review Modal Dialog */}
      <AnimatePresence>
        {isReviewOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-cream border border-brand-border max-w-md w-full rounded-md shadow-xl overflow-hidden"
            >
              <div className="bg-brand-primary p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-xl font-bold">Fikr qoldirish</h3>
                  <p className="text-xs text-brand-border/80">Xizmat va mahsulotlarimiz bo'yicha baho bering</p>
                </div>
                <button 
                  onClick={() => setIsReviewOpen(false)}
                  className="text-white/80 hover:text-white text-xl font-sans"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={submitReview} className="p-6 space-y-4">
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Ismingiz</label>
                  <input 
                    type="text" 
                    required
                    value={reviewForm.author}
                    onChange={e => setReviewForm({ ...reviewForm, author: e.target.value })}
                    className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    placeholder="E.g., Dilshod"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Baholash</label>
                  <div className="flex gap-2 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className="text-brand-secondary hover:scale-110 transition-transform"
                      >
                        <Star 
                          className={`w-6 h-6 ${star <= reviewForm.rating ? 'fill-brand-secondary' : 'text-brand-border'}`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-wider text-brand-primary font-bold mb-1">Fikringiz</label>
                  <textarea 
                    rows={4}
                    required
                    value={reviewForm.text}
                    onChange={e => setReviewForm({ ...reviewForm, text: e.target.value })}
                    className="w-full bg-white border border-brand-border rounded px-3 py-2 text-sm focus:outline-brand-secondary"
                    placeholder="Nonlari va go'sht mahsulotlari juda a'lo darajada..."
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-brand-secondary text-white hover:bg-brand-primary py-3 rounded text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer"
                >
                  Fikrni saqlash
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
