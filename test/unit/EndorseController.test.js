const request = require('supertest');
const { describe, it, before, after } = require('mocha');
const { expect } = require('chai');
const { createServer } = require('../src/server');

describe('Endorse API', () => {
  let server;

  before(async () => {
    server = await createServer();
  });

  after(async () => {
    await server.stop();
  });

  describe('POST /endorse/translate', () => {
    it('should translate endorse request to structured format', async () => {
      const requestData = {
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

      const response = await request(server.listener)
        .post('/endorse/translate')
        .send(requestData)
        .expect(200);

      expect(response.body).to.have.property('policyNumber', requestData.policyNumber);
      expect(response.body).to.have.property('eventEntity');
      expect(response.body.eventEntity).to.have.property('dynamicData');
      expect(response.body.eventEntity.dynamicData).to.be.an('array');
    });
  });
});