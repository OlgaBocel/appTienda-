'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useRef } from 'react';
import { Product, CartItem, Sale, Category, DashboardStats } from '@/types';
import { supabase } from '@/integrations/supabase/client';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  loadingProducts: boolean;
  fetchProducts: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  addProduct: (product: Partial<Product>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  searchProducts: (query: string) => Promise<Product[]>;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  makeSale: (paymentMethod: 'cash' | 'card' | 'other', amountPaid: number) => Promise<Sale | null>;
  todaySales: Sale[];
  fetchTodaySales: () => Promise<void>;
  stats: DashboardStats;
  fetchStats: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [todaySales, setTodaySales] = useState<Sale[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    salesCount: 0,
    lowStockProducts: 0,
    totalProducts: 0,
  });

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_active', true)
      .order('name');

    if (!error && data) {
      setProducts(data);
    }
    setLoadingProducts(false);
  }, []);

  const fetchCategories = useCallback(async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (!error && data) {
      setCategories(data);
    }
  }, []);

  const addProduct = useCallback(async (product: Partial<Product>) => {
    const { error } = await supabase.from('products').insert(product);
    if (!error) {
      await fetchProducts();
    }
  }, [fetchProducts]);

  const updateProduct = useCallback(async (id: string, product: Partial<Product>) => {
    const { error } = await supabase
      .from('products')
      .update({ ...product, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) {
      await fetchProducts();
    }
  }, [fetchProducts]);

  const deleteProduct = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) {
      await fetchProducts();
    }
  }, [fetchProducts]);

  const searchProducts = useCallback(async (query: string): Promise<Product[]> => {
    if (!query.trim()) return products;

    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,barcode.ilike.%${query}%`)
      .limit(20);

    if (!error && data) {
      return data;
    }
    return [];
  }, [products]);

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
    } else {
      setCart(prev =>
        prev.map(item =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const fetchTodaySales = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setTodaySales(data);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];

    const [salesRes, productsRes] = await Promise.all([
      supabase
        .from('sales')
        .select('total')
        .gte('created_at', `${today}T00:00:00`),
      supabase
        .from('products')
        .select('stock, min_stock')
        .eq('is_active', true),
    ]);

    const totalSales = salesRes.data?.reduce((sum, s) => sum + (s.total || 0), 0) || 0;
    const salesCount = salesRes.data?.length || 0;
    const lowStockProducts = productsRes.data?.filter(p => p.stock <= p.min_stock).length || 0;
    const totalProducts = productsRes.data?.length || 0;

    setStats({ totalSales, salesCount, lowStockProducts, totalProducts });
  }, []);

  // Use refs to avoid circular dependency issues
  const cartRef = useRef(cart);
  const cartTotalRef = useRef(cartTotal);
  cartRef.current = cart;
  cartTotalRef.current = cartTotal;

  const makeSale = useCallback(async (
    paymentMethod: 'cash' | 'card' | 'other',
    amountPaid: number
  ): Promise<Sale | null> => {
    const currentCart = cartRef.current;
    const currentTotal = cartTotalRef.current;

    if (currentCart.length === 0) return null;

    const subtotal = currentTotal;
    const tax = subtotal * 0.16;
    const total = subtotal + tax;
    const change = paymentMethod === 'cash' ? Math.max(0, amountPaid - total) : 0;

    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert({
        subtotal,
        tax,
        total,
        payment_method: paymentMethod,
        amount_paid: amountPaid,
        change_given: change,
      })
      .select()
      .single();

    if (saleError || !sale) return null;

    const saleItems = currentCart.map(item => ({
      sale_id: sale.id,
      product_id: item.product.id,
      product_name: item.product.name,
      quantity: item.quantity,
      unit_price: item.product.price,
      subtotal: item.product.price * item.quantity,
    }));

    await supabase.from('sale_items').insert(saleItems);

    for (const item of currentCart) {
      const newStock = Math.max(0, item.product.stock - item.quantity);
      await supabase
        .from('products')
        .update({ stock: newStock, updated_at: new Date().toISOString() })
        .eq('id', item.product.id);
    }

    setCart([]);
    await fetchProducts();
    await fetchTodaySales();
    await fetchStats();

    return sale;
  }, [fetchProducts, fetchTodaySales, fetchStats]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        loadingProducts,
        fetchProducts,
        fetchCategories,
        addProduct,
        updateProduct,
        deleteProduct,
        searchProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        makeSale,
        todaySales,
        fetchTodaySales,
        stats,
        fetchStats,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
