const EndorseService = require('../src/services/endorseServiceImpl');

async function run() {
  const input = {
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

  try {
    // Crear instancia del servicio
    const endorseService = new EndorseService();
    
    // Llamar al método translate
    const out = await endorseService.translate(input);
    console.log('Output:', JSON.stringify(out, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(2);
  }
}

run();
