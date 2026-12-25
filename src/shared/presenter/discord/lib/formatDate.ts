export function formatDate(
  date: Date,
  style: "d" | "f" | "t" | "R" = "d",
): string {
  return `<t:${Math.floor(date.getTime() / 1000)}:${style}>`;
}
