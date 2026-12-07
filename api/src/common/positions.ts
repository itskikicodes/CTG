/** Convierte una lista de textos u objetos en filas con `position` 0, 1, 2… */
export function withPositions<T extends object>(
  items: T[],
): (T & { position: number })[] {
  return items.map((item, position) => ({ ...item, position }));
}
