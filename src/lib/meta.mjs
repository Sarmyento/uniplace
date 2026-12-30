/** Corta na última palavra inteira que cabe no limite. */
function corta(texto, limite) {
  if (texto.length <= limite) return texto;
  const pedaco = texto.slice(0, limite + 1);
  return pedaco.slice(0, pedaco.lastIndexOf(' ')).replace(/[\s,;:.|–—-]+$/, '');
}

const limpa = (s) => s.replace(/\s+/g, ' ').trim();

/** Título de até 65 caracteres; se não couber, sai o nome do site antes de cortar o assunto. */
export function tituloDaPagina(titulo) {
  const t = limpa(titulo);
  if (t.length <= 65) return t;
  return corta(t.replace(/\s*\|[^|]*Uniplace[^|]*$/, ''), 65);
}

/** Descrição de até 155 caracteres, em uma linha. */
export function descricaoDaPagina(texto) {
  const t = limpa(texto);
  return t.length <= 155 ? t : `${corta(t, 154)}…`;
}
