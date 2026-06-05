/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Product, ChatMessage, UserSessionContext, WidgetCustomization } from '../types';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Check, 
  AlertCircle,
  Trash2,
  User,
  Phone,
  Mail,
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatWidgetProps {
  products: Product[];
  faqs: any[];
  widgetConfig: WidgetCustomization;
  sessionContext: UserSessionContext;
  onUpdateSessionContext: (updatedContext: UserSessionContext) => void;
  onAddToCart: (productId: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({
  products,
  faqs,
  widgetConfig,
  sessionContext,
  onUpdateSessionContext,
  onAddToCart,
  isOpen,
  onToggleOpen,
}) => {
  // Analytical Event Logger (Section 21)
  const logWidgetEvent = (eventName: string, data?: any) => {
    console.log(`%c[Chat Analytics: ${eventName}]`, 'color: #1f6feb; font-weight: bold;', data || '');
  };

  // Generate unique session_id securely in localStorage (Section 10)
  const getSessionId = () => {
    let sid = localStorage.getItem('materials_session_id');
    if (!sid) {
      sid = `session_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('materials_session_id', sid);
    }
    return sid;
  };
  const sessionId = getSessionId();

  // Load chat history from localStorage on startup (Section 10)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const persisted = localStorage.getItem('materials_chat_history');
      if (persisted) {
        return JSON.parse(persisted);
      }
    } catch (e) {
      console.warn("Failed to retrieve materials_chat_history, defaulting:", e);
    }
    return [
      {
        id: 'welcome',
        sender: 'bot',
        text: "Здравствуйте! Я помогу подобрать товары для ремонта и сантехники на Materials.ru. Напишите, что вы ищете: смеситель, душевую систему, раковину, ванну, унитаз, мебель для ванной или другой товар.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Default Quick replies from Section 5.1
  const defaultSuggestions = [
    "Подобрать смеситель",
    "Нужна душевая система",
    "Подобрать раковину",
    "Узнать наличие товара",
    "Связаться с менеджером"
  ];

  const [suggestions, setSuggestions] = useState<string[]>(defaultSuggestions);

  // Lead capture collection overlay states (Section 9)
  const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadComment, setLeadComment] = useState('');
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSuccess, setLeadSuccess] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on messages modification
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isLeadFormOpen]);

  // Persist chat history to localStorage dynamically (Section 10)
  useEffect(() => {
    localStorage.setItem('materials_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Log opening and closing analytical events
  useEffect(() => {
    if (isOpen) {
      logWidgetEvent('chat_opened');
    } else {
      logWidgetEvent('chat_closed');
    }
  }, [isOpen]);

  // Handle Clear History functionality (Section 10)
  const handleClearHistory = () => {
    if (window.confirm("Очистить историю диалога?")) {
      const defaultState: ChatMessage = {
        id: 'welcome',
        sender: 'bot',
        text: "Здравствуйте! Я помогу подобрать товары для ремонта и сантехники на Materials.ru. Напишите, что вы ищете: смеситель, душевую систему, раковину, ванну, унитаз, мебель для ванной или другой товар.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([defaultState]);
      setSuggestions(defaultSuggestions);
      setIsLeadFormOpen(false);
      logWidgetEvent('chat_cleared');
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Safety checks / Limit user inputs length to 1000 chars (Section 19)
    const sanitizedText = textToSend.substring(0, 1000);

    // Trigger lead scenario immediately if clicked on connect manager
    if (
      sanitizedText === "Связаться с менеджером" || 
      sanitizedText.toLowerCase().includes("менеджер") || 
      sanitizedText.toLowerCase().includes("звонок") ||
      sanitizedText.toLowerCase().includes("заявка")
    ) {
      setLeadComment(`Клиент желает связаться с менеджером напрямую.`);
      setIsLeadFormOpen(true);
      logWidgetEvent('lead_started', { cause: 'user_requested' });
      return;
    }

    // Create user message layout
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: sanitizedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);
    setErrorMessage(null);
    logWidgetEvent('message_sent', { text: sanitizedText });

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_id: "materials",
          session_id: sessionId,
          message: sanitizedText,
          page_url: window.location.href,
          page_title: document.title || "Сантехника Materials.ru",
          history: updatedMessages.map(m => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text
          }))
        }),
      });

      if (!response.ok) {
        throw new Error("Не удалось подключиться к серверу Materials.ru.");
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Check lead requirement parameter (Section 9)
      if (data.lead_required) {
        setLeadComment(`Автоматическая заявка по вопросу клиента: "${sanitizedText}"`);
        setIsLeadFormOpen(true);
        logWidgetEvent('lead_started', { cause: 'ai_triggered' });
      }

      // Map products recommendations correctly if available
      const parsedProductIds: string[] = [];
      if (data.products && Array.isArray(data.products)) {
        data.products.forEach((wp: any) => {
          // Look up if we have matching item in client list
          const matched = products.find(item => item.name.toLowerCase().includes(wp.title?.toLowerCase() || ''));
          if (matched) {
            parsedProductIds.push(matched.id);
          } else {
            // Support adding dynamically discovered recommendations in search lookup
            const tempId = `discovered-${wp.code || Math.random().toString(36).substring(7)}`;
            products.push({
              id: tempId,
              name: wp.title,
              category: "Сантехника",
              price: parseFloat(wp.price.replace(/[^\d.]/g, '')) || 5500,
              description: `Продукция марки ${wp.brand || 'Materials.ru'}. Код: ${wp.code}.`,
              rating: 5,
              image: wp.image || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80",
              stock: wp.availability === "В наличии" ? 12 : 0,
              tags: [wp.brand?.toLowerCase()]
            });
            parsedProductIds.push(tempId);
          }
        });
      }

      // Append bot response to UI
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.answer || "Спасибо за обращение! Отдел поддержки ищет лучший товар.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        referencedProductIds: parsedProductIds,
      };

      setMessages(prev => [...prev, botMsg]);
      logWidgetEvent('message_received', { text: data.answer });

      // Update widget suggestions dynamically from Section 8 API Spec
      if (data.quick_replies && data.quick_replies.length > 0) {
        setSuggestions(data.quick_replies);
      } else {
        setSuggestions(defaultSuggestions);
      }

    } catch (err: any) {
      console.warn("API Error, deploying local smart fallback simulator:", err);
      setErrorMessage("Сеть занята. Пожалуйста, попробуйте еще раз или свяжитесь напрямую.");
      handleFallbackSimulation(sanitizedText);
    } finally {
      setIsTyping(false);
    }
  };

  // Local fallback smart response logic if key was not set or offline (Section 16 / 17)
  const handleFallbackSimulation = (query: string) => {
    const lower = query.toLowerCase();
    let reply = "Я могу помочь вам подобрать высококачественную сантехнику, смесители, инсталляции и аксессуары на Materials.ru. Скажите, что вас больше интересует?";
    let pIds: string[] = [];
    let leadTrigger = false;
    let customReplies = defaultSuggestions;

    // Check custom FAQ answers first (Section 12)
    const matchedFaq = faqs.find(f => lower.includes(f.question.toLowerCase().substring(0, 10)));
    
    if (matchedFaq) {
      reply = matchedFaq.answer;
      customReplies = ["Подробнее о доставке", "Вернуть товар", "Связаться с менеджером"];
    } else if (lower.includes("доставк") || lower.includes("москв") || lower.includes("везет")) {
      reply = faqs[0]?.answer || "Доставка по Москве в пределах МКАД стоит 500 рублей, а при заказах от 15 000 рублей — бесплатно!";
      customReplies = ["Установка сантехники", "Связаться с менеджером"];
    } else if (lower.includes("монтаж") || lower.includes("установ")) {
      reply = faqs[1]?.answer || "Да, мы предоставляем бригаду квалифицированных сантехников с гарантией 2 года.";
      customReplies = ["Подобрать унитаз", "Связаться с менеджером"];
    } else if (lower.includes("смесител") || lower.includes("iddis") || lower.includes("iddis neom") || lower.includes("9000")) {
      reply = "Нашёл отличный **смеситель для умывальника IDDIS Neom** (5 530 ₽). С заменяемым керамическим аэратором, хромовой защитой корпуса и гарантией 10 лет от завода IDDIS.\n\nОн в наличии на складе! Желаете оформить доставку или уточнить размеры?";
      pIds = ["smesitel-iddis-1"];
      customReplies = ["Условия доставки", "Нужна душевая система", "Связаться с менеджером"];
    } else if (lower.includes("душ") || lower.includes("стойк") || lower.includes("лейк")) {
      reply = "По вашему запросу рекомендую **душевую систему IDDIS Alar** (14 890 ₽) со встроенным верхним тропическим душем, регулируемой по высоте прочной штангой и ручной насадкой.";
      pIds = ["dushevaya-systema-1"];
      customReplies = ["Показать смесители", "Связаться с менеджером"];
    } else if (lower.includes("унитаз") || lower.includes("grohe") || lower.includes("инсталл")) {
      reply = "Для современных санузлов идеально подойдет **комплект подвесного унитаза GROHE Solido** (24 190 ₽) с быстросъемным антибактериальным сиденьем микролифт и стальной инсталляционной рамой.";
      pIds = ["unitaz-grohe-solido-1"];
      customReplies = ["Установка сантехники", "Связаться с менеджером"];
    } else if (lower.includes("менеджер") || lower.includes("заявк") || lower.includes("звоно") || lower.includes("контакт") || lower.includes("сантехник")) {
      reply = "Отлично! Я запускаю форму сбора контактных данных. Пожалуйста, введите имя и мобильный телефон.";
      leadTrigger = true;
    }

    setTimeout(() => {
      if (leadTrigger) {
        setLeadComment(`Запрос обратного вызова поддержки по теме: "${query}"`);
        setIsLeadFormOpen(true);
        logWidgetEvent('lead_started', { cause: 'fallback_simulated' });
      } else {
        const botMsg: ChatMessage = {
          id: `bot-fallback-${Date.now()}`,
          sender: 'bot',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          referencedProductIds: pIds,
        };
        setMessages(prev => [...prev, botMsg]);
        setSuggestions(customReplies);
        logWidgetEvent('message_received', { text: reply, source: 'offline_simulator' });
      }
    }, 850);
  };

  // Safe handler when leads submit triggers (Section 9)
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError(null);

    // Filter validate names and numbers
    if (!leadName.trim() || leadName.length < 2) {
      setLeadError("Пожалуйста, введите ваше настоящее имя.");
      logWidgetEvent('lead_failed', { reason: 'invalid_name' });
      return;
    }

    if (!leadPhone.trim() || leadPhone.length < 5) {
      setLeadError("Пожалуйста, укажите действительный номер телефона.");
      logWidgetEvent('lead_failed', { reason: 'invalid_phone' });
      return;
    }

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_id: "materials",
          session_id: sessionId,
          name: leadName,
          phone: leadPhone,
          email: leadEmail,
          comment: leadComment || "Запрос связи с менеджером в чате Materials.ru",
          page_url: window.location.href,
        })
      });

      if (!response.ok) {
        throw new Error("Не удалось передать заявку по сети. Проверьте интернет и повторите.");
      }

      setLeadSuccess(true);
      logWidgetEvent('lead_submitted', { name: leadName, phone: leadPhone });

      // Append bot notification message to thread
      const successBotMsg: ChatMessage = {
        id: `lead-success-msg-${Date.now()}`,
        sender: 'bot',
        text: `Спасибо, **${leadName}**! Ваша заявка успешно зарегистрирована. Менеджер материалов свяжется со специалистом по номеру **${leadPhone}** в течение 10-15 минут.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, successBotMsg]);

      setTimeout(() => {
        setIsLeadFormOpen(false);
        setLeadSuccess(false);
        setLeadName('');
        setLeadPhone('');
        setLeadEmail('');
        setLeadComment('');
      }, 2500);

    } catch (err: any) {
      setLeadError(err.message || "Не удалось отправить заявку. Проверьте сеть.");
      logWidgetEvent('lead_failed', { error: err.toString() });
    }
  };

  // Custom text markup formatting with linebreaks and bold text support
  const renderMessageText = (txt: string) => {
    return txt.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      const textSpan = parts.map((part, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="font-extrabold text-white text-xs">{part}</strong>;
        }
        return part;
      });

      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const cleanedStr = line.replace(/^[-*]\s*/, "");
        const formattedCleaned = cleanedStr.split(/\*\*(.*?)\*\*/g).map((part, index) => {
          if (index % 2 === 1) {
            return <strong key={index} className="font-extrabold text-blue-300">{part}</strong>;
          }
          return part;
        });

        return (
          <li key={i} className="ml-3 list-disc text-slate-300 text-[11px] leading-relaxed my-1">
            {formattedCleaned}
          </li>
        );
      }

      return (
        <p key={i} className="text-[11.5px] leading-relaxed my-1 text-slate-300">
          {textSpan}
        </p>
      );
    });
  };

  const primaryBtnColor = widgetConfig.primaryColor;

  return (
    <div id="materials-chat-widget-root" className="fixed bottom-6 right-6 z-55 flex flex-col items-end pointer-events-auto">
      
      {/* 1. Floating Action Chat Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            id="chatbot-trigger-button"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            onClick={onToggleOpen}
            className="flex items-center gap-2.5 px-5 py-4 rounded-full shadow-2xl text-white font-semibold text-sm transition-all focus:outline-hidden hover:scale-105 active:scale-95 cursor-pointer select-none"
            style={{ 
              background: `linear-gradient(135deg, ${primaryBtnColor} 0%, ${widgetConfig.accentColor} 100%)`
            }}
          >
            <MessageSquare className="h-5 w-5" />
            <span className="font-sans font-bold tracking-wide">Задать вопрос Materials.ru</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2. Floating Chat Container Window Frame */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-main-dialog-pane"
            initial={{ opacity: 0, y: 35, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.96 }}
            className="w-[360px] sm:w-[410px] h-[580px] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header section with brand, reset/clear, and collapse buttons */}
            <div 
              className="p-4 flex items-center justify-between text-white"
              style={{ background: `linear-gradient(135deg, ${primaryBtnColor} 0%, ${widgetConfig.accentColor} 100%)` }}
            >
              <div className="flex items-center gap-3">
                <div className="h-8.5 w-8.5 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20 select-none">
                  <Sparkles className="h-4.5 w-4.5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-[13px] font-bold block truncate leading-tight select-none">
                    {widgetConfig.botName}
                  </h4>
                  <div className="flex items-center gap-1">
                    <span className="block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-[9.5px] text-white/80 font-mono tracking-wider uppercase">Materials ИИ-Ассистент</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 hover:bg-white/15 rounded-md transition-colors text-white cursor-pointer"
                  title="Очистить историю диалога"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button 
                  onClick={onToggleOpen}
                  className="p-1.5 hover:bg-white/15 rounded-md transition-colors text-white cursor-pointer"
                  title="Скрыть окно"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Main Interactive dialog body */}
            <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-950">
              
              {/* Messages viewport */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                {messages.map((msg) => (
                  <div key={msg.id} className="space-y-2">
                    <div className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div 
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 shadow-md ${
                          msg.sender === 'user'
                            ? 'bg-blue-600 text-white rounded-br-none'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-bl-none'
                        }`}
                      >
                        {/* Render rich text paragraph & lists formats safely */}
                        {renderMessageText(msg.text)}

                        <span className="block text-[8.5px] text-slate-500 text-right mt-1.5 font-mono select-none">
                          <Clock className="h-2 w-2 inline mr-0.5" />
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>

                    {/* Recommending Items cards embedded showcase */}
                    {msg.referencedProductIds && msg.referencedProductIds.length > 0 && (
                      <div className="p-1.5 pl-3 space-y-2.5 bg-slate-950 border-l-2 border-blue-500/35">
                        <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase flex items-center gap-1 font-bold">
                          Предлагаемый товар со склада:
                        </p>
                        <div className="space-y-2">
                          {msg.referencedProductIds.map((pid) => {
                            const p = products.find(item => item.id === pid);
                            if (!p) return null;

                            return (
                              <div 
                                key={p.id} 
                                className="bg-slate-900 border border-slate-800/80 rounded-xl p-3 flex gap-3 items-center justify-between hover:border-slate-750 transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    referrerPolicy="no-referrer"
                                    className="w-11 h-11 object-cover rounded-lg bg-slate-800 border border-slate-800 flex-shrink-0"
                                    loading="lazy"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-[11.5px] font-bold text-slate-200 truncate leading-tight">{p.name}</p>
                                    <p className="text-[11px] font-mono text-emerald-400 font-extrabold mt-0.5">{p.price} ₽</p>
                                    <p className="text-[9.5px] text-slate-500 font-mono mt-0.5">{p.stock > 0 ? '✔ В наличии' : '⌛ Под заказ'}</p>
                                  </div>
                                </div>
                                <div className="flex flex-col gap-1 flex-shrink-0">
                                  <button
                                    onClick={() => {
                                      onAddToCart(p.id);
                                      logWidgetEvent('product_clicked', { productId: p.id, action: 'add_to_cart' });
                                    }}
                                    className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                                  >
                                    Добавить
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Animated thinking ticker */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl rounded-bl-none px-4 py-3.5 shadow-sm flex items-center gap-2 text-xs">
                      <span className="block h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="block h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="block h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce"></span>
                      <span className="font-mono text-[10px] text-slate-500 ml-1">Печатает...</span>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* 3. Lead Collection Form Overlay overlay view (Section 9) */}
              <AnimatePresence>
                {isLeadFormOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: "100%" }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: "100%" }}
                    className="absolute inset-0 bg-slate-950/95 z-20 flex flex-col p-5 border-t border-slate-800"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                          Заявка на связь с менеджером
                        </h3>
                      </div>
                      <button
                        onClick={() => {
                          setIsLeadFormOpen(false);
                          logWidgetEvent('lead_cancelled');
                        }}
                        className="text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {leadSuccess ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3.5 p-4">
                        <div className="h-12 w-12 rounded-full bg-emerald-900/60 border border-emerald-500 flex items-center justify-center text-emerald-400 animate-bounce">
                          <Check className="h-6 w-6" />
                        </div>
                        <h4 className="text-sm font-bold text-emerald-300">Заявка отправлена!</h4>
                        <p className="text-[11.5px] text-slate-400 leading-relaxed max-w-[250px]">
                          Наш специалист перезвонит вам прямо сейчас. Чат вернется в обычный режим через несколько секунд.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleLeadSubmit} className="flex-1 flex flex-col justify-between pt-4 overflow-y-auto space-y-3 min-h-0 pr-1">
                        <div className="space-y-3">
                          <p className="text-[11px] text-slate-400 leading-normal mb-1 bg-slate-900 p-2.5 border border-slate-800 rounded-lg">
                            Оставьте контакты. Менеджер Materials.ru подберет сантехнику и свяжется с вами для оформления!
                          </p>

                          {leadError && (
                            <div className="p-2.5 rounded bg-red-950/40 border border-red-900/40 text-red-400 text-[11px] flex gap-2 items-start leading-relaxed">
                              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
                              <span>{leadError}</span>
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider flex items-center gap-1">
                              <User className="h-3 w-3 text-slate-400" /> Имя *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Иван Петров"
                              value={leadName}
                              onChange={(e) => setLeadName(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-550 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider flex items-center gap-1">
                              <Phone className="h-3 w-3 text-slate-400" /> Телефон *
                            </label>
                            <input
                              type="tel"
                              required
                              placeholder="+7 (999) 123-4567"
                              value={leadPhone}
                              onChange={(e) => setLeadPhone(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-550 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider flex items-center gap-1">
                              <Mail className="h-3 w-3 text-slate-400" /> Email (опционально)
                            </label>
                            <input
                              type="email"
                              placeholder="example@site.ru"
                              value={leadEmail}
                              onChange={(e) => setLeadEmail(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-550 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider flex items-center gap-1">
                              <FileText className="h-3 w-3 text-slate-400" /> Комментарий к заявке
                            </label>
                            <textarea
                              rows={2}
                              placeholder="Интересует смеситель IDDIS..."
                              value={leadComment}
                              onChange={(e) => setLeadComment(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-550 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 leading-normal"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsLeadFormOpen(false);
                              logWidgetEvent('lead_cancelled');
                            }}
                            className="flex-1 py-2.5 px-3 border border-slate-800 hover:bg-slate-900 rounded-lg text-xs font-semibold text-slate-400 hover:text-white cursor-pointer transition-colors"
                          >
                            Отмена
                          </button>
                          <button
                            type="submit"
                            style={{ backgroundColor: primaryBtnColor }}
                            className="flex-1 py-2.5 px-3 rounded-lg text-xs font-bold text-white hover:opacity-90 shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-opacity"
                          >
                            Отправить <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </form>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick replies block (Section 8) */}
            {!isLeadFormOpen && (
              <div className="px-4 py-2 border-t border-slate-800/70 bg-slate-950 overflow-x-auto flex gap-2 no-scrollbar scroll-smooth">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s)}
                    className="flex-shrink-0 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-750 px-3.5 py-1.5 rounded-full text-[10px] transition-colors cursor-pointer font-medium tracking-wide whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* User message input editor */}
            {!isLeadFormOpen && (
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}
                className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Выберите или напишите вопрос..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-250 text-slate-200 placeholder-slate-550 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:ring-blue-500/50"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shadow-lg shadow-blue-500/10"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
