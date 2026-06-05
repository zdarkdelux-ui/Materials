/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Product, FAQItem, WidgetCustomization, UserSessionContext } from '../types';
import { 
  Settings, 
  Database, 
  MessageSquare, 
  Users, 
  Key, 
  RefreshCw, 
  Plus, 
  Trash2, 
  Check, 
  ShieldCheck, 
  Activity, 
  UserPlus,
  Upload,
  Download,
  Cpu,
  HelpCircle
} from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  faqs: FAQItem[];
  widgetConfig: WidgetCustomization;
  sessionContext: UserSessionContext;
  onUpdateProducts: (updatedProducts: Product[]) => void;
  onUpdateFaqs: (updatedFaqs: FAQItem[]) => void;
  onUpdateWidgetConfig: (updatedConfig: WidgetCustomization) => void;
  onUpdateSessionContext: (updatedSession: UserSessionContext) => void;
  onResetSession: () => void;
  openaiConnected: boolean;
  geminiConnected: boolean;
  activeProvider: string;
  onCheckHealth: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  faqs,
  widgetConfig,
  sessionContext,
  onUpdateProducts,
  onUpdateFaqs,
  onUpdateWidgetConfig,
  onUpdateSessionContext,
  onResetSession,
  openaiConnected,
  geminiConnected,
  activeProvider,
  onCheckHealth,
}) => {
  const [activeTab, setActiveTab] = useState<'bot' | 'memory' | 'database' | 'faqs'>('bot');
  const [leads, setLeads] = useState<any[]>([]);

  // Fetch submitted leads from backend
  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/leads');
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
      }
    } catch (e) {
      console.warn("Could not fetch leads from server:", e);
    }
  };

  React.useEffect(() => {
    fetchLeads();
    const timer = setInterval(fetchLeads, 4000);
    return () => clearInterval(timer);
  }, []);

  // FAQ states
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  // Editing structures
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [editFaqAnswer, setEditFaqAnswer] = useState('');

  const productInputRef = useRef<HTMLInputElement>(null);
  const faqInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Template Downloader
  const downloadTemplate = (type: 'products' | 'faqs') => {
    let content = "";
    let filename = "";
    if (type === 'products') {
      content = JSON.stringify([
        {
          id: "custom-essence-shampoo",
          name: "Восстанавливающий шампунь Auraluxe Essence",
          category: "Haircare",
          price: 125.00,
          description: "Премиальный бессульфатный натуральный шампунь с экстрактом белого трюфеля и ионов золота для глубокого питания волос.",
          rating: 4.9,
          image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=400&q=80",
          stock: 12,
          tags: ["шампунь", "золото", "питание", "элитный уход"]
        }
      ], null, 2);
      filename = "products_template.json";
    } else {
      content = JSON.stringify([
        {
          id: "custom-faq-store-address",
          question: "Где находится ваш шоурум?",
          answer: "Наш флагманский бутик и спа-салон Aura Luxe расположены на Патриарших прудах в Москве по адресу: Малый Козихинский пер., 12. Мы открыты ежедневно с 10:00 до 22:00."
        }
      ], null, 2);
      filename = "faqs_template.json";
    }

    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Product JSON Upload
  const handleProductJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          const mappedProducts = parsed.map((p: any, idx: number) => {
            const isMaterialsFormat = !!(p.title || p.code);
            if (isMaterialsFormat) {
              const id = p.code ? String(p.code) : `p_${idx}_${Date.now()}`;
              const name = p.title || `Товар ${id}`;
              const category = p.subcategory || p.category || "Сантехника";
              const price = typeof p.price === 'number' ? p.price : parseFloat(p.price) || 0;
              const description = p.full_description || 
                (p.properties && Array.isArray(p.properties) 
                  ? p.properties.map((prop: any) => `${prop.name}: ${prop.value}`).join('; ')
                  : name);
              const rating = 4.5 + (Math.random() * 0.5);
              const image = p.photos && p.photos.length > 0 
                ? p.photos[0] 
                : "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80";
              const stock = p.availability === "В наличии" ? 15 : 0;
              const tags = [p.brand?.toLowerCase(), p.subcategory?.toLowerCase()].filter(Boolean) as string[];

              return { id, name, category, price, description, rating, image, stock, tags };
            } else {
              return {
                id: p.id || `p_${idx}_${Date.now()}`,
                name: p.name || "Без названия",
                category: p.category || "Сантехника",
                price: typeof p.price === 'number' ? p.price : 0,
                description: p.description || "",
                rating: typeof p.rating === 'number' ? p.rating : 5,
                image: p.image || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80",
                stock: typeof p.stock === 'number' ? p.stock : 10,
                tags: p.tags || []
              };
            }
          });

          const isValid = mappedProducts.every(p => p.id && p.name && typeof p.price === 'number');
          if (isValid) {
            onUpdateProducts(mappedProducts);
            alert(`Успешно импортировано товаров: ${mappedProducts.length}!`);
          } else {
            setUploadError("Неверный формат JSON. Убедитесь, что каждый товар содержит корректное название/код и числовую цену.");
          }
        } else {
          setUploadError("Файл должен быть JSON массивом товаров.");
        }
      } catch (err) {
        setUploadError("Ошибка разбора JSON. Пожалуйста, проверьте синтаксис файла.");
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = ''; // Reset input
  };

  // FAQ JSON Upload
  const handleFaqJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          const isValid = parsed.every(f => f.question && f.answer);
          if (isValid) {
            onUpdateFaqs(parsed);
            alert(`Успешно импортировано ответов FAQ: ${parsed.length}!`);
          } else {
            setUploadError("Неверный формат JSON. Каждый элемент должен содержать 'question' и 'answer'. Скачайте шаблон для примера.");
          }
        } else {
          setUploadError("Файл должен быть JSON массивом вопросов-ответов.");
        }
      } catch (err) {
        setUploadError("Ошибка разбора JSON. Пожалуйста, проверьте синтаксис файла.");
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = ''; // Reset input
  };

  // Handle inventory variations
  const handlePriceChange = (productId: string, newPrice: number) => {
    const updated = products.map(p => p.id === productId ? { ...p, price: Math.max(1, newPrice) } : p);
    onUpdateProducts(updated);
  };

  const handleStockChange = (productId: string, newStock: number) => {
    const updated = products.map(p => p.id === productId ? { ...p, stock: Math.max(0, newStock) } : p);
    onUpdateProducts(updated);
  };

  // Keep widget values synchronized
  const handleConfigChange = (key: keyof WidgetCustomization, value: string) => {
    onUpdateWidgetConfig({
      ...widgetConfig,
      [key]: value
    });
  };

  // FAQ interactions
  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;

    const newItem: FAQItem = {
      id: `custom-faq-${Date.now()}`,
      question: newQuestion,
      answer: newAnswer
    };

    onUpdateFaqs([...faqs, newItem]);
    setNewQuestion('');
    setNewAnswer('');
  };

  const handleDeleteFaq = (id: string) => {
    onUpdateFaqs(faqs.filter(f => f.id !== id));
  };

  const handleUpdateFaqAnswer = (id: string) => {
    onUpdateFaqs(faqs.map(f => f.id === id ? { ...f, answer: editFaqAnswer } : f));
    setEditingFaqId(null);
    setEditFaqAnswer('');
  };

  // Custom simulation event generators for the Admin Console
  const simulateOrderShipped = () => {
    onUpdateSessionContext({
      ...sessionContext,
      orderStatus: {
        orderId: "ORD-9842-AX",
        status: "Out for Delivery",
        items: ["Nova Compact Mechanical Keyboard"],
        date: "2026-06-03"
      },
      summary: sessionContext.summary + " [Симуляция: Статус заказа ORD-9842-AX обновлен на 'Доставляется сегодня курьером']"
    });
  };

  return (
    <div id="admin-panel-container" className="h-full bg-slate-900 text-slate-100 flex flex-col font-sans select-none border-l border-slate-800">
      {/* Header bar */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
          <h2 className="font-mono text-sm tracking-wider uppercase font-semibold text-slate-300">
            ПАНЕЛЬ УПРАВЛЕНИЯ ЧАТ-БОТОМ
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onCheckHealth} 
            className="p-1 px-2.5 rounded-md hover:bg-slate-800/80 transition-colors text-[11px] font-mono border border-slate-800 flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-white"
            title="Проверить состояние подключения к серверу и ИИ-провайдерам"
          >
            <RefreshCw className="h-2.5 w-2.5 text-blue-400" />
            Проверить сервер
          </button>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono">
            <Cpu className="h-3.5 w-3.5 text-blue-450 text-blue-400" />
            <span className="text-slate-300 uppercase font-bold">{activeProvider}</span>
          </div>
        </div>
      </div>

      {/* API Key Banner Indicator */}
      {!openaiConnected && !geminiConnected && (
        <div className="px-5 py-3.5 bg-red-950/45 border-b border-red-900/40 text-red-300 flex items-start gap-3">
          <Key className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-400 animate-pulse" />
          <div className="text-xs space-y-1">
            <p className="font-bold">Ключ OpenAI или Gemini не обнаружен</p>
            <p className="text-red-400/85 leading-relaxed">
              Вы хотите подключить ИИ через <span className="font-bold text-white">OpenAI</span>? Пожалуйста, добавьте секретную переменную <span className="font-bold font-mono text-white">OPENAI_API_KEY</span> в панели <span className="font-bold">Settings &gt; Secrets</span> (круглая шестеренка/кнопка в углу экрана). Бот автоматически переключится на OpenAI модель <span className="font-bold">gpt-4o-mini</span>.
            </p>
          </div>
        </div>
      )}

      {openaiConnected && (
        <div className="px-5 py-2.5 bg-emerald-950/45 border-b border-emerald-900/40 text-emerald-300 flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 flex-shrink-0 text-emerald-400" />
          <div className="text-xs font-mono">
            <span className="text-emerald-200 font-bold">OpenAI подключен!</span> ИИ работает на модели <span className="underline">gpt-4o-mini</span>.
          </div>
        </div>
      )}

      {!openaiConnected && geminiConnected && (
        <div className="px-5 py-2.5 bg-blue-950/45 border-b border-blue-900/40 text-blue-300 flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 flex-shrink-0 text-blue-400" />
          <div className="text-xs font-mono">
            Работает резервный провайдер <span className="font-bold">Gemini</span>. Добавьте <span className="font-bold font-mono text-white">OPENAI_API_KEY</span> для переключения на OpenAI.
          </div>
        </div>
      )}

      {/* Tabs list */}
      <nav className="flex border-b border-slate-800 bg-slate-950/60 overflow-x-auto text-[11px] font-mono uppercase tracking-wider text-slate-400">
        <button
          onClick={() => setActiveTab('bot')}
          className={`flex-1 py-3 px-4 text-center border-b-2 font-medium transition-all cursor-pointer min-w-28 flex items-center justify-center gap-1.5 ${
            activeTab === 'bot' ? 'border-blue-500 text-white bg-slate-800/20' : 'border-transparent hover:text-slate-200 hover:bg-slate-800/10'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          Виджет
        </button>
        <button
          onClick={() => setActiveTab('memory')}
          className={`flex-1 py-3 px-4 text-center border-b-2 font-medium transition-all cursor-pointer min-w-28 flex items-center justify-center gap-1.5 ${
            activeTab === 'memory' ? 'border-blue-500 text-white bg-slate-800/20' : 'border-transparent hover:text-slate-200 hover:bg-slate-800/10'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Память
        </button>
        <button
          onClick={() => setActiveTab('database')}
          className={`flex-1 py-3 px-4 text-center border-b-2 font-medium transition-all cursor-pointer min-w-28 flex items-center justify-center gap-1.5 ${
            activeTab === 'database' ? 'border-blue-500 text-white bg-slate-800/20' : 'border-transparent hover:text-slate-200 hover:bg-slate-800/10'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          Каталог
        </button>
        <button
          onClick={() => setActiveTab('faqs')}
          className={`flex-1 py-3 px-4 text-center border-b-2 font-medium transition-all cursor-pointer min-w-28 flex items-center justify-center gap-1.5 ${
            activeTab === 'faqs' ? 'border-blue-500 text-white bg-slate-800/20' : 'border-transparent hover:text-slate-200 hover:bg-slate-800/10'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          FAQ
        </button>
      </nav>

      {/* Tabs Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'bot' && (
          <section className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-200">Кастомизация Виджета</h3>
              <p className="text-slate-400 text-xs">Настройки внешнего вида на сайте клиента.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 tracking-wider uppercase">Имя Ассистента</label>
                <input
                  type="text"
                  value={widgetConfig.botName}
                  onChange={(e) => handleConfigChange('botName', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3.5 text-sm text-slate-100 focus:outline-hidden focus:border-blue-500 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 tracking-wider uppercase">Приветствие</label>
                <textarea
                  rows={4}
                  value={widgetConfig.welcomeMessage}
                  onChange={(e) => handleConfigChange('welcomeMessage', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3.5 text-sm text-slate-100 focus:outline-hidden focus:border-blue-500 leading-relaxed font-normal"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase">Основной Цвет</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={widgetConfig.primaryColor}
                      onChange={(e) => handleConfigChange('primaryColor', e.target.value)}
                      className="w-10 h-8 bg-transparent border-0 rounded-sm cursor-pointer p-0"
                    />
                    <span className="text-xs font-mono text-slate-300 uppercase">{widgetConfig.primaryColor}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase">Акцентный Цвет</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={widgetConfig.accentColor}
                      onChange={(e) => handleConfigChange('accentColor', e.target.value)}
                      className="w-10 h-8 bg-transparent border-0 rounded-sm cursor-pointer p-0"
                    />
                    <span className="text-xs font-mono text-slate-300 uppercase">{widgetConfig.accentColor}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3.5">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                Интеграция на сайт
              </h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                Для установки виджета на реальный интернет-магазин, скопируйте скрипт и вставьте его перед закрывающим тегом <code className="bg-slate-900 border border-slate-850 px-1 py-0.5 rounded text-slate-200">&lt;/body&gt;</code>.
              </p>
              <pre className="p-2 w-full bg-slate-950 border border-slate-850 rounded-md text-[10px] text-slate-400 font-mono overflow-x-auto select-all leading-relaxed">
{`<!-- AuraLuxe AI Bot Widget -->
<script 
  src="${window.location.origin}/widget.js" 
  id="auraluxe-bot-script"
  data-bot-name="${widgetConfig.botName}"
  async>
</script>`}
              </pre>
            </div>
          </section>
        )}

        {activeTab === 'memory' && (
          <section className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-200">Память и Данные Сессии</h3>
              <p className="text-slate-400 text-xs">Информация, которой обладает бот в текущем диалоге.</p>
            </div>

            {/* Profile context summary box */}
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">Память (Краткое резюме)</span>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Динамический портрет</span>
                </div>
                <p className="text-xs text-slate-300 font-normal leading-relaxed italic bg-slate-900/60 p-3 rounded-lg border border-slate-850">
                  {sessionContext.summary || "Память еще пуста. Начните диалог с консультантом, расскажите о своих задачах и предпочтениях, и он занесет эти факты сюда!"}
                </p>
                <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1.5">
                  <span>Обновляется динамически ИИ после каждого сообщения.</span>
                </div>
              </div>

              {/* Client Info status */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-pink-400 uppercase tracking-wider">Извлеченные Переменные</span>
                  <span className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">Статус</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Имя покупателя:</span>
                    <span className="font-bold text-slate-200 font-mono">
                      {sessionContext.userName || "Ещё не представился"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Корзина (позиций):</span>
                    <span className="font-bold text-slate-200 font-mono">
                      {sessionContext.cart.reduce((s,i) => s + i.quantity, 0)} шт
                    </span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-slate-400">Активный заказ:</span>
                    <span className="text-right">
                      {sessionContext.orderStatus ? (
                        <span className="block font-mono text-[11px] font-semibold text-slate-200">
                          {sessionContext.orderStatus.orderId} ({sessionContext.orderStatus.status === 'Shipped' ? 'Отправлен' : 'Доставляется'})
                        </span>
                      ) : (
                        <span className="text-slate-500">Нет активных заказов</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Event trigger simulator quickies */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Симуляция Действий Магазина</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={simulateOrderShipped}
                    disabled={!sessionContext.orderStatus}
                    className="py-2.5 px-3 rounded-lg bg-indigo-950/70 text-indigo-300 hover:bg-indigo-900 border border-indigo-900/40 text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-center"
                  >
                    Изменить доставку
                  </button>
                  <button
                    onClick={onResetSession}
                    className="py-2.5 px-3 rounded-lg bg-pink-950/70 text-pink-300 hover:bg-pink-900 border border-pink-900/40 text-xs font-bold transition-all cursor-pointer text-center"
                  >
                    Сбросить Память
                  </button>
                </div>
              </div>

              {/* Submitted Leads section */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3.5 mt-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    Полученные Лиды (&quot;Заявки&quot;)
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{leads.length} Заявок</span>
                </div>

                {leads.length === 0 ? (
                  <div className="py-6 text-center">
                    <p className="text-xs text-slate-500 italic">С сайта Materials.ru пока не отправлено ни одной заявки.</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-1">Отправьте имя и телефон в чате, выбрав быстрый ответ &quot;Связаться с менеджером&quot;, чтобы протестировать!</p>
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-[250px] overflow-y-auto pr-1">
                    {leads.map((l: any, i: number) => (
                      <div key={l.id || i} className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-1.5 leading-normal">
                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                          <span className="font-bold text-slate-300">#{leads.length - i} Лид</span>
                          <span>{l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : 'Сейчас'}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] border-t border-slate-800/50 pt-1.5">
                          <div><span className="text-slate-400">Имя:</span> <strong className="text-slate-200">{l.name}</strong></div>
                          <div><span className="text-slate-400">Телефон:</span> <strong className="text-teal-400 font-mono">{l.phone}</strong></div>
                          {l.email && <div className="col-span-2"><span className="text-slate-400">Email:</span> <span className="text-slate-300 font-mono">{l.email}</span></div>}
                          {l.comment && <div className="col-span-2 text-slate-400 text-[11.5px] mt-1 bg-slate-950 p-1.5 rounded border border-slate-850">
                            <span className="text-slate-400 text-[10px] font-mono block uppercase">Комментарий / Контекст:</span>
                            {l.comment}
                          </div>}
                          {l.page_url && <div className="col-span-2 text-[10px] font-mono text-slate-400 mt-1 truncate">
                            Страница: <span className="text-blue-400">{l.page_url}</span>
                          </div>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'database' && (
          <section className="space-y-5">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-200">База Данных Товаров</h3>
              <p className="text-slate-400 text-xs">Корректируйте цены и наличие на складе. Бот сразу узнает об изменениях!</p>
            </div>

            {/* JSON Upload section */}
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                <Upload className="h-3.5 w-3.5 text-blue-400" />
                Импорт товаров через JSON
              </h4>
              <p className="text-[11.5px] text-slate-400 leading-normal">
                Загрузите файл товаров JSON, чтобы обновить каталог. Вы также можете изменить исходный список постоянных товаров по умолчанию в файле <code className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800 text-slate-200">/src/data.ts</code> на сервере.
              </p>
              
              {uploadError && (
                <div className="p-2.5 rounded bg-red-950/40 border border-red-900/30 text-red-400 text-[11px] leading-relaxed">
                  {uploadError}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => productInputRef.current?.click()}
                  className="flex-1 py-2 px-3 border border-slate-700 bg-slate-900 rounded-lg hover:bg-slate-800 text-xs font-semibold cursor-pointer text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="h-3.5 w-3.5 text-blue-400" />
                  Выбрать JSON товары
                </button>
                <button
                  type="button"
                  onClick={() => downloadTemplate('products')}
                  className="py-2 px-3 border border-slate-800 bg-slate-900/45 rounded-lg hover:bg-slate-800 text-xs text-slate-400 hover:text-white cursor-pointer flex items-center tracking-wide font-mono transition-colors"
                  title="Скачать пример JSON шаблона"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>

              <input
                ref={productInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleProductJsonUpload}
              />
            </div>

            <div className="space-y-3.5">
              {products.map((product) => (
                <div key={product.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-200 text-xs">{product.name}</p>
                      <p className="text-[10px] font-mono text-slate-500">ID: {product.id}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 tracking-wide uppercase px-2 py-0.5 border border-slate-800 rounded bg-slate-900">
                      {product.category}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase">Цена (USD)</label>
                      <input
                        type="number"
                        step="1"
                        value={product.price}
                        onChange={(e) => handlePriceChange(product.id, parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 focus:outline-hidden font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase">На складе (шт)</label>
                      <input
                        type="number"
                        value={product.stock}
                        onChange={(e) => handleStockChange(product.id, parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 focus:outline-hidden font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'faqs' && (
          <section className="space-y-5">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-200">Справочник Частых Вопросов (FAQ)</h3>
              <p className="text-slate-400 text-xs">Правила работы интернет-магазина, которыми руководствуется бот.</p>
            </div>

            {/* JSON Upload section */}
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                <Upload className="h-3.5 w-3.5 text-blue-400" />
                Импорт FAQ через JSON
              </h4>
              <p className="text-[11.5px] text-slate-400 leading-normal">
                Загрузите файл вопросов и ответов в формате JSON. Вы можете также переписать постоянные ответы по умолчанию в файле <code className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800 text-slate-200">/src/data.ts</code> на диске.
              </p>
              
              {uploadError && (
                <div className="p-2.5 rounded bg-red-950/40 border border-red-900/30 text-red-400 text-[11px] leading-relaxed">
                  {uploadError}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => faqInputRef.current?.click()}
                  className="flex-1 py-2 px-3 border border-slate-700 bg-slate-900 rounded-lg hover:bg-slate-800 text-xs font-semibold cursor-pointer text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="h-3.5 w-3.5 text-blue-400" />
                  Выбрать JSON FAQ
                </button>
                <button
                  type="button"
                  onClick={() => downloadTemplate('faqs')}
                  className="py-2 px-3 border border-slate-800 bg-slate-900/45 rounded-lg hover:bg-slate-800 text-xs text-slate-400 hover:text-white cursor-pointer flex items-center tracking-wide font-mono transition-colors"
                  title="Скачать пример JSON шаблона"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>

              <input
                ref={faqInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFaqJsonUpload}
              />
            </div>

            {/* List existing faqs */}
            <div className="space-y-3 pb-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2 relative group">
                  <div className="flex justify-between items-start gap-4 pr-6">
                    <p className="font-bold text-slate-200 text-xs leading-snug">{faq.question}</p>
                    <button
                      onClick={() => handleDeleteFaq(faq.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors absolute top-3.5 right-3.5 cursor-pointer"
                      title="Удалить вопрос"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  
                  {editingFaqId === faq.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={3}
                        value={editFaqAnswer}
                        onChange={(e) => setEditFaqAnswer(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-hidden leading-relaxed"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateFaqAnswer(faq.id)}
                          className="bg-slate-200 text-slate-900 text-[10px] font-bold px-3 py-1 rounded hover:bg-white cursor-pointer"
                        >
                          Сохранить
                        </button>
                        <button
                          onClick={() => setEditingFaqId(null)}
                          className="text-slate-400 text-[10px] px-2 py-1 cursor-pointer"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p 
                      onClick={() => {
                        setEditingFaqId(faq.id);
                        setEditFaqAnswer(faq.answer);
                      }}
                      className="text-slate-400 text-xs leading-relaxed cursor-pointer hover:bg-slate-900 hover:text-white p-1.5 -m-1.5 rounded-md transition-colors"
                      title="Нажмите для редактирования ответа"
                    >
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Create new FAQ */}
            <form onSubmit={handleAddFaq} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3.5 border-dashed border-slate-705">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5 text-blue-400" />
                Новое правило FAQ
              </p>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Задать вопрос..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-hidden"
                />
                <textarea
                  rows={2}
                  placeholder="Ответ ассистента..."
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-hidden leading-relaxed"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer text-white text-center"
              >
                Сохранить в базу
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};
