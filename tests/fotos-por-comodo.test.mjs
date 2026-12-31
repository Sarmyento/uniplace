// node --test tests/fotos-por-comodo.test.mjs (Node >= 22.18, que lê .ts direto)
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { dividirFotos } from '../src/lib/fotos.ts';
import { getListings } from '../src/lib/listings.ts';

const CAPITULOS = ['imovel', 'dentro', 'lazer', 'bairro'];

test('sem categoria: capa fora e o resto dividido em ordem, como antes', () => {
  assert.deepEqual(dividirFotos(Array(8).fill(''), CAPITULOS), [[1, 2], [3, 4], [5, 6], [7]]);
});

test('poucas categorias (menos da metade) mantêm a ordem de cadastro', () => {
  assert.deepEqual(dividirFotos(['', 'piscina', '', '', ''], CAPITULOS), [[1], [2], [3], [4]]);
});

test('cada cômodo vai para o seu capítulo; por dentro segue a ordem dos cômodos', () => {
  const categorias = ['fachada', 'banheiro', 'piscina', 'sala', 'vista', 'planta', 'cozinha', ''];
  assert.deepEqual(dividirFotos(categorias, CAPITULOS), [[5, 7], [3, 6, 1], [2], [4]]);
});

test('sem capítulo de lazer, as áreas externas ficam em "por dentro"', () => {
  assert.deepEqual(dividirFotos(['', 'piscina', 'sala'], ['imovel', 'dentro', 'bairro']), [[0], [2, 1], [0]]);
});

test('o feed entrega a categoria alinhada à foto, mesmo com posições vazias e capa fora de ordem', (t) => {
  const anterior = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), 'fotos-'));
  t.after(() => {
    process.chdir(anterior);
    rmSync(dir, { recursive: true, force: true });
  });
  mkdirSync(join(dir, '.cache'), { recursive: true });
  writeFileSync(
    join(dir, '.cache', 'listings.xml'),
    '<listings><listing><id>A</id><image>b.jpg</image><images>a.jpg|b.jpg|c.jpg</images>' +
      '<image_categories>sala||vista</image_categories></listing><listing><id>B</id><images>d.jpg</images></listing></listings>',
  );
  process.chdir(dir);
  const [a, b] = getListings();
  assert.deepEqual(a.images, ['b.jpg', 'a.jpg', 'c.jpg']);
  assert.deepEqual(a.categorias, ['', 'sala', 'vista']);
  assert.deepEqual(b.categorias, ['']);
});
