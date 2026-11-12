import { describe, expect, it } from 'vitest'
import { CODIGO_EDICAO, FOTO, PAREAMENTO, RAIO } from './regras'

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


describe('regras do código de edição', () => {
  it("casa todo caractere do alfabeto e recusa qualquer caractere fora", () => {
    for (const char of CODIGO_EDICAO.alfabeto) {
      const codigo = `${char.repeat(4)}-${char.repeat(4)}`
      expect(CODIGO_EDICAO.padrao.test(codigo)).toBe(true)
    }
    const fora = ["0", "1", "O", "I", "L", "a", "b", "!", "@", " "]
    for (const char of fora) {
      const codigo = `${char.repeat(4)}-2345`
      expect(CODIGO_EDICAO.padrao.test(codigo)).toBe(false)
    }
  })

  it("expõe o formato e deriva o regex de alfabeto, tamanho e quantidade de blocos", () => {
    // @ts-expect-error novos campos
    expect(CODIGO_EDICAO.formato).toBe("XXXX-XXXX")
    // @ts-expect-error novos campos
    expect(CODIGO_EDICAO.quantidadeBlocos).toBe(2)
  })

  it("gerarCodigoEdicao usa a função de sorteio passada", () => {
    // @ts-expect-error nova funcao em contratos
    const codigo = gerarCodigoEdicao((max) => 0)
    expect(codigo).toBe("2222-2222")
    expect(CODIGO_EDICAO.padrao.test(codigo)).toBe(true)
  })

  it("exporta a mensagem única para o aviso de contato", () => {
    // @ts-expect-error nova constante
    expect(MENSAGEM_AVISO_CONTATO).toMatch(/telefone, WhatsApp ou link/)
  })

  it('define o alfabeto sem caracteres ambíguos e tamanho do bloco', () => {
    expect(CODIGO_EDICAO.alfabeto).toBe('23456789ABCDEFGHJKMNPQRSTUVWXYZ')
    expect(CODIGO_EDICAO.tamanhoBloco).toBe(4)
    expect(CODIGO_EDICAO.alfabeto).not.toMatch(/[0O1IL]/)
  })

  it('valida o formato XXXX-XXXX pela expressão regular', () => {
    const regex = CODIGO_EDICAO.expressaoRegular ?? CODIGO_EDICAO.padrao
    expect(regex.test('2345-6789')).toBe(true)
    expect(regex.test('ABCD-EFGH')).toBe(true)
    expect(regex.test('0123-4567')).toBe(false)
    expect(regex.test('ABCD-EFG')).toBe(false)
    expect(regex.test('abcd-efgh')).toBe(false)
  })
})
