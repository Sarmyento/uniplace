import assert from 'node:assert/strict';
import { test } from 'node:test';
import { antiga, raiz } from '../lib/redirecionar.js';

const SITE = 'https://uniplaceimoveis.com.br';
const URL_NOVA = 'venda-santa-lucia-apartamento-3-quartos-tes00001';

function pedir(caminho, { status = 404, mapa = { tes00001: URL_NOVA, tes00002: URL_NOVA } } = {}) {
  const handler = caminho.startsWith('/imoveis/') ? antiga : raiz;
  return handler({
    request: new Request(SITE + caminho),
    next: async () => new Response('', { status }),
    env: { ASSETS: { fetch: async () => Response.json(mapa) } },
  });
}

test('endereço antigo, errado ou de código equivalente leva para a URL permanente', async () => {
  for (const caminho of [
    '/imoveis/titulo-antigo-tes00001', '/imoveis/titulo-antigo-tes00001/',
    '/imoveis/tes00001', '/venda-carmo-apartamento-4-quartos-tes00001', '/x-tes00002',
  ]) {
    const r = await pedir(caminho);
    assert.equal(r.status, 301, caminho);
    assert.equal(r.headers.get('location'), `${SITE}/${URL_NOVA}`);
  }
  const r = await pedir('/imoveis/x-tes00001?utm=wa');
  assert.equal(r.headers.get('location'), `${SITE}/${URL_NOVA}?utm=wa`);
});

test('imóvel que saiu do site vai para a lista, sem ser permanente', async () => {
  const r = await pedir('/imoveis/qualquer-coisa-tes09999');
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), `${SITE}/#imoveis-home`);
});

test('página existente e endereço sem código não são tocados', async () => {
  assert.equal((await pedir(`/${URL_NOVA}`, { status: 200 })).status, 200);
  assert.equal((await pedir('/pagina-qualquer')).status, 404);
});

test('endereço antigo redireciona mesmo que a página ainda esteja guardada no Cloudflare', async () => {
  const r = await pedir('/imoveis/titulo-antigo-tes00001.html', { status: 200 });
  assert.equal(r.status, 301);
});

test('o endereço antigo da lista leva para a home', async () => {
  for (const caminho of ['/nao-existe', '/imoveis.html']) {
    const r = await raiz({ request: new Request(SITE + caminho), next: async () => new Response('', { status: 404 }), env: {} });
    assert.equal(r.status, caminho === '/imoveis.html' ? 301 : 404);
  }
});

test('o código puro redireciona mesmo com a página antiga guardada no Cloudflare', async () => {
  for (const caminho of ['/tes00001', '/TES00001/', '/tes00001.html']) {
    const r = await pedir(caminho, { status: 200 });
    assert.equal(r.status, 301, caminho);
    assert.equal(r.headers.get('location'), `${SITE}/${URL_NOVA}`);
  }
  // Sem URL permanente, a página do código continua sendo a do imóvel: nada de laço.
  assert.equal((await pedir('/tes00003', { status: 200, mapa: { tes00003: 'tes00003' } })).status, 200);
  assert.equal((await pedir('/tes00004', { status: 200 })).status, 200);
});
