/**
 * DTO para la respuesta estructurada de endoso
 */
class EndorseResponseDto {
  constructor(data) {
    this.policyNumber = data.policyNumber;
    this.idEnvio = data.idEnvio;
    this.financialPlansEntity = data.financialPlansEntity;
    this.currency = data.currency;
    this.productEntity = data.productEntity;
    this.eventEntity = data.eventEntity;
    this.eventAppliedEntities = data.eventAppliedEntities;
    this.riskUnitEntities = data.riskUnitEntities;
    this.participationEntities = data.participationEntities;
  }

  toJSON() {
    return {
      policyNumber: this.policyNumber,
      idEnvio: this.idEnvio,
      financialPlansEntity: this.financialPlansEntity,
      currency: this.currency,
      productEntity: this.productEntity,
      eventEntity: this.eventEntity,
      eventAppliedEntities: this.eventAppliedEntities,
      riskUnitEntities: this.riskUnitEntities,
      participationEntities: this.participationEntities
    };
  }
}

module.exports = EndorseResponseDto;