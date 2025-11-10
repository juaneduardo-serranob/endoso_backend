/**
 * DTO para la solicitud de traducción de endoso
 */
class EndorseRequestDto {
  constructor(data) {
    this.policyNumber = data.policyNumber;
    this.idEnvio = data.idEnvio;
    this.frecuencia = data.frecuencia;
    this.tipoEndoso = data.tipoEndoso;
    this.producto = data.producto;
    this.plan = data.plan;
    this.moneda = data.moneda;
    this.usuario = data.usuario;
    this.fechaSolicitud = data.fechaSolicitud;
    this.fechaCliente = data.fechaCliente;
    this.fechaEfectiva = data.fechaEfectiva;
  }

  validate() {
    const errors = [];
    
    if (!this.producto) errors.push('Producto es requerido');
    if (!this.policyNumber) errors.push('PolicyNumber es requerido');
    if (!this.tipoEndoso) errors.push('TipoEndoso es requerido');
    if (!this.frecuencia) errors.push('Frecuencia es requerida');
    if (!this.moneda) errors.push('Moneda es requerida');
    if (!this.usuario) errors.push('Usuario es requerido');
    
    // Validar fechas
    const dateFields = {
      fechaSolicitud: 'Fecha de Solicitud',
      fechaCliente: 'Fecha de Cliente',
      fechaEfectiva: 'Fecha Efectiva'
    };

    for (const [field, label] of Object.entries(dateFields)) {
      if (!this[field]) {
        errors.push(`${label} es requerida`);
      } else {
        // Validar formato de fecha
        const date = new Date(this[field]);
        if (isNaN(date.getTime())) {
          errors.push(`${label} no tiene un formato válido (YYYY-MM-DD)`);
        }
      }
    }
    
    if (errors.length > 0) {
      const error = new Error('Validación fallida: ' + errors.join(', '));
      error.name = 'ValidationError';
      throw error;
    }

    return true;
  }
}

module.exports = EndorseRequestDto;