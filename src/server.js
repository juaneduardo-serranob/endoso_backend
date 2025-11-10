const Hapi = require('@hapi/hapi');
const routes = require('./routes/index');
const { getConnectionPromise } = require('./db');
const { authPlugin, generateToken } = require('./plugins/auth');

const init = async () => {
  // Inicializar conexión a BD
  try {
    console.log('🔌 Conectando a la base de datos...');
    await getConnectionPromise();
    console.log('✅ Conexión a BD establecida');
  } catch (err) {
    console.error('❌ Error conectando a BD:', err.message);
    console.warn('⚠️  Continuando sin BD (usará fallback a archivos)');
  }

  const server = Hapi.server({
    port: process.env.PORT || 3000,
    host: '0.0.0.0',
    routes: {
      cors: {
        origin: ['*'],
        headers: ['Accept', 'Content-Type', 'Authorization'],
        credentials: true
      }
    }
  });

  // Registrar plugin de autenticación (opcional, si falla continúa sin JWT)
  try {
    await server.register(authPlugin);
  } catch (err) {
    console.warn('⚠️  No se pudo registrar plugin de autenticación JWT:', err.message);
    console.warn('⚠️  Continuando sin autenticación JWT');
  }

  // Registrar rutas
  console.log(`\n📝 Registrando ${routes.length} rutas...`);
  routes.forEach((route, index) => {
    console.log(`   ${index + 1}. ${route.method} ${route.path}`);
  });
  server.route(routes);
  console.log(`✅ ${routes.length} rutas registradas exitosamente\n`);

  // Ruta para generar token de prueba (solo en desarrollo)
  if (process.env.NODE_ENV !== 'production') {
    server.route({
      method: 'POST',
      path: '/api/v1/auth/token',
      handler: (request, h) => {
        const token = generateToken({
          user: request.payload?.user || 'test-user',
          scope: request.payload?.scope || ['user']
        });
        return h.response({ token }).code(200);
      },
      options: {
        auth: false,
        tags: ['api', 'v1', 'auth'],
        description: 'Genera un token JWT para testing (solo desarrollo)'
      }
    });
  }

  // Ruta de health check
  server.route({
    method: 'GET',
    path: '/health',
    handler: (request, h) => {
      return h.response({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'endorse-translator'
      }).code(200);
    }
  });

  await server.start();
  console.log('🚀 Server running on %s', server.info.uri);
  console.log('📋 Available routes:');
  routes.forEach(route => {
    console.log(`   ${route.method} ${route.path}`);
  });
  console.log(`\n✅ Total routes registered: ${routes.length}`);
  console.log(`✅ Health check: GET /health`);
  console.log(`✅ Auth token: POST /api/v1/auth/token`);
};

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled rejection:', err);
  process.exit(1);
});

init();
