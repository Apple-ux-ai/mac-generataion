import { v4 as uuidv4 } from 'uuid';

export interface HistoryItem {
  id: string;
  toolId: string; // e.g., 'password', 'uuid'
  content: string | string[]; // The generated content
  timestamp: number;
  isFavorite: boolean;
}

const STORAGE_KEY = 'kq_history';
const MAX_ITEMS = 100; // Limit history size

class HistoryService {
  private listeners: (() => void)[] = [];

  private getItems(): HistoryItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse history', e);
      return [];
    }
  }

  private saveItems(items: HistoryItem[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      this.notify();
    } catch (e) {
      console.error('Failed to save history', e);
    }
  }

  getHistory(): HistoryItem[] {
    return this.getItems().sort((a, b) => b.timestamp - a.timestamp);
  }

  add(toolId: string, content: string | string[]) {
    // If content is array and empty, don't add
    if (Array.isArray(content) && content.length === 0) return;
    if (!content) return;

    const items = this.getItems();
    const newItem: HistoryItem = {
      id: uuidv4(),
      toolId,
      content,
      timestamp: Date.now(),
      isFavorite: false
    };

    // Add to beginning
    items.unshift(newItem);

    // Trim to max size, keeping favorites if possible could be complex, 
    // for now just strict limit by time (except maybe we shouldn't delete favorites? 
    // Let's keep it simple for now: simple FIFO, but maybe increase limit if needed).
    // Or we can filter: keep all favorites + newest non-favorites up to limit.
    
    // Limit history size
    if (items.length > MAX_ITEMS) {
        items.splice(MAX_ITEMS);
    }

    this.saveItems(items);
  }

  delete(id: string) {
    let items = this.getItems();
    items = items.filter(item => item.id !== id);
    this.saveItems(items);
  }

  clear() {
    this.saveItems([]);
  }

  toggleFavorite(id: string) {
    const items = this.getItems();
    const item = items.find(i => i.id === id);
    if (item) {
      item.isFavorite = !item.isFavorite;
      this.saveItems(items);
    }
  }
  
  // Subscribe to changes (simple observer)
  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const historyService = new HistoryService();
