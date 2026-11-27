// Port of aegis-model/normalize.py. Keep both identical: the model only knows text
// that went through exactly this.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function words(text: string): string[] {
  const norm = normalize(text);
  return norm ? norm.split(' ') : [];
}
