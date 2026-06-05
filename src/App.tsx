/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Product, FAQItem, WidgetCustomization, UserSessionContext } from './types';
import { 
  DEFAULT_PRODUCTS, 
  DEFAULT_FAQS, 
  DEFAULT_WIDGET_CONFIG, 
  INITIAL_SESSION 
} from './data';
import { ShopInterface } from './components/ShopInterface';
import { AdminPanel } from './components/AdminPanel';
import { ChatWidget } from './components/ChatWidget';
import { Sparkles, Eye, Code, ShoppingBag } from 'lucide-react';

export default function App() {
  // Main states
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [faqs, setFaqs] = useState<FAQItem[]>(DEFAULT_FAQS);
  const [widgetConfig, setWidgetConfig] = useState<WidgetCustomization>(DEFAULT_WIDGET_CONFIG);
  const [sessionContext, setSessionContext] = useState<UserSessionContext>(INITIAL_SESSION);
  
  // Widget open state - let's default it to open so the user is immediately greeted!
  const [isChatOpen, setIsChatOpen] = useState<boolean>(true);
  const [openaiConnected, setOpenaiConnected] = useState<boolean>(false);
  const [geminiConnected, setGeminiConnected] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<string>("None (Simulation)");

  // Check backend server connection and API Key status on launch
  const checkServerHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setOpenaiConnected(!!data.openaiConfigured);
        setGeminiConnected(!!data.geminiConfigured);
        setActiveProvider(data.activeProvider || "None (Simulation)");
      }
    } catch (e) {
      console.warn("Could not reach Express api/health endpoint.", e);
    }
  };

  useEffect(() => {
    checkServerHealth();
  }, []);

  // Update Shopping Cart callback
  const handleUpdateCart = (newCart: { productId: string; quantity: number }[]) => {
    setSessionContext(prev => ({
      ...prev,
      cart: newCart
    }));
  };

  // Add single item helper for inline product recommendations in the chat thread
  const handleAddToCart = (productId: string) => {
    const existing = sessionContext.cart.find(c => c.productId === productId);
    let updated;
    if (existing) {
      updated = sessionContext.cart.map(c => 
        c.productId === productId ? { ...c, quantity: c.quantity + 1 } : c
      );
    } else {
      updated = [...sessionContext.cart, { productId, quantity: 1 }];
    }
    handleUpdateCart(updated);
  };

  // Reset simulation memory state
  const handleResetSession = () => {
    setSessionContext(INITIAL_SESSION);
    // Reload page or force re-render if they want to clear chat messages
    window.location.reload();
  };

  return (
    <div id="app-root-shell" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-white">
      {/* Top Universal Navbar & Credits */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-blue-400" />
          <span className="text-xs font-mono font-bold tracking-widest text-slate-300 uppercase">
            Materials.ru AI Integration Sandbox
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-emerald-400" />
            <span>Демонстрация виджета</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5">
            <Code className="h-3.5 w-3.5 text-blue-400" />
            <span>Сервер: Порт 3000</span>
          </div>
        </div>
      </div>

      {/* Main split dashboard view */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        
        {/* Left half: Aura Luxe E-commerce storefront simulator */}
        <section className="flex-1 lg:w-3/5 h-full overflow-y-auto no-scrollbar relative min-h-[400px]">
          <ShopInterface 
            products={products}
            sessionContext={sessionContext}
            onUpdateCart={handleUpdateCart}
            onOpenChat={() => setIsChatOpen(true)}
            accentColor={widgetConfig.accentColor}
          />
        </section>

        {/* Right half: Backoffice Admin Console for Chatbot and Storage */}
        <section className="w-full lg:w-2/5 h-full min-h-[400px] border-t lg:border-t-0 border-slate-850">
          <AdminPanel 
            products={products}
            faqs={faqs}
            widgetConfig={widgetConfig}
            sessionContext={sessionContext}
            onUpdateProducts={setProducts}
            onUpdateFaqs={setFaqs}
            onUpdateWidgetConfig={setWidgetConfig}
            onUpdateSessionContext={setSessionContext}
            onResetSession={handleResetSession}
            openaiConnected={openaiConnected}
            geminiConnected={geminiConnected}
            activeProvider={activeProvider}
            onCheckHealth={checkServerHealth}
          />
        </section>

      </main>

      {/* Custom chat-consulting overlay widget */}
      <ChatWidget 
        products={products}
        faqs={faqs}
        widgetConfig={widgetConfig}
        sessionContext={sessionContext}
        onUpdateSessionContext={setSessionContext}
        onAddToCart={handleAddToCart}
        isOpen={isChatOpen}
        onToggleOpen={() => setIsChatOpen(!isChatOpen)}
      />
    </div>
  );
}
