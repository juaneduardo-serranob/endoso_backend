const EndorseController = require('../controllers/endorseController');
const EndorseServiceImpl = require('../services/endorseServiceImpl');
const TemplateRepository = require('../repository/templateRepositoryImpl');
const EndorseMapper = require('../mappers/EndorseMapper');

const endorseService = new EndorseServiceImpl(
  new TemplateRepository(),
  new EndorseMapper()
);
const endorseController = new EndorseController(endorseService);

// Rutas versionadas
module.exports = [
  // API v1
  {
    method: 'POST',
    path: '/api/v1/endorse/translate',
    handler: endorseController.translate,
    options: {
      auth: process.env.REQUIRE_AUTH === 'true' ? 'jwt' : false,
      tags: ['api', 'v1', 'endorse'],
      description: 'Traduce un endoso de formato plano a formato estructurado',
      notes: 'Recibe un JSON plano y lo transforma según la plantilla configurada'
    }
  },
  // Mantener compatibilidad con ruta sin versión (deprecated)
  {
    method: 'POST',
    path: '/endorse/translate',
    handler: endorseController.translate,
    options: {
      tags: ['api', 'deprecated'],
      description: 'Ruta legacy sin versionamiento (usar /api/v1/endorse/translate)'
    }
  }
];
