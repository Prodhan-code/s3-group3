import { useCallback, useEffect, useMemo } from "react";
import { CartContext } from "./cart-context.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useAuth } from "../hooks/useAuth.js";

const EMPTY_CART = [];
const EMPTY_NOTES = [];

// Feature: Offline student orders · Owner: 2411147
function getCartLineKey(item) {
  return `${item.vendorId ?? "no-vendor"}::${item.id}`;
}

function isSameCartLine(line, itemId, vendorId) {
  return (
    String(line.item.id) === String(itemId) &&
    String(line.item.vendorId ?? "") === String(vendorId ?? "")
  );
}

function hasAnotherVendorWithItemId(cart, itemId, vendorId) {
  return cart.some(
    (line) =>
      String(line.item.id) === String(itemId) &&
      String(line.item.vendorId ?? "") !== String(vendorId ?? ""),
  );
}

function CartProvider({ children }) {
  const { user } = useAuth();

  const [cart, setCart] = useLocalStorage("campuseats-cart", EMPTY_CART);

  const notesKey = user ? `ce-notes-${user.uid}` : "ce-notes-guest";
  const [notes, setNotes] = useLocalStorage(notesKey, {}, Boolean(user));

  // Remove notes left in the old shared cart storage by the earlier version.
  useEffect(() => {
    if (cart.some((line) => Object.hasOwn(line, "note"))) {
      setCart((currentCart) => currentCart.map(({ note, ...line }) => line));
    }
  }, [cart, setCart]);

  const cartWithNotes = useMemo(
    () =>
      cart.map((line) => {
        const sameItemIdExistsAtAnotherVendor = hasAnotherVendorWithItemId(
          cart,
          line.item.id,
          line.item.vendorId,
        );

        const lineNote = notes[getCartLineKey(line.item)];
        const legacyNote = sameItemIdExistsAtAnotherVendor
          ? ""
          : notes[String(line.item.id)];

        return {
          ...line,
          note: user ? (lineNote ?? legacyNote ?? "") : "",
        };
      }),
    [cart, notes, user],
  );

  const addToCart = useCallback(
    (item) => {
      setCart((currentCart) => {
        const existingLine = currentCart.find((line) =>
          isSameCartLine(line, item.id, item.vendorId),
        );

        if (existingLine) {
          return currentCart.map((line) =>
            isSameCartLine(line, item.id, item.vendorId)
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
    (itemId, vendorId, amount) => {
      const existingLine = cart.find((line) =>
        isSameCartLine(line, itemId, vendorId),
      );

      if (user && existingLine && existingLine.qty + amount <= 0) {
        setNotes((currentNotes) => {
          const updatedNotes = { ...currentNotes };
          delete updatedNotes[getCartLineKey({ id: itemId, vendorId })];

          if (!hasAnotherVendorWithItemId(cart, itemId, vendorId)) {
            delete updatedNotes[String(itemId)];
          }

          return updatedNotes;
        });
      }

      setCart((currentCart) =>
        currentCart
          .map((line) =>
            isSameCartLine(line, itemId, vendorId)
              ? { ...line, qty: line.qty + amount }
              : line,
          )
          .filter((line) => line.qty > 0),
      );
    },
    [cart, user, setCart, setNotes],
  );

  const removeFromCart = useCallback(
    (itemId, vendorId) => {
      setCart((currentCart) =>
        currentCart.filter((line) => !isSameCartLine(line, itemId, vendorId)),
      );

      if (user) {
        setNotes((currentNotes) => {
          const updatedNotes = { ...currentNotes };
          delete updatedNotes[getCartLineKey({ id: itemId, vendorId })];

          if (!hasAnotherVendorWithItemId(cart, itemId, vendorId)) {
            delete updatedNotes[String(itemId)];
          }

          return updatedNotes;
        });
      }
    },
    [cart, user, setCart, setNotes],
  );

  const updateNote = useCallback(
    (itemId, vendorId, note) => {
      if (!user) return;

      setNotes((currentNotes) => ({
        ...currentNotes,
        [getCartLineKey({ id: itemId, vendorId })]: note,
      }));
    },
    [user, setNotes],
  );

  const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
    setNotes({});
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
