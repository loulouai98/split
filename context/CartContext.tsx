'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { CartItem } from '@/lib/types';

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM'; item: CartItem }
  | { type: 'REMOVE_ITEM'; menuItemId: string }
  | { type: 'UPDATE_QTY'; menuItemId: string; quantity: number }
  | { type: 'UPDATE_INSTRUCTIONS'; menuItemId: string; special_instructions: string }
  | { type: 'TOGGLE_REDEEM'; menuItemId: string; redeem_with_points?: boolean }
  | { type: 'CLEAR' };

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateInstructions: (menuItemId: string, special_instructions: string) => void;
  toggleRedeemWithPoints: (menuItemId: string, redeem_with_points?: boolean) => void;
  clearCart: () => void;
  cashTotal: number;
  pointsTotal: number;
  itemCount: number;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find((i) => i.menuItemId === action.item.menuItemId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.menuItemId === action.item.menuItemId
              ? {
                  ...i,
                  quantity: i.quantity + action.item.quantity,
                  special_instructions: action.item.special_instructions || i.special_instructions,
                }
              : i
          ),
        };
      }
      return { items: [...state.items, action.item] };
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter((i) => i.menuItemId !== action.menuItemId) };
    case 'UPDATE_QTY':
      if (action.quantity <= 0) {
        return { items: state.items.filter((i) => i.menuItemId !== action.menuItemId) };
      }
      return {
        items: state.items.map((i) =>
          i.menuItemId === action.menuItemId ? { ...i, quantity: action.quantity } : i
        ),
      };
    case 'UPDATE_INSTRUCTIONS':
      return {
        items: state.items.map((i) =>
          i.menuItemId === action.menuItemId ? { ...i, special_instructions: action.special_instructions } : i
        ),
      };
    case 'TOGGLE_REDEEM':
      return {
        items: state.items.map((i) =>
          i.menuItemId === action.menuItemId
            ? { ...i, redeem_with_points: action.redeem_with_points ?? !i.redeem_with_points }
            : i
        ),
      };
    case 'CLEAR':
      return { items: [] };
    default:
      return state;
  }
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = useCallback((item: CartItem) => dispatch({ type: 'ADD_ITEM', item }), []);
  const removeItem = useCallback((menuItemId: string) => dispatch({ type: 'REMOVE_ITEM', menuItemId }), []);
  const updateQuantity = useCallback((menuItemId: string, quantity: number) =>
    dispatch({ type: 'UPDATE_QTY', menuItemId, quantity }), []);
  const updateInstructions = useCallback((menuItemId: string, special_instructions: string) =>
    dispatch({ type: 'UPDATE_INSTRUCTIONS', menuItemId, special_instructions }), []);
  const toggleRedeemWithPoints = useCallback((menuItemId: string, redeem_with_points?: boolean) =>
    dispatch({ type: 'TOGGLE_REDEEM', menuItemId, redeem_with_points }), []);
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), []);

  // Calculate Cash total (DA) for cash items only
  const cashTotal = state.items.reduce((sum, i) => {
    return i.redeem_with_points ? sum : sum + i.price * i.quantity;
  }, 0);

  // Calculate Points total for redeemed items only
  const pointsTotal = state.items.reduce((sum, i) => {
    const pts = i.points_price ?? i.price;
    return i.redeem_with_points ? sum + pts * i.quantity : sum;
  }, 0);

  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items: state.items,
      addItem,
      removeItem,
      updateQuantity,
      updateInstructions,
      toggleRedeemWithPoints,
      clearCart,
      cashTotal,
      pointsTotal,
      itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
