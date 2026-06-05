/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { OpenAI } from "openai";
import { DEFAULT_PRODUCTS, DEFAULT_FAQS } from "./src/data";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized OpenAI client to prevent crashes if key is not configured yet
let openaiClient: OpenAI | null = null;
function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error("OPENAI_API_KEY is not configured in environment variables.");
    }
    openaiClient = new OpenAI({ apiKey: key });
  }
  return openaiClient;
}

// Lazy-initialized Gemini client to prevent crashes if GEMINI_API_KEY is not immediately present.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// In-memory lead database to display inside the Admin dashboard
const leadsDatabase: any[] = [];

// 1. Healthcheck endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    openaiConfigured: !!process.env.OPENAI_API_KEY,
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    activeProvider: process.env.OPENAI_API_KEY ? "OpenAI" : process.env.GEMINI_API_KEY ? "Gemini" : "None (Simulation)",
    time: new Date().toISOString()
  });
});

// GET endpoint to fetch gathered leads in Admin Panel
app.get("/api/leads", (req, res) => {
  res.json({ leads: leadsDatabase });
});

// POST endpoint for Leads submission from widget
app.post("/api/lead", (req, res) => {
  const lead = {
    id: `lead_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    ...req.body
  };
  leadsDatabase.push(lead);
  console.log("New Lead Received successfully:", lead);
  res.json({
    success: true,
    message: "Спасибо! Заявку передал менеджеру. С вами свяжутся для уточнения деталей."
  });
});

// 2. Chat and consult consulting endpoint with memory accumulation
app.post("/api/chat", async (req, res) => {
  try {
    // This endpoint supports BOTH the sandbox App panel and the standalone widget protocol!
    const isWidgetRequest = !!(req.body.site_id || req.body.message);
    
    let messages: any[] = [];
    let products: any[] = [];
    let faqs: any[] = [];
    let sessionSummary = "";
    let botName = "Помощник Materials.ru";
    let userName = "";

    if (isWidgetRequest) {
      // Standalone widget schema
      const { site_id, session_id, message, page_url, page_title, history } = req.body;
      
      // Use imported default products and FAQs
      products = DEFAULT_PRODUCTS;
      faqs = DEFAULT_FAQS;
      
      // Parse history
      const formattedHistory = (history || []).map((h: any) => ({
        sender: h.role === "user" ? "user" : "bot",
        text: h.content || ""
      }));
      
      messages = [...formattedHistory, { sender: "user", text: message }];
      sessionSummary = `Диалог с сайта Materials.ru, страница: ${page_title || "Главная"}. Текущий URL: ${page_url || "неизвестно"}`;
    } else {
      // Sandbox App schema
      const body = req.body;
      messages = body.messages || [];
      sessionSummary = body.sessionContext?.summary || "";
      products = body.products || [];
      faqs = body.faqs || [];
      botName = body.config?.botName || "Помощник Materials.ru";
      userName = body.sessionContext?.userName || "";
    }

    const useOpenAI = !!process.env.OPENAI_API_KEY;
    const useGemini = !useOpenAI && !!process.env.GEMINI_API_KEY;

    // Build catalogue string for AI context
    const catalogueStr = products.map((p: any) => 
      `- ID: "${p.id}"\n  Name: "${p.name}"\n  Category: "${p.category}"\n  Price: ${p.price} ₽\n  Rating: ${p.rating}★\n  Stock Available: ${p.stock} units\n  Description: ${p.description}\n  Keywords/Tags: ${p.tags ? p.tags.join(", ") : "none"}`
    ).join("\n\n");

    // Build FAQ string for AI context
    const faqStr = faqs.map((f: any) => 
      `Q: ${f.question}\nA: ${f.answer}`
    ).join("\n\n");

    const systemInstruction = `Вы — квалифицированный, вежливый и отзывчивый виртуальный AI-консультант по имени "${botName}" для интернет-магазина сантехники и стройматериалов Materials.ru.
Вы должны вести диалог исключительно на русском языке, общаясь профессионально, тепло и лаконично.

ВАШ СПРАВОЧНИК ТОВАРОВ (БАЗА ДАННЫХ САНТЕХНИКИ):
${catalogueStr}

ВАШ КЛИЕНТСКИЙ FAQ (ОТВЕТЫ НА ЧАСТЫЕ ВОПРОСЫ):
${faqStr}

ТЕКУЩИЙ КОНТЕКСТ СЕССИИ (ПАМЯТЬ):
- Имя клиента: ${userName || "Неизвестный гость"}
- Контекст сессии: "${sessionSummary}"

ИНСТРУКЦИИ ПО ПОВЕДЕНИЮ:
1. ТЕМАТИКА: Вы отвечаете ТОЛЬКО на темы, связанные с сантехникой, ремонтом, сантехфаянсом, доставкой, монтажом и услугами Materials.ru. На любые посторонние вопросы вежливо отвечайте: "Я могу помочь с выбором сантехники, материалов для ремонта, доставки и услуг Materials.ru. Напишите, какой товар вас интересует!".
2. ПРЕДЛОЖЕНИЕ ТОВАРОВ: При поиске рекомендуйте подходящие товары из базы данных. Если бренд (например IDDIS, GROHE) упомянут в запросе — подбирайте его в первую очередь. Всегда делайте акцент на цене и наличии.
3. СБОР ЗАЯВКИ (LEAD GENERATION): Если пользователь хочет связаться с менеджером, вызвать сантехника, заказать обратный звонок или купить товар, которого нет в достаточном количестве, установите поле 'lead_required' в true.
4. ШАБЛОН ОТВЕТА: Пожалуйста, верните строго валидный JSON-объект в соответствии с запрашиваемой схемой. Не добавляйте лишние комментарии.`;

    const promptText = `Ранее мы обсуждали следующее:
${messages.map((m: any) => `${m.sender === "user" ? "Клиент" : "Бот"}: ${m.text}`).join("\n")}

Пожалуйста, ответь на последнее сообщение клиента на русском языке. Верни строго валидный JSON-объект в соответствии со схемой:
{
  "replyText": "Текст ответа со списком рекомендуемых моделей из нашего справочника в Markdown, если это применимо к запросу",
  "referencedProductIds": ["id_варианта_1", "id_варианта_2"],
  "updatedSessionSummary": "Краткое резюме текущего состояния диалога (до 20 слов)",
  "detectedNameChange": "Если клиент назвал своё имя, укажи его, иначе пустое значение",
  "quick_replies": ["Быстрый ответ 1", "Быстрый ответ 2"],
  "lead_required": true/false
}`;

    let parsedResponse: any = {};
    let isFallbackUsed = false;

    try {
      if (useOpenAI) {
        const openai = getOpenAIClient();
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: promptText }
          ],
          response_format: { type: "json_object" }
        });

        const responseText = completion.choices[0].message?.content || "{}";
        parsedResponse = JSON.parse(responseText);
      } else if (useGemini) {
        // Fallback to Gemini
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                replyText: { type: Type.STRING },
                referencedProductIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                updatedSessionSummary: { type: Type.STRING },
                detectedNameChange: { type: Type.STRING },
                quick_replies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                lead_required: { type: Type.BOOLEAN }
              },
              required: ["replyText"]
            }
          }
        });

        parsedResponse = JSON.parse(response.text || "{}");
      } else {
        isFallbackUsed = true;
      }
    } catch (apiErr: any) {
      console.warn("External AI API failed or returned demand warning. Switching dynamically to high-quality local mockup fallback.", apiErr.message || apiErr);
      isFallbackUsed = true;
    }

    if (isFallbackUsed) {
      // MOCK-РЕЖИМ (Если ключи не заданы или произошел сбой API / перегруженность модели)
      const lastMessageText = messages[messages.length - 1]?.text?.toLowerCase() || "";
      
      let replyText = "Простите, в данный момент ИИ-модель испытывает повышенную нагрузку. Задайте любой предметный вопрос по сантехнике (например, смеситель, душевая система или условия доставки), и я подберу подходящее решение из нашего каталога.";
      let referencedProductIds: string[] = [];
      let quick_replies = ["Подобрать смеситель", "Нужна душевая система", "Условия доставки", "Связаться с менеджером"];
      let lead_required = false;

      // Smart check in custom FAQs first
      const matchedFaq = faqs.find((f: any) => 
        lastMessageText.includes(f.question.toLowerCase().substring(0, 15)) ||
        f.question.toLowerCase().substring(0, 15).includes(lastMessageText)
      );

      // Try search match in loaded products
      const matchedProdList = products.filter((p: any) => {
        const titleMatch = p.name ? p.name.toLowerCase().includes(lastMessageText) : false;
        const descMatch = p.description ? p.description.toLowerCase().includes(lastMessageText) : false;
        const catMatch = p.category ? p.category.toLowerCase().includes(lastMessageText) : false;
        return titleMatch || descMatch || catMatch;
      });

      if (matchedFaq) {
        replyText = matchedFaq.answer;
        quick_replies = ["Связаться с менеджером", "Подобрать смеситель"];
      } else if (matchedProdList.length > 0) {
        const topProd = matchedProdList[0];
        replyText = `Я нашёл подходящий товар в нашем каталоге по вашему запросу:\n\n* **${topProd.name}**\n* Категория: ${topProd.category}\n* Стоимость: **${topProd.price.toLocaleString('ru-RU')} ₽**\n\n${topProd.description}\n\nХотите добавить этот товар в корзину или уточнить доставку?`;
        referencedProductIds = [topProd.id];
        quick_replies = ["Условия доставки", `Заказать ${topProd.name.split(' ').slice(0, 2).join(' ')}`, "Связаться с менеджером"];
      } else if (lastMessageText.includes("смеситель") || lastMessageText.includes("iddis")) {
        replyText = "Подходящие смесители и комплектующие на Materials.ru:\n\nЯ нашёл отличные оригинальные запчасти и комплектующие от бренда **IDDIS**. Например, керамические картриджи премиум-класса с гарантийной надежностью. Хотите посмотреть?";
        referencedProductIds = ["112825"];
        quick_replies = ["Какая на них гарантия?", "Есть ли тумба с раковиной?", "Связаться с менеджером"];
      } else if (lastMessageText.includes("душ") || lastMessageText.includes("система")) {
        replyText = "Конечно, посмотрите лучшую душевую систему с эффектом расслабряющего тропического дождя:\n\n* **IDDIS Aiger (AIGSB3Fi06)** — латунный корпус, хромированная стойка с регулировкой высоты, верхняя лейка 22.8 см Easy Clean. Идеальный выбор для комфортного душа!";
        referencedProductIds = ["112879"];
        quick_replies = ["Условия доставки", "Есть ли смесители?", "Вызвать сантехника"];
      } else if (lastMessageText.includes("менеджер") || lastMessageText.includes("заявк") || lastMessageText.includes("звоно") || lastMessageText.includes("контакт") || lastMessageText.includes("сантехник")) {
        replyText = "Конечно! Я запускаю форму сбора заявки для нашего специалиста. Пожалуйста, укажите ваши контактные данные, и специалист свяжется с вами в течение 10-15 минут.";
        lead_required = true;
        quick_replies = ["Отменить"];
      } else if (lastMessageText.includes("доставк") || lastMessageText.includes("москв")) {
        replyText = "Доставка сантехники и стройматериалов по Москве в пределах МКАД стоит 500 рублей. При заказе на сумму от **15 000 рублей** доставка осуществляется абсолютно **БЕСПЛАТНО**!\n\nВозможен также самовывоз с нашего склада.";
        quick_replies = ["Подобрать смеситель", "Связаться с менеджером"];
      } else if (lastMessageText.includes("унитаз") || lastMessageText.includes("grohe") || lastMessageText.includes("инсталляц")) {
        replyText = "Для подвесных систем у нас есть отличная популярная модель безободкового унитаза с сиденьем-микролифтом из дюропласта:\n\n* **Безободковый подвесной унитаз IDDIS Calipso (CALRNSEi25)** — округлая эргономичная чаша из санфарфора с надежным скрытым крепежом!";
        referencedProductIds = ["112876"];
        quick_replies = ["Установка сантехники", "Связаться с менеджером"];
      }

      parsedResponse = {
        replyText,
        referencedProductIds,
        updatedSessionSummary: "Покупатель в тестовом демо-режиме.",
        detectedNameChange: "",
        quick_replies,
        lead_required
      };
    }

    // Prepare structure to align precisely with Widget specifications
    if (isWidgetRequest) {
      // Map recommended products into fully detailed objects
      const matchedProducts = products
        .filter((p: any) => (parsedResponse.referencedProductIds || []).includes(p.id))
        .map((p: any) => ({
          title: p.name,
          price: `${p.price} ₽`,
          availability: p.stock > 0 ? "В наличии" : "Под заказ",
          brand: p.id.includes("iddis") ? "IDDIS" : p.id.includes("grohe") ? "GROHE" : "Materials",
          code: `MAT-${p.id.substring(0, 5).toUpperCase()}`,
          url: `https://materials.ru/product/${p.id}`,
          image: p.image
        }));

      res.json({
        answer: parsedResponse.replyText,
        products: matchedProducts,
        quick_replies: parsedResponse.quick_replies || ["Связаться с менеджером", "Условия доставки"],
        lead_required: !!parsedResponse.lead_required
      });
    } else {
      res.json(parsedResponse);
    }
  } catch (error: any) {
    console.error("AI chatbot error:", error);
    res.status(500).json({ 
      error: error.message || "Internal server error during chat consulting execution."
    });
  }
});

// 3. Serve Vite client or static files depending on mode
async function bootServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode using Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://0.0.0.0:${PORT}`);
  });
}

bootServer();
