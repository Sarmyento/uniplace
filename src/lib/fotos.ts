/** Divide as fotos do imóvel entre os capítulos da página pelo cômodo que o feed informa. */
export type Capitulo = 'imovel' | 'dentro' | 'lazer' | 'bairro';

/** A ordem aqui é a ordem em que os cômodos aparecem em "Por dentro". */
const DENTRO = ['sala', 'cozinha', 'quarto', 'suite', 'closet', 'banheiro', 'lavabo', 'escritorio', 'area_servico'];
const LAZER = ['varanda', 'piscina', 'churrasqueira', 'area_externa', 'area_comum', 'garagem'];

export const ehLazer = (categoria: string) => LAZER.includes(categoria);

/** Ordem de cadastro, em fatias iguais: o que a página fazia antes de haver categorias. */
function emOrdem(total: number, partes: number): number[][] {
  const resto = Math.max(0, total - 1);
  let n = 1;
  return Array.from({ length: partes }, (_, c) =>
    Array.from({ length: Math.floor(resto / partes) + (c < resto % partes ? 1 : 0) }, () => n++),
  );
}

/**
 * Devolve, para cada capítulo, os índices das fotos (a capa, índice 0, fica de fora).
 * Com menos da metade das fotos classificadas, mantém a ordem de cadastro.
 */
export function dividirFotos(categorias: string[], capitulos: Capitulo[]): number[][] {
  const resto = categorias.slice(1);
  if (resto.filter(Boolean).length * 2 < resto.length || !resto.some(Boolean)) {
    return emOrdem(categorias.length, capitulos.length);
  }

  const destino = (categoria: string): Capitulo => {
    if (DENTRO.includes(categoria)) return 'dentro';
    if (LAZER.includes(categoria)) return capitulos.includes('lazer') ? 'lazer' : 'dentro';
    return categoria === 'vista' ? 'bairro' : 'imovel';
  };
  const posicao = (n: number) => {
    const p = DENTRO.indexOf(categorias[n]);
    return p < 0 ? DENTRO.length : p;
  };

  return capitulos.map((capitulo) => {
    const indices = resto.map((_, k) => k + 1).filter((n) => destino(categorias[n]) === capitulo);
    // Capítulo sem foto do seu cômodo repete a capa, em vez de mostrar um cômodo qualquer.
    if (!indices.length) return [0];
    return capitulo === 'dentro' ? indices.sort((a, b) => posicao(a) - posicao(b)) : indices;
  });
}
