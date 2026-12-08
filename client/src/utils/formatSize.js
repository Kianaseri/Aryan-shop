export function formatSize(size) {
  return /^\d+$/.test(size) ? Number(size).toLocaleString("fa-IR") : size;
}
