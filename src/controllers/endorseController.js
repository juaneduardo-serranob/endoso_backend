const EndorseRequestDto = require('../entity/EndorseRequestDto');
const EndorseResponseDto = require('../entity/EndorseResponseDto');

class EndorseController {
  constructor(endorseService) {
    this.endorseService = endorseService;
    // Vinculamos el método translate al contexto de la instancia
    this.translate = this.translate.bind(this);
  }

  async translate(request, h) {
    try {
      // Convertir y validar request
      const requestDto = new EndorseRequestDto(request.payload);
      requestDto.validate();

      // Procesar mediante servicio
      const result = await this.endorseService.translate(requestDto);
      
      // Convertir resultado a DTO respuesta
      const responseDto = new EndorseResponseDto(result);
      
      return h.response(responseDto.toJSON()).code(200);
    } catch (err) {
      console.error('Error en EndorseController.translate:', err);

      // Determinar código de error según el tipo
      let statusCode = 500;
      let errorMessage = 'Error interno del servidor';

      if (err.message && err.message.includes('Validación fallida')) {
        statusCode = 400;
        errorMessage = err.message;
      } else if (err.message && err.message.includes('Template no encontrado')) {
        statusCode = 404;
        errorMessage = err.message;
      } else if (err.message && err.message.includes('Campos requeridos faltantes')) {
        statusCode = 400;
        errorMessage = err.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      return h.response({ 
        error: errorMessage,
        statusCode,
        timestamp: new Date().toISOString()
      }).code(statusCode);
    }
  }
}

module.exports = EndorseController;
