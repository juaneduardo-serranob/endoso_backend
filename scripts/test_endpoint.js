const http = require('http');

const testData = {
  policyNumber: "0859834",
  producto: "Rumbo",
  tipoEndoso: "CambioFrecuencia",
  frecuencia: "Semestral",
  moneda: "USD",
  usuario: "Juan Pérez",
  fechaSolicitud: "2025-08-27",
  fechaCliente: "2025-08-27",
  fechaEfectiva: "2025-08-27",
  idEnvio: "12345"
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/v1/endorse/translate',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🧪 Probando endpoint /api/v1/endorse/translate...\n');
console.log('📤 Request:');
console.log(JSON.stringify(testData, null, 2));
console.log('\n⏳ Enviando petición...\n');

const req = http.request(options, (res) => {
  let data = '';

  console.log(`📥 Status: ${res.statusCode} ${res.statusMessage}`);
  console.log(`📋 Headers:`, res.headers);
  console.log('\n📦 Response Body:\n');

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      console.log(JSON.stringify(jsonData, null, 2));
      
      if (res.statusCode === 200) {
        console.log('\n✅ ¡Prueba exitosa! El endpoint funciona correctamente.');
        
        // Validar estructura de respuesta
        if (jsonData.policyNumber && jsonData.eventEntity && jsonData.eventEntity.dynamicData) {
          console.log('✅ Estructura de respuesta válida');
          console.log(`✅ DynamicData items: ${jsonData.eventEntity.dynamicData.length}`);
        }
      } else {
        console.log(`\n❌ Error: ${jsonData.error || 'Error desconocido'}`);
      }
    } catch (e) {
      console.log(data);
      console.log(`\n⚠️  No se pudo parsear la respuesta como JSON: ${e.message}`);
    }
    
    process.exit(res.statusCode === 200 ? 0 : 1);
  });
});

req.on('error', (e) => {
  console.error(`\n❌ Error en la petición: ${e.message}`);
  console.error('💡 Asegúrate de que el servidor esté ejecutándose (npm start)');
  process.exit(1);
});

req.write(postData);
req.end();

