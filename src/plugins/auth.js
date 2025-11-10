const jwt = require('@hapi/jwt');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_ALGORITHM = 'HS256';

/**
 * Plugin de autenticación JWT para Hapi
 */
const authPlugin = {
  name: 'auth',
  version: '1.0.0',
  register: async (server) => {
    // Registrar estrategia JWT
    await server.register(jwt);

    server.auth.strategy('jwt', 'jwt', {
      keys: JWT_SECRET,
      verify: {
        aud: false,
        iss: false,
        sub: false,
        nbf: true,
        exp: true,
        maxAgeSec: 14400, // 4 horas
        timeSkewSec: 15
      },
      validate: (artifacts, request, h) => {
        return {
          isValid: true,
          credentials: {
            user: artifacts.decoded.payload.user || 'anonymous',
            scope: artifacts.decoded.payload.scope || []
          }
        };
      }
    });

    // Estrategia opcional (para rutas públicas)
    server.auth.strategy('optional-jwt', 'jwt', {
      keys: JWT_SECRET,
      verify: {
        aud: false,
        iss: false,
        sub: false,
        nbf: true,
        exp: true,
        maxAgeSec: 14400,
        timeSkewSec: 15
      },
      validate: (artifacts, request, h) => {
        return {
          isValid: true,
          credentials: {
            user: artifacts.decoded.payload.user || 'anonymous',
            scope: artifacts.decoded.payload.scope || []
          }
        };
      }
    });

    console.log('✅ JWT authentication plugin registered');
  }
};

/**
 * Genera un token JWT para testing
 * @param {Object} payload - Datos del usuario
 * @returns {string} Token JWT
 */
function generateToken(payload = {}) {
  return jwt.token.generate(
    {
      user: payload.user || 'test-user',
      scope: payload.scope || ['user'],
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (4 * 60 * 60) // 4 horas
    },
    {
      key: JWT_SECRET,
      algorithm: JWT_ALGORITHM
    }
  );
}

module.exports = {
  authPlugin,
  generateToken,
  JWT_SECRET
};

