import assert from 'node:assert/strict';
import { test } from 'node:test';
import { descricaoDaPagina, tituloDaPagina } from '../src/lib/meta.mjs';

test('descrição longa vira uma linha de até 155 caracteres', () => {
  const d = descricaoDaPagina('Apartamento amplo.\n\n\n'.repeat(30));
  assert.ok(d.length <= 155 && d.endsWith('…') && !d.includes('\n'));
});

test('título longo perde o nome do site e corta em palavra inteira', () => {
  assert.equal(tituloDaPagina('Blog | Uniplace'), 'Blog | Uniplace');
  const t = tituloDaPagina(`${'Apartamento no Lourdes '.repeat(4)}| Uniplace`);
  assert.ok(t.length <= 65 && !t.includes('|') && !t.endsWith(' '));
});
