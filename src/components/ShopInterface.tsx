/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, UserSessionContext } from '../types';
import { ShoppingBag, Star, Sparkles, Check, Trash2, Plus, Minus, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ShopInterfaceProps {
  products: Product[];
  sessionContext: UserSessionContext;
  onUpdateCart: (newCart: { productId: string; quantity: number }[]) => void;
  onOpenChat: () => void;
  accentColor: string;
}

export const ShopInterface: React.FC<ShopInterfaceProps> = ({
  products,
  sessionContext,
  onUpdateCart,
  onOpenChat,
  accentColor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);
  const [infoModalProduct, setInfoModalProduct] = useState<Product | null>(null);

  // Dynamically extract categories from current database products so it responds to custom JSON uploads seamlessly!
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());

  const getCartTotal = () => {
    return sessionContext.cart.reduce((total, cartItem) => {
      const product = products.find(p => p.id === cartItem.productId);
      return total + (product ? product.price * cartItem.quantity : 0);
    }, 0);
  };

  const cartItemCount = sessionContext.cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (productId: string) => {
    const existing = sessionContext.cart.find(item => item.productId === productId);
    let updated;
    if (existing) {
      updated = sessionContext.cart.map(item =>
        item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updated = [...sessionContext.cart, { productId, quantity: 1 }];
    }
    onUpdateCart(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = sessionContext.cart.filter(item => item.productId !== productId);
    onUpdateCart(updated);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const updated = sessionContext.cart
      .map(item => {
        if (item.productId === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter(item => item.quantity > 0);
    onUpdateCart(updated);
  };

  return (
    <div id="shop-container" className="flex flex-col h-full bg-slate-50 text-slate-800 font-sans">
      {/* Shop Navigation Header with Materials.ru theme */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold tracking-wider text-xl select-none">
            M
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">Materials.ru</h1>
            <p className="text-xs text-slate-500 font-mono tracking-wider">МАГАЗИН САНТЕХНИКИ</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Cart Icon trigger */}
          <button
            id="cart-trigger-btn"
            onClick={() => setShowCartDrawer(true)}
            className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer text-slate-700"
            title="Открыть корзину"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white animate-pulse">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero promo banner updated for sanitization plumbing style */}
      <section className="bg-slate-900 text-white mx-6 mt-6 rounded-2xl overflow-hidden p-8 relative flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
        <div className="space-y-3 z-10 max-w-xl">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-400/15 px-3 py-1 rounded-full border border-blue-400/30">
            Официальный Дилер
          </span>
          <h2 className="text-3xl font-bold tracking-tight font-sans">Подберите премиум сантехнику IDDIS и GROHE</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Посоветуйтесь с нашим ИИ чат-консультантом для подбора смесителей, душевых систем, сертифицированных унитазов и раковин под ваши размеры, дизайн и бюджет.
          </p>
          <div className="pt-2">
            <button
              onClick={onOpenChat}
              className="text-xs font-semibold px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors flex items-center gap-2 cursor-pointer text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Проконсультироваться с ИИ
            </button>
          </div>
        </div>
        <div className="relative w-48 h-32 hidden md:block">
          <img
            src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=250"
            alt="Materials Сантехника"
            referrerPolicy="no-referrer"
            className="rounded-xl object-cover hover:scale-105 transition-transform duration-300 h-full w-full shadow-lg"
          />
        </div>
      </section>

      {/* Categories Bar & Grid filtering */}
      <section className="px-6 py-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-semibold px-3.5 py-1.8 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                }`}
              >
                {cat === 'All' ? 'Все категории' : cat}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Найдено товаров: {filteredProducts.length}
          </span>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 flex-1">
          {filteredProducts.map((product) => {
            const inCart = sessionContext.cart.find(c => c.productId === product.id);
            const isOutOfStock = product.stock <= 0;

            return (
              <article
                key={product.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full relative"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden group">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 flex items-center gap-1 shadow-sm">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {product.rating.toFixed(1)}
                  </div>
                  <span className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-mono py-0.5 px-2.5 rounded-full uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-slate-900 text-sm leading-snug hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-col space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-base font-extrabold text-slate-900">
                        {product.price.toLocaleString('ru-RU')} ₽
                      </span>
                      <span className={`text-[11px] font-mono ${
                        isOutOfStock 
                          ? 'text-red-500 font-bold' 
                          : product.stock < 10 
                          ? 'text-amber-600' 
                          : 'text-emerald-600'
                      }`}>
                        {isOutOfStock ? 'Нет в наличии' : `На складе: ${product.stock} шт`}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setInfoModalProduct(product)}
                        className="p-2.5 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                        title="Подробнее о товаре"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        disabled={isOutOfStock}
                        className={`flex-1 font-semibold text-xs py-2.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isOutOfStock
                            ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                            : inCart
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950'
                        }`}
                      >
                        {inCart ? (
                          <>
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            В корзине ({inCart.quantity})
                          </>
                        ) : (
                          'Купить'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cart Drawer Slide-out overlay */}
      <AnimatePresence>
        {showCartDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCartDrawer(false)}
              className="fixed inset-0 bg-black z-30 pointer-events-auto"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-40 flex flex-col border-l border-slate-200 pointer-events-auto"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-slate-900" />
                  <h3 className="font-bold text-slate-900 text-lg">Корзина покупок</h3>
                </div>
                <button
                  onClick={() => setShowCartDrawer(false)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer text-xs font-bold font-mono"
                >
                  ЗАКРЫТЬ
                </button>
              </div>

              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {sessionContext.cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                    <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                      <ShoppingBag className="h-7 w-7 text-slate-400" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-800">Корзина пуста</p>
                      <p className="text-slate-400 text-xs">Добавьте смесители или душевые системы из каталога Materials.</p>
                    </div>
                  </div>
                ) : (
                  sessionContext.cart.map((cartItem) => {
                    const product = products.find(p => p.id === cartItem.productId);
                    if (!product) return null;

                    return (
                      <div key={cartItem.productId} className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <img
                             src={product.image}
                             alt={product.name}
                             referrerPolicy="no-referrer"
                             className="w-12 h-12 object-cover rounded-lg bg-slate-50 border border-slate-100 flex-shrink-0"
                          />
                          <div className="min-w-0 space-y-1">
                            <p className="font-bold text-slate-800 text-sm truncate leading-tight">{product.name}</p>
                            <p className="text-xs text-slate-500 font-bold">{product.price.toLocaleString('ru-RU')} ₽</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                            <button
                              onClick={() => handleUpdateQuantity(cartItem.productId, -1)}
                              className="p-1 hover:bg-white text-slate-500 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-bold w-6 text-center text-slate-800">
                              {cartItem.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(cartItem.productId, 1)}
                              className="p-1 hover:bg-white text-slate-500 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemoveFromCart(cartItem.productId)}
                            className="p-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                            title="Удалить"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-slate-600">Итого к оплате:</span>
                  <span className="text-xl font-black text-slate-900">
                    {getCartTotal().toLocaleString('ru-RU')} ₽
                  </span>
                </div>
                <button
                  disabled={sessionContext.cart.length === 0}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed font-semibold text-xs py-3 rounded-xl transition-all shadow-sm cursor-pointer text-white text-center"
                  onClick={() => {
                    alert("Это интерактивный симулятор. Покупатель может спросить чат-консультанта: 'Какая цена товаров в моей корзине?' или 'Что лежит в моей корзине?' и бот поймет контекст сессии!");
                  }}
                >
                  Оформить заказ
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Product info Modal */}
      <AnimatePresence>
        {infoModalProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setInfoModalProduct(null)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-2xl z-55 overflow-hidden border border-slate-100 p-6 flex flex-col space-y-5 pointer-events-auto"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full uppercase tracking-widest font-bold">
                  {infoModalProduct.category}
                </span>
                <button
                  onClick={() => setInfoModalProduct(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs font-mono cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex gap-5 flex-col sm:flex-row">
                <img
                  src={infoModalProduct.image}
                  alt={infoModalProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-44 h-40 object-cover rounded-xl bg-slate-50 border border-slate-100"
                />
                <div className="flex-1 space-y-3">
                  <h4 className="font-extrabold text-slate-900 text-base leading-tight">
                    {infoModalProduct.name}
                  </h4>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-slate-800">{infoModalProduct.rating.toFixed(1)}</span>
                    <span className="text-xs text-slate-400">/ 5.0 из отзывов</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {infoModalProduct.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400">Стоимость</p>
                  <p className="text-xl font-bold text-slate-900">{infoModalProduct.price.toLocaleString('ru-RU')} ₽</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      handleAddToCart(infoModalProduct.id);
                      setInfoModalProduct(null);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    В корзину
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
