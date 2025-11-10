require('reflect-metadata');
const fs = require('fs');
const path = require('path');
const { getConnectionPromise } = require('../src/db');

async function seed() {
  // Leer plantillas existentes
  const dbPath = path.join(__dirname, '..', 'src', 'data', 'templates.json');
  const raw = fs.readFileSync(dbPath, 'utf8');
  const templates = JSON.parse(raw);

  const conn = await getConnectionPromise();

  for (const t of templates) {
    try {
      // Crear o actualizar template
      const templateRepo = conn.getRepository('Template');
      let template = await templateRepo.findOne({ 
        where: { 
          productCode: t.product, 
          endorseType: t.tipoEndoso 
        } 
      });

      const templateData = {
        productCode: t.product,
        endorseType: t.tipoEndoso,
        eventDescription: t.event?.description || 'SolicitarEndoso',
        defaultValues: JSON.stringify({
          riskUnitEntities: t.riskUnitEntities || [],
          participationEntities: t.participationEntities || []
        })
      };

      if (!template) {
        template = await templateRepo.save(templateData);
        console.log('✅ Created template:', t.product, t.tipoEndoso);
      } else {
        await templateRepo.update(template.id, templateData);
        console.log('✅ Updated template:', t.product, t.tipoEndoso);
      }

      // Crear o actualizar dynamic data configs
      const dynamicRepo = conn.getRepository('DynamicDataConfig');
      await dynamicRepo.delete({ templateId: template.id });

      if (t.event && t.event.dynamicData) {
        for (const [index, dynamicData] of t.event.dynamicData.entries()) {
          await dynamicRepo.save({
            templateId: template.id,
            label: dynamicData.etiqueta,
            orderIndex: index + 1,
            defaultValue: dynamicData.default || '',
            isRequired: dynamicData.required !== false
          });
        }
        console.log(`   - Added ${t.event.dynamicData.length} dynamic data configs`);
      }

      // Crear o actualizar event applied configs
      const eventRepo = conn.getRepository('EventAppliedConfig');
      await eventRepo.delete({ templateId: template.id });

      if (t.eventAppliedEntities && t.eventAppliedEntities.length > 0) {
        for (const event of t.eventAppliedEntities) {
          await eventRepo.save({
            templateId: template.id,
            description: event.description,
            orderEvent: event.orderEvent || 1,
            isRequired: event.required !== false
          });
        }
        console.log(`   - Added ${t.eventAppliedEntities.length} event applied configs`);
      }

      console.log('✅ Updated configurations for:', t.product, t.tipoEndoso, '\n');
    } catch (err) {
      console.error('❌ Error processing template:', t.product, t.tipoEndoso, err.message);
    }
  }

  console.log('🎉 Seed completed successfully!');
  await conn.close();
  process.exit(0);
}

seed().catch(err => { 
  console.error('❌ Fatal error:', err); 
  process.exit(2); 
});
