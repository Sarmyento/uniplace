// node --test tests/bairros.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grafiasDivergentes, mesmoBairro, padronizaBairros } from '../src/lib/bairros.mjs';

const imovel = (neighborhood, city = 'Belo Horizonte') => ({ neighborhood, city });

test('grafias do mesmo bairro viram uma só, a mais usada', () => {
  const r = padronizaBairros([imovel('Funcionarios'), imovel('Funcionários'), imovel('Funcionários')]);
  assert.deepEqual([...new Set(r.map((i) => i.neighborhood))], ['Funcionários']);
});

test('em empate, não fica a grafia toda minúscula ou toda maiúscula', () => {
  assert.equal(padronizaBairros([imovel('sion'), imovel('Sion')])[0].neighborhood, 'Sion');
  assert.equal(padronizaBairros([imovel('CENTRO'), imovel('Centro')])[0].neighborhood, 'Centro');
});

test('bairro de mesmo nome em outra cidade não é o mesmo bairro', () => {
  assert.equal(mesmoBairro(imovel('Belvedere'), imovel('Belvedere', 'Nova Lima')), false);
  assert.equal(mesmoBairro(imovel('Belvedere'), imovel('Belvedere')), true);
});

test('o aviso lista só o que está escrito de mais de um jeito', () => {
  assert.deepEqual(grafiasDivergentes(['Sion', 'Sion', 'sion', 'Serra', '']), [['Sion', 'sion']]);
});
