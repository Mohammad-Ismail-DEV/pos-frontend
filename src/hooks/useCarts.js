import { useAtom, useAtomValue } from "jotai";
import { atomCarts, atomActiveCartId, atomUser } from "../store/atoms";

/**
 * All cart operations scoped to the currently logged-in user.
 * Carts are stored in a shared atom but filtered/tagged by userId.
 */
export const useCarts = () => {
  const user = useAtomValue(atomUser);
  const [allCarts, setAllCarts] = useAtom(atomCarts);
  const [activeCartId, setActiveCartId] = useAtom(atomActiveCartId);

  // Only carts belonging to the current user
  const carts = allCarts.filter((c) => c.userId === user.id);
  const activeCart = carts.find((c) => c.id === activeCartId) || carts[0] || null;

  const createCart = (name, autoSwitch = true) => {
    const id = `cart_${Date.now()}`;
    const cart = {
      id,
      name: name?.trim() || `Cart ${carts.length + 1}`,
      items: [],
      userId: user.id,
      createdAt: Date.now(),
    };
    setAllCarts((prev) => [...prev, cart]);
    if (autoSwitch) setActiveCartId(id);
    return cart;
  };

  const deleteCart = (cartId) => {
    setAllCarts((prev) => {
      const next = prev.filter((c) => c.id !== cartId);
      if (activeCartId === cartId) {
        const remaining = next.filter((c) => c.userId === user.id);
        setActiveCartId(remaining[0]?.id || null);
      }
      return next;
    });
  };

  const renameCart = (cartId, name) => {
    if (!name?.trim()) return;
    setAllCarts((prev) =>
      prev.map((c) => (c.id === cartId ? { ...c, name: name.trim() } : c))
    );
  };

  const switchCart = (cartId) => setActiveCartId(cartId);

  const updateItems = (cartId, items) => {
    setAllCarts((prev) =>
      prev.map((c) => (c.id === cartId ? { ...c, items } : c))
    );
  };

  const clearCart = (cartId) => updateItems(cartId, []);

  return {
    carts,
    activeCart,
    activeCartId,
    createCart,
    deleteCart,
    renameCart,
    switchCart,
    updateItems,
    clearCart,
  };
};
