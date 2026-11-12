import { describe, expect, it } from 'vitest'
import { lerConfiguracao } from './configuracao'

describe('configuração lida do ambiente', () => {
  it('tem padrões que funcionam em desenvolvimento sem nenhum .env', () => {
    expect(lerConfiguracao({})).toEqual({
      porta: 3333,
      origensCors: ['http://localhost:8081'],
      raioPadraoM: 1600,
      raioMaximoPareamentoM: 5000,
      codigoSegredo: expect.any(String),
      limiteLeituraPorMinuto: 120,
      limiteEscritaPorMinuto: 20,
    })
  })

  it('lê porta, origens e raio do ambiente', () => {
    const config = lerConfiguracao({
      PORT: '4000',
      CORS_ORIGINS: 'http://localhost:8081, https://achei.exemplo',
      RAIO_PADRAO_METROS: '2000',
      RAIO_MAXIMO_PAREAMENTO_METROS: '3000',
      CODIGO_SEGREDO: 'meu-segredo-customizado',
      LIMITE_LEITURA_POR_MINUTO: '200',
      LIMITE_ESCRITA_POR_MINUTO: '40',
    })
    expect(config).toEqual({
      porta: 4000,
      origensCors: ['http://localhost:8081', 'https://achei.exemplo'],
      raioPadraoM: 2000,
      raioMaximoPareamentoM: 3000,
      codigoSegredo: 'meu-segredo-customizado',
      limiteLeituraPorMinuto: 200,
      limiteEscritaPorMinuto: 40,
    })
  })

  it('exige CODIGO_SEGREDO em produção', () => {
    expect(() =>
      lerConfiguracao({
        NODE_ENV: 'production',
      }),
    ).toThrow(/CODIGO_SEGREDO/)
  })

  it('recusa raio padrão fora dos limites do produto', () => {
    expect(() => lerConfiguracao({ RAIO_PADRAO_METROS: '10000' })).toThrow(/RAIO_PADRAO_METROS/)
    expect(() => lerConfiguracao({ RAIO_PADRAO_METROS: '100' })).toThrow(/RAIO_PADRAO_METROS/)
  })

  it('recusa porta que não é número', () => {
    expect(() => lerConfiguracao({ PORT: 'abc' })).toThrow(/PORT/)
  })

  it('recusa teto de pareamento fora dos limites do mural', () => {
    expect(() => lerConfiguracao({ RAIO_MAXIMO_PAREAMENTO_METROS: '20000' })).toThrow(/RAIO_MAXIMO_PAREAMENTO_METROS/)
  })
})
