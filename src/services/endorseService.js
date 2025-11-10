/**
 * Contrato base para servicios de endoso.
 * Aplicando principios SOLID, en particular:
 * - Interface Segregation / Dependency Inversion: los controladores dependen
 *   de esta abstracción en lugar de la implementación concreta.
 */
class EndorseService {
  /**
   * @param {import('../entity/EndorseRequestDto')} _input
   * @returns {Promise<object>}
   */
  async translate(_input) {
    throw new Error('Método translate() no implementado');
  }
}

module.exports = EndorseService;

