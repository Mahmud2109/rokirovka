export const timePresets = [
  { minutes: 1, increment: 0, title: "Bullet" },
  { minutes: 3, increment: 2, title: "Blits" },
  { minutes: 5, increment: 0, title: "Blits" },
  { minutes: 5, increment: 3, title: "Blits" },
  { minutes: 10, increment: 5, title: "Rapid" },
  { minutes: 15, increment: 10, title: "Rapid" },
] as const;

export function initialTimeControl(params: URLSearchParams) {
  const minutes = Number(params.get("minutes"));
  const increment = params.has("increment")
    ? Number(params.get("increment"))
    : 5;
  return {
    minutes: [1, 3, 5, 10, 15, 30].includes(minutes) ? minutes : 10,
    increment: [0, 2, 3, 5, 10, 15].includes(increment) ? increment : 5,
  };
}
