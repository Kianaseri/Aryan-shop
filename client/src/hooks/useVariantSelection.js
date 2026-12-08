import { useMemo, useState } from "react";

function useVariantSelection(variants) {
  const sizes = useMemo(
    () => [...new Set(variants.map((variant) => variant.size))],
    [variants],
  );

  const colors = useMemo(
    () =>
      variants.reduce((list, variant) => {
        if (list.some((color) => color.name === variant.color_name)) {
          return list;
        }
        return [...list, { name: variant.color_name, hex: variant.color_hex }];
      }, []),
    [variants],
  );

  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [color, setColor] = useState(colors.length === 1 ? colors[0].name : "");

  const selectedVariant =
    variants.find(
      (variant) => variant.size === size && variant.color_name === color,
    ) ?? null;

  function isAvailable(candidateSize, candidateColor) {
    return variants.some(
      (variant) =>
        (!candidateSize || variant.size === candidateSize) &&
        (!candidateColor || variant.color_name === candidateColor) &&
        Number(variant.stock) > 0,
    );
  }

  return {
    sizes,
    colors,
    size,
    color,
    setSize,
    setColor,
    selectedVariant,
    isAvailable,
  };
}

export default useVariantSelection;
