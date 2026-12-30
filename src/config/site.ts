/**
 * Configuração do site Uniplace.
 */
export const site = {
  name: 'Uniplace Imóveis',
  tagline: 'Tudo em um só lugar.',
  taglineSecondary: 'Seu imóvel no lugar certo.',
  domain: 'https://uniplaceimoveis.com.br',
  locale: 'pt-BR',
  whatsapp: {
    number: '5531984064436',
    message: 'Olá! Vim pelo site da Uniplace.',
  },
  contact: {
    email: 'robertocorretorbhz@gmail.com',
    phone: '',
    address: 'Rua Rio Grande do Sul, 756, salas 17/18, Barro Preto, Belo Horizonte',
  },
  /**
   * Dados jurídicos. Campos vazios não aparecem nas páginas públicas.
   * Preencher antes do go-live: razão social, CNPJ, CRECI-J e encarregado (DPO).
   */
  legal: {
    razaoSocial: '' as string,
    cnpj: '' as string,
    creci: '' as string,
    encarregadoNome: '' as string,
    /** Se vazio, usa contact.email */
    encarregadoEmail: '' as string,
    atualizadoEm: '24 de novembro de 2026',
  },
  publicPartner: 'Roberto Fonseca',
  markets: ['Belo Horizonte', 'Nova Lima', 'Contagem'] as const,
  social: {
    instagram: '',
    facebook: '',
    linkedin: '',
  },
} as const;

export type SiteConfig = typeof site;

export function waUrl(message?: string, utmContent?: string) {
  const text = message ?? site.whatsapp.message;
  const base = `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
  if (!utmContent) return base;
  return base;
}

export const nav = [
  { href: '/', label: 'Início' },
  { href: '/#imoveis-home', label: 'Imóveis' },
  { href: '/bairros', label: 'Bairros' },
  { href: '/blog', label: 'Blog' },
  { href: '/anunciar', label: 'Anunciar' },
  { href: '/associar', label: 'Associar' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contato', label: 'Contato' },
] as const;
