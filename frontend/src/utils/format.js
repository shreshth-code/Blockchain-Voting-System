export function truncateAddress(address, chars = 4) {
  if (!address) return "";
  return `${address.slice(0, 2 + chars)}...${address.slice(-chars)}`;
}

export function truncateHash(hash, chars = 6) {
  if (!hash) return "";
  return `${hash.slice(0, 2 + chars)}...${hash.slice(-chars)}`;
}

export function formatTimestamp(unixSeconds) {
  const value = Number(unixSeconds);
  if (!value) return "--";
  const date = new Date(value * 1000);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function entryNumber(n) {
  return String(n).padStart(3, "0");
}

export const STATE_LABELS = ["Not Started", "Ongoing", "Ended"];
