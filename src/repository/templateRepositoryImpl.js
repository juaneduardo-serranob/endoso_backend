const { getConnectionPromise } = require('../db');

class TemplateRepositoryImpl {
  /**
   * Busca una plantilla por producto y tipo de endoso
   * @param {string} product - Código del producto
   * @param {string} tipoEndoso - Tipo de endoso
   * @returns {Promise<Object|null>} Template estructurado o null si no existe
   */
  async findTemplate(product, tipoEndoso) {
    try {
      const conn = await getConnectionPromise();
      const templateRepo = conn.getRepository('Template');
      const dynamicDataRepo = conn.getRepository('DynamicDataConfig');
      const eventAppliedRepo = conn.getRepository('EventAppliedConfig');

      // Buscar template exacto
      let template = await templateRepo.findOne({
        where: {
          productCode: product,
          endorseType: tipoEndoso
        }
      });

      // Si no existe, buscar con tipo 'default'
      if (!template) {
        template = await templateRepo.findOne({
          where: {
            productCode: product,
            endorseType: 'default'
          }
        });
      }

      if (!template) {
        return null;
      }

      // Obtener configuraciones de dynamicData ordenadas
      const dynamicDataConfigs = await dynamicDataRepo.find({
        where: { templateId: template.id },
        order: { orderIndex: 'ASC' }
      });

      // Obtener configuraciones de eventApplied ordenadas
      const eventAppliedConfigs = await eventAppliedRepo.find({
        where: { templateId: template.id },
        order: { orderEvent: 'ASC' }
      });

      // Construir estructura de template
      const templateStructure = {
        product: template.productCode,
        tipoEndoso: template.endorseType,
        event: {
          description: template.eventDescription || 'SolicitarEndoso',
          dynamicData: dynamicDataConfigs.map(config => ({
            etiqueta: config.label,
            default: config.defaultValue || '',
            required: config.isRequired,
            orderIndex: config.orderIndex
          }))
        },
        eventAppliedEntities: eventAppliedConfigs.map(config => ({
          description: config.description,
          orderEvent: config.orderEvent,
          required: config.isRequired
        })),
        // Estos campos se pueden obtener de defaultValues JSON o hardcodear según necesidad
        riskUnitEntities: this._parseDefaultValues(template.defaultValues)?.riskUnitEntities || [],
        participationEntities: this._parseDefaultValues(template.defaultValues)?.participationEntities || []
      };

      return templateStructure;
    } catch (err) {
      console.error('Error consultando template desde BD:', err);
      // Fallback a archivo JSON si la BD falla
      return this._fallbackToFile(product, tipoEndoso);
    }
  }

  /**
   * Parsea los valores por defecto almacenados como JSON
   */
  _parseDefaultValues(defaultValuesText) {
    if (!defaultValuesText) return null;
    try {
      return JSON.parse(defaultValuesText);
    } catch (e) {
      return null;
    }
  }

  /**
   * Fallback a archivo JSON si la BD no está disponible
   */
  _fallbackToFile(product, tipoEndoso) {
    try {
      const fs = require('fs');
      const path = require('path');
      const dbPath = path.join(__dirname, '..', 'data', 'templates.json');
      const raw = fs.readFileSync(dbPath, 'utf8');
      const templates = JSON.parse(raw);
      return templates.find(t => 
        t.product === product && 
        (t.tipoEndoso === tipoEndoso || t.tipoEndoso === 'default')
      ) || null;
    } catch (err) {
      console.error('Error en fallback a archivo:', err);
      return null;
    }
  }
}

module.exports = TemplateRepositoryImpl;
