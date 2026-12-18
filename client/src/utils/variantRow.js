export function createVariantRow(values = {}) {
  return {
    uid: crypto.randomUUID(),
    id: 0,
    size: "",
    color_name: "",
    color_hex: "#1a1a1a",
    image: "",
    stock: "0",
    ...values,
  };
}