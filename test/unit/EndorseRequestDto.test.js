const { expect } = require('chai');
const EndorseRequestDto = require('../../src/entity/EndorseRequestDto');

describe('EndorseRequestDto', () => {
  // Datos de ejemplo válidos
  const validData = {
    policyNumber: '08200000049',
    idEnvio: 5984,
    frecuencia: 'Semestral',
    tipoEndoso: 'CambioFrecuencia',
    producto: 'Rumbo',
    plan: 'PlanRumbo',
    moneda: 'Nuevo Sol',
    usuario: 'interface.servicios',
    fechaSolicitud: '2025-08-27',
    fechaCliente: '2025-08-27',
    fechaEfectiva: '2025-09-01'
  };

  describe('validate()', () => {
    it('should pass validation with valid data', () => {
      const dto = new EndorseRequestDto(validData);
      expect(() => dto.validate()).to.not.throw();
    });

    it('should throw error when producto is missing', () => {
      const data = { ...validData, producto: null };
      const dto = new EndorseRequestDto(data);
      expect(() => dto.validate()).to.throw('Producto es requerido');
    });

    it('should throw error when policyNumber is missing', () => {
      const data = { ...validData, policyNumber: null };
      const dto = new EndorseRequestDto(data);
      expect(() => dto.validate()).to.throw('PolicyNumber es requerido');
    });

    it('should throw error for invalid date format', () => {
      const data = { ...validData, fechaSolicitud: 'invalid-date' };
      const dto = new EndorseRequestDto(data);
      expect(() => dto.validate()).to.throw('Fecha de Solicitud no tiene un formato válido');
    });

    it('should throw error with multiple validation failures', () => {
      const data = { ...validData, producto: null, policyNumber: null };
      const dto = new EndorseRequestDto(data);
      expect(() => dto.validate()).to.throw(/Producto.*PolicyNumber/);
    });
  });
});