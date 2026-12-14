import { describe, it, expect } from "vitest";
import { createOrderItem } from "../features.js";

const line = {
  item: {
    id: "item-1",
    name: "Nasi Lemak Ayam",
    price: 8.5,
  },
  qty: 1,
};

describe("createOrderItem", () => {
  it("stores a note with surrounding spaces trimmed", () => {
    expect(createOrderItem({ ...line, note: "  extra spicy  " })).toEqual({
      itemId: "item-1",
      name: "Nasi Lemak Ayam",
      price: 8.5,
      qty: 1,
      note: "extra spicy",
    });
  });

  it("stores an empty note when the note contains only spaces", () => {
    expect(createOrderItem({ ...line, note: "   " }).note).toBe("");
  });

  it("keeps a longer note after trimming it", () => {
    const longNote = "Please pack the sauce separately and add extra chilli.";

    expect(createOrderItem({ ...line, note: ` ${longNote} ` }).note).toBe(
      longNote,
    );
  });
});
