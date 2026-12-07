import { useCallback, useEffect, useMemo } from "react";
import { CartContext } from "./cart-context.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useAuth } from "../hooks/useAuth.js";

const EMPTY_CART = [];
const EMPTY_NOTES = {};

function CartProvider({ children }) {
  const { user } = useAuth();

  const [cart, setCart] = useLocalStorage("campuseats-cart", EMPTY_CART);

  const notesKey = user ? `ce-notes-${user.uid}` : "ce-notes-guest";
  const [notes, setNotes] = useLocalStorage(
    notesKey,
    EMPTY_NOTES,
    Boolean(user),
  );

  // Remove notes left in the old shared cart storage by the earlier version.
  useEffect(() => {
    if (cart.some((line) => Object.hasOwn(line, "note"))) {
      setCart((currentCart) => currentCart.map(({ note, ...line }) => line));
    }
  }, [cart, setCart]);

  const cartWithNotes = useMemo(
    () =>
      cart.map((line) => ({
        ...line,
        note: user ? (notes[line.item.id] ?? "") : "",
      })),
    [cart, notes, user],
  );

  const addToCart = useCallback(
    (item) => {
      setCart((currentCart) => {
        const existingLine = currentCart.find(
          (line) => line.item.id === item.id,
        );

        if (existingLine) {
          return currentCart.map((line) =>
            line.item.id === item.id
              ? { ...line, item, qty: line.qty + 1 }
              : line,
          );
        }

        return [...currentCart, { item, qty: 1 }];
      });
    },
    [setCart],
  );

  const changeQty = useCallback(
    (itemId, amount) => {
      const existingLine = cart.find((line) => line.item.id === itemId);

      if (user && existingLine && existingLine.qty + amount <= 0) {
        setNotes((currentNotes) => {
          const updatedNotes = { ...currentNotes };
          delete updatedNotes[itemId];
          return updatedNotes;
        });
      }

      setCart((currentCart) =>
        currentCart
          .map((line) =>
            line.item.id === itemId
              ? { ...line, qty: line.qty + amount }
              : line,
          )
          .filter((line) => line.qty > 0),
      );
    },
    [cart, user, setCart, setNotes],
  );

  const removeFromCart = useCallback(
    (itemId) => {
      setCart((currentCart) =>
        currentCart.filter((line) => line.item.id !== itemId),
      );

      if (user) {
        setNotes((currentNotes) => {
          const updatedNotes = { ...currentNotes };
          delete updatedNotes[itemId];
          return updatedNotes;
        });
      }
    },
    [user, setCart, setNotes],
  );

  const updateNote = useCallback(
    (itemId, note) => {
      if (!user) return;

      setNotes((currentNotes) => ({
        ...currentNotes,
        [itemId]: note,
      }));
    },
    [user, setNotes],
  );

  const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
    setNotes(EMPTY_NOTES);
  }, [setCart, setNotes]);

  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0);
    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0,
    );

    return {
      cart: cartWithNotes,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      updateNote,
      clearCart,
    };
  }, [
    cart,
    cartWithNotes,
    addToCart,
    changeQty,
    removeFromCart,
    updateNote,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;
