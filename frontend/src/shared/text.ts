export function searchText(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
