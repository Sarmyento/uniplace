/* O cadastro traz o mesmo bairro escrito de formas diferentes ("Sion" e "sion").
   Aqui fica a regra única de juntar essas grafias e de dizer quando dois imóveis são do mesmo bairro. */

const chave = (nome) => nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/* Em empate de uso, vence a grafia com maiúsculas e minúsculas e, depois, a com mais acentos. */
const capricho = (nome) =>
  (nome !== nome.toLowerCase() && nome !== nome.toUpperCase() ? 100 : 0) + (nome.normalize('NFD').match(/\p{M}/gu)?.length ?? 0);

/** @param {string[]} nomes um por imóvel. Devolve os grupos escritos de mais de um jeito, a grafia preferida primeiro. */
export function grafiasDivergentes(nomes) {
  return [...agrupa(nomes).values()].filter((g) => g.length > 1);
}

function agrupa(nomes) {
  const grupos = new Map();
  for (const nome of nomes.filter(Boolean)) {
    const usos = grupos.get(chave(nome)) ?? new Map();
    usos.set(nome, (usos.get(nome) ?? 0) + 1);
    grupos.set(chave(nome), usos);
  }
  return new Map(
    [...grupos].map(([k, usos]) => [k, [...usos.keys()].sort((a, b) => usos.get(b) - usos.get(a) || capricho(b) - capricho(a))]),
  );
}

/** Troca o bairro de cada imóvel pela grafia preferida.
 * @template {{ neighborhood: string }} T
 * @param {T[]} imoveis
 * @returns {T[]} */
export function padronizaBairros(imoveis) {
  const grupos = agrupa(imoveis.map((i) => i.neighborhood));
  return imoveis.map((i) => (i.neighborhood ? { ...i, neighborhood: grupos.get(chave(i.neighborhood))[0] } : i));
}

/** Há bairros de mesmo nome em cidades diferentes (Centro, Belvedere): a cidade também precisa bater.
 * @param {{ city: string, neighborhood: string }} a
 * @param {{ city: string, neighborhood: string }} b */
export const mesmoBairro = (a, b) => a.city === b.city && a.neighborhood === b.neighborhood;
