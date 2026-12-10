export function formatDate(value) {
  const date = new Date(String(value).replace(" ", "T"));

  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}