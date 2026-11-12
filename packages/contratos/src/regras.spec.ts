import { describe, expect, it } from 'vitest'
import type { NovaPublicacao } from './api'
import { FOTO, PAREAMENTO, RAIO } from './regras'

describe('regras do raio do mural', () => {
  it('parte de 1,6 km, a distância em que 7 de cada 10 cães recuperados apareceram', () => {
    expect(RAIO.padraoM).toBe(1600)
  })

  it('mantém o padrão entre o mínimo e o máximo', () => {
    expect(RAIO.minimoM).toBeLessThan(RAIO.padraoM)
    expect(RAIO.padraoM).toBeLessThan(RAIO.maximoM)
  })

  it('oferece ao usuário degraus crescentes dentro dos limites, começando pelo padrão', () => {
    expect(RAIO.degrausM[0]).toBe(RAIO.padraoM)
    expect(RAIO.degrausM.at(-1)).toBe(RAIO.maximoM)
    expect([...RAIO.degrausM].sort((a, b) => a - b)).toEqual(RAIO.degrausM)
  })
})

describe('regras da foto do animal', () => {
  it('cabe no limite de dados da publicação, que é de 1 MB no total', () => {
    expect(FOTO.maximoBytes).toBeLessThanOrEqual(1_000_000)
  })

  it('é reduzida no aparelho a uma largura que ainda mostra os sinais do bicho', () => {
    expect(FOTO.larguraMaximaPx).toBeGreaterThanOrEqual(720)
    expect(FOTO.larguraMaximaPx).toBeLessThanOrEqual(1280)
  })

  it('tem um limite de fotos por caso', () => {
    expect(FOTO.maximoPorCaso).toBe(3)
  })
})

describe('regras do pareamento', () => {
  it('só procura candidato até o raio máximo do mural, a regra RN7', () => {
    expect(PAREAMENTO.raioMaximoM).toBe(RAIO.maximoM)
  })

  it('conta a distância como coincidência dentro do raio padrão, onde aparecem 7 de 10 cães', () => {
    expect(PAREAMENTO.distanciaQueBateM).toBe(RAIO.padraoM)
  })

  it('aceita achado um pouco antes do sumiço declarado, porque memória e relógio erram', () => {
    expect(PAREAMENTO.diasAntesQueAindaBatem).toBeGreaterThanOrEqual(0)
    expect(PAREAMENTO.diasAntesQueAindaBatem).toBeLessThan(PAREAMENTO.diasDepoisQueBatem)
  })
})

describe('RNF2 · tamanho máximo da publicação', () => {
  it('monta a maior publicação permitida e prova que com uma foto cabe em 1 MB', () => {
    const maiorPublicacao: NovaPublicacao = {
      tipo: 'perdido',
      animal: {
        especie: 'cachorro',
        porte: 'grande',
        corDominante: 'caramelo',
        coleira: 'com',
        nome: 'A'.repeat(60),
        castrado: true,
      },
      local: {
        latitude: -2.44321,
        longitude: -54.71234,
        bairro: 'B'.repeat(80),
        referencia: 'R'.repeat(160),
      },
      autor: {
        nome: 'N'.repeat(80),
        telefone: '9'.repeat(20),
      },
      ocorridoEm: '2026-11-12T12:00:00.000Z',
      relato: 'X'.repeat(600),
      perguntas: [
        { enunciado: 'P1'.padEnd(160, '?'), respostaEsperada: 'R1'.padEnd(160, '.') },
        { enunciado: 'P2'.padEnd(160, '?'), respostaEsperada: 'R2'.padEnd(160, '.') },
        { enunciado: 'P3'.padEnd(160, '?'), respostaEsperada: 'R3'.padEnd(160, '.') },
      ],
      idCliente: '123e4567-e89b-12d3-a456-426614174000',
      codigoEdicao: 'ABCD-EFGH',
    }

    const jsonBytes = Buffer.byteLength(JSON.stringify(maiorPublicacao), 'utf8')
    const totalBytes = jsonBytes + FOTO.maximoBytes
    const UM_MEGABYTE = 1_000_000

    expect(totalBytes).toBeLessThanOrEqual(UM_MEGABYTE)
  })
})
