import { describe, expect, it } from 'vitest'
import {
  FOTO,
  PAREAMENTO,
  RAIO,
  REIVINDICACAO,
  TAREFA_DIARIA,
  TELEFONE,
} from './regras'

describe('regras numéricas compartilhadas', () => {
  it('raio padrão é 1,6 km e cabe nos limites aceitos pela API', () => {
    expect(RAIO.padraoM).toBe(1600)
    expect(RAIO.padraoM).toBeGreaterThanOrEqual(RAIO.minimoM)
    expect(RAIO.padraoM).toBeLessThanOrEqual(RAIO.maximoM)
  })

  it('degraus do mural cobrem até o raio máximo', () => {
    expect(RAIO.degrausM[0]).toBe(RAIO.padraoM)
    expect(RAIO.degrausM[RAIO.degrausM.length - 1]).toBe(RAIO.maximoM)
  })

  it('limite da foto é de até 900 kB para caber em 1 MB com o JSON', () => {
    expect(FOTO.maximoBytes).toBeLessThanOrEqual(900_000)
  })

  it('pareamento determinístico usa os limites combinados', () => {
    expect(PAREAMENTO.raioMaximoM).toBe(RAIO.maximoM)
    expect(PAREAMENTO.distanciaQueBateM).toBe(RAIO.padraoM)
    expect(PAREAMENTO.diasAntesQueAindaBatem).toBe(1)
    expect(PAREAMENTO.diasDepoisQueBatem).toBe(30)
  })

  it('teto de reivindicações pendentes por caso é cinco', () => {
    expect(REIVINDICACAO.maximoPendentesPorCaso).toBe(5)
  })

  it('cron da tarefa diária bate com 08:00 em Santarém (UTC-3)', () => {
    // 08:00 local sem horário de verão = 11:00 UTC
    expect(TAREFA_DIARIA.cronUtc).toBe('0 11 * * *')
    expect(TAREFA_DIARIA.fuso).toBe('America/Santarem')
  })
})

describe('regras de telefone', () => {
  it('valida telefone com 10 ou 11 dígitos e possui mensagem padronizada', () => {
    expect(TELEFONE.expressao.test('93991234567')).toBe(true)
    expect(TELEFONE.expressao.test('9335221234')).toBe(true)
    expect(TELEFONE.expressao.test('123')).toBe(false)
    expect(TELEFONE.expressao.test('9399123456789')).toBe(false)
    expect(TELEFONE.mensagem).toBe('Telefone com DDD: 10 ou 11 dígitos')
  })

  it('normaliza retirando qualquer caractere não numérico', () => {
    expect(TELEFONE.normalizar('(93) 99123-4567')).toBe('93991234567')
    expect(TELEFONE.normalizar(' 93 3522-1234 ')).toBe('9335221234')
  })

  it('extrai a chave do telefone com DDD e os 8 últimos dígitos para casar número com e sem 9', () => {
    const comNove = '93991234567'
    const semNove = '9391234567'
    expect(TELEFONE.chave(comNove)).toBe('9391234567')
    expect(TELEFONE.chave(semNove)).toBe('9391234567')
    expect(TELEFONE.chave('(93) 99123-4567')).toBe(TELEFONE.chave('93 9123-4567'))
  })
})
