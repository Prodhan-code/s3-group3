export function createOrderItem(line) {
  const { item, qty, note } = line;

  return {
    itemId: item.id,
    name: item.name,
    price: item.price,
    qty,
    note: typeof note === "string" ? note.trim() : "",
  };
}
