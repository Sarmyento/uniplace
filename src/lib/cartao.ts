/** Texto dos cartões, usado no build e no navegador. O endereço público para no bairro. */
export function nomeCurto(i: { type: string; neighborhood: string }): string {
  return i.neighborhood ? `${i.type} no ${i.neighborhood}` : i.type;
}

export function ficha(i: { bedrooms: number; area: number; parking: number }): string {
  return [
    i.bedrooms ? `${i.bedrooms} ${i.bedrooms === 1 ? 'quarto' : 'quartos'}` : '',
    i.area ? `${i.area} m²` : '',
    i.parking ? `${i.parking} ${i.parking === 1 ? 'vaga' : 'vagas'}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
