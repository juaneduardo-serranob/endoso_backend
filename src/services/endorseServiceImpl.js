const EndorseService = require('./endorseService');
const TemplateRepository = require('../repository/templateRepositoryImpl');
const EndorseMapper = require('../mappers/EndorseMapper');

class EndorseServiceImpl extends EndorseService {
  constructor(templateRepository = new TemplateRepository(), endorseMapper = new EndorseMapper()) {
    super();
    this.templateRepository = templateRepository;
    this.endorseMapper = endorseMapper;
  }

  async translate(input) {
    const product = input.producto;
    const tipoEndoso = input.tipoEndoso || 'default';

    const template = await this.templateRepository.findTemplate(product, tipoEndoso);
    if (!template) throw new Error(`Template no encontrado para producto=${product} tipoEndoso=${tipoEndoso}`);

    // Use mapper (works with plain object)
    return this.endorseMapper.toResponseDto(input, template);
  }
}

module.exports = EndorseServiceImpl;
