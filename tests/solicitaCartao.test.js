// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'INDIVIDUAL';

// Informe os nomes completos dos integrantes:
const integrantes = ['Iago Ronan Almino Oliveira'];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

const { solicitarCartao } = require('../src/solicitaCartao');
const { consultarInadimplencia } = require('../src/consultaCliente');

jest.mock('../src/consultaCliente', () => ({
  consultarInadimplencia: jest.fn()
}));

beforeEach(() => {
  jest.clearAllMocks();
});

// ==========================================
// A. VALIDAÇÃO DA IDADE
// ==========================================

describe('A. Validação da idade', () => {
  test('1. Deve lançar exceção para idade inferior a 18 anos', () => {
    expect(() =>
      solicitarCartao('João Silva', 17, '12345678900', 2000)
    ).toThrow('Idade inválida');
  });

  test('2. Deve lançar exceção para idade não inteira', () => {
    expect(() =>
      solicitarCartao('João Silva', 18.5, '12345678900', 2000)
    ).toThrow('Idade inválida');
  });

  test('3. Não deve consultar inadimplência quando a idade for inválida', () => {
    expect(() =>
      solicitarCartao('João Silva', 16, '12345678900', 2000)
    ).toThrow('Idade inválida');

    expect(consultarInadimplencia).not.toHaveBeenCalled();
  });

  test('4. Deve permitir análise para idade igual a 18 anos', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('João Silva', 18, '12345678900', 2000);

    expect(resultado.modalidade).toBe('Padrão');
    expect(consultarInadimplencia).toHaveBeenCalled();
  });
});

// ==========================================
// B. CONSULTA DE INADIMPLÊNCIA
// ==========================================

describe('B. Consulta de inadimplência', () => {
  test('5. Deve negar a solicitação de cliente inadimplente', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Maria Silva', 30, '12345678900', 3000);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
    expect(resultado.motivo).toBe('Cliente possui inadimplência');
  });

  test('6. Deve encaminhar o CPF corretamente para a consulta', () => {
    consultarInadimplencia.mockReturnValue(false);

    const cpf = '98765432100';

    solicitarCartao('Maria Silva', 30, cpf, 3000);

    expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
  });

  test('7. A inadimplência deve impedir aprovação mesmo com renda Premium', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Carlos Souza', 35, '12345678900', 8000);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
  });
});

// ==========================================
// C. ANÁLISE DA RENDA
// ==========================================

describe('C. Análise da renda', () => {
  test('8. Deve reprovar cliente adimplente com renda inferior a R$ 1.500', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana Costa', 25, '12345678900', 1200);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
    expect(resultado.motivo).toBe('Renda insuficiente');
  });

  test('9. Deve aprovar cartão Padrão com renda de R$ 1.500', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana Costa', 25, '12345678900', 1500);

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('10. Deve aprovar cartão Padrão com renda de R$ 4.999,99', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana Costa', 25, '12345678900', 4999.99);

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('11. Deve aprovar cartão Premium com renda de R$ 5.000', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana Costa', 25, '12345678900', 5000);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });

  test('12. Deve aprovar cartão Premium com renda superior a R$ 5.000', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana Costa', 25, '12345678900', 7500);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });
});

// ==========================================
// D. RETORNO DA FUNÇÃO
// ==========================================

describe('D. Retorno da função', () => {
  test('13. Deve retornar objeto com todos os campos esperados', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Pedro Santos', 28, '12345678900', 3000);

    expect(resultado).toHaveProperty('nome');
    expect(resultado).toHaveProperty('modalidade');
    expect(resultado).toHaveProperty('limite');
    expect(resultado).toHaveProperty('motivo');
  });

  test('14. Deve remover espaços no início e no final do nome', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao(
      '  Pedro Santos  ',
      28,
      '12345678900',
      3000
    );

    expect(resultado.nome).toBe('Pedro Santos');
  });
});
