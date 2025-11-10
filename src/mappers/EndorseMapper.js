/**
 * Mapper para transformar request de endoso a formato estructurado del core
 */
class EndorseMapper {
  /**
   * Mapea un request DTO a la estructura de respuesta usando la plantilla
   * @param {Object} requestDto - DTO con los datos del request
   * @param {Object} template - Plantilla con configuración de campos
   * @returns {Object} JSON estructurado para el core
   * @throws {Error} Si hay campos requeridos faltantes
   */
  toResponseDto(requestDto, template) {
    // Validar campos requeridos en la plantilla
    this._validateRequiredFields(requestDto, template);

    // Construir respuesta base
    const response = {
      policyNumber: requestDto.policyNumber,
      idEnvio: requestDto.idEnvio,
      financialPlansEntity: { 
        description: requestDto.frecuencia 
      },
      currency: { 
        description: requestDto.moneda 
      },
      productEntity: { 
        description: requestDto.producto 
      },
      eventEntity: {
        description: template.event.description,
        dynamicData: []
      },
      eventAppliedEntities: template.eventAppliedEntities || [],
      riskUnitEntities: template.riskUnitEntities || [],
      participationEntities: template.participationEntities || []
    };

    // Mapear dynamicData según etiquetas, respetando el orden de la plantilla
    for (const item of template.event.dynamicData) {
      let value = this._mapFieldValue(item.etiqueta, requestDto, item.default);
      
      response.eventEntity.dynamicData.push({ 
        etiqueta: item.etiqueta, 
        value 
      });
    }

    return response;
  }

  /**
   * Obtiene el valor raw de un campo sin aplicar default
   * @param {string} etiqueta - Etiqueta del campo
   * @param {Object} requestDto - DTO con los datos
   * @returns {string|undefined} Valor raw o undefined
   */
  _getRawFieldValue(etiqueta, requestDto) {
    const fieldMapping = {
      'ProductosVida': requestDto.producto,
      'NombreUsuario': requestDto.usuario,
      'NumeroPolizaEndoso': requestDto.policyNumber,
      'FechaSolicitud': requestDto.fechaSolicitud,
      'FechaCliente': requestDto.fechaCliente,
      'FechaEfectiva': requestDto.fechaEfectiva,
      'TipoEndosoPol': requestDto.tipoEndoso,
      'ResponsableAtencion': requestDto.responsableAtencion,
      'EndosoModifPrima': requestDto.endosoModifPrima,
      'InicioVigenciaEndoso': requestDto.inicioVigenciaEndoso,
      'TipoVigenciaEndoso': requestDto.tipoVigenciaEndoso,
      'EndososSimplesSACRumbo': requestDto.endososSimplesSACRumbo
    };

    return fieldMapping[etiqueta];
  }

  /**
   * Mapea el valor de un campo según su etiqueta
   * @param {string} etiqueta - Etiqueta del campo
   * @param {Object} requestDto - DTO con los datos
   * @param {string} defaultValue - Valor por defecto
   * @returns {string} Valor mapeado
   */
  _mapFieldValue(etiqueta, requestDto, defaultValue = '') {
    const rawValue = this._getRawFieldValue(etiqueta, requestDto);
    return rawValue || defaultValue || '';
  }

  /**
   * Valida que los campos requeridos estén presentes
   * @param {Object} requestDto - DTO con los datos
   * @param {Object} template - Plantilla con configuración
   * @throws {Error} Si hay campos requeridos faltantes
   */
  _validateRequiredFields(requestDto, template) {
    const missingFields = [];
    
    // Validar campos base requeridos
    if (!requestDto.policyNumber) missingFields.push('policyNumber');
    if (!requestDto.producto) missingFields.push('producto');
    if (!requestDto.frecuencia) missingFields.push('frecuencia');
    if (!requestDto.moneda) missingFields.push('moneda');

    // Validar campos dinámicos requeridos según la plantilla
    if (template.event && template.event.dynamicData) {
      for (const item of template.event.dynamicData) {
        const isRequired = item.required !== false; // Por defecto es requerido si no se especifica
        if (!isRequired) {
          continue;
        }

        const rawValue = this._getRawFieldValue(item.etiqueta, requestDto);
        const hasRawValue = rawValue !== undefined && rawValue !== null && String(rawValue).trim() !== '';

        // Revisar si existe valor por defecto configurado en la plantilla
        const defaultValue = item.default ?? item.defaultValue;
        const hasDefaultValue = defaultValue !== undefined && defaultValue !== null;

        if (!hasRawValue && !hasDefaultValue) {
          missingFields.push(`dynamicData.${item.etiqueta}`);
        }
      }
    }

    if (missingFields.length > 0) {
      throw new Error(`Campos requeridos faltantes: ${missingFields.join(', ')}`);
    }
  }
}

module.exports = EndorseMapper;
