document.addEventListener("DOMContentLoaded", () => {
  const range = document.getElementById("priceRange") as HTMLInputElement | null;
  const priceValue = document.getElementById("priceValue") as HTMLElement | null;

  if (!range || !priceValue) return;

  const formatPrice = (value: string | number): string => {
    return "$" + Number(value).toLocaleString();
  };

  priceValue.textContent = formatPrice(range.value);

  range.addEventListener("input", () => {
    priceValue.textContent = formatPrice(range.value);
  });
});
