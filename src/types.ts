/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  rating: number;
  image: string;
  stock: number;
  tags?: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
  /**
   * If the bot recommends or references any items from the inventory, 
   * we can extract and render actual clickable card views of those items!
   */
  referencedProductIds?: string[];
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface UserSessionContext {
  userId: string;
  userName?: string;
  lastActive: string;
  summary: string; // The bot's compiled summary of user preferences & needs (Memory)
  cart: {
    productId: string;
    quantity: number;
  }[];
  orderStatus: {
    orderId: string;
    status: 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered';
    items: string[];
    date: string;
  } | null;
}

export interface WidgetCustomization {
  botName: string;
  welcomeMessage: string;
  primaryColor: string;
  accentColor: string;
}
