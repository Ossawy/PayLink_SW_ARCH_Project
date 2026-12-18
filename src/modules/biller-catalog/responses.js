import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class BillerDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, example: 'ELECTROCO' })
  code;

  @ApiProperty({ type: String, example: 'ElectroCo' })
  name;

  @ApiProperty({ type: String, example: 'ELECTROCO' })
  adapterCode;

  @ApiProperty({ type: Boolean })
  active;
}

export class BillerServiceDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, example: 'Electricity' })
  name;

  @ApiProperty({ type: String, format: 'uuid' })
  categoryId;

  @ApiProperty({ type: [String], example: ['meterNumber'] })
  requiredInputFields;

  @ApiProperty({ type: String, nullable: true, example: '5.00' })
  minAmount;

  @ApiProperty({ type: String, nullable: true, example: '5000.00' })
  maxAmount;
}

export class BillerDetailsDto extends BillerDto {
  @ApiProperty({ type: [BillerServiceDto] })
  services;
}

export class SavedServiceDto extends BillerServiceDto {
  @ApiProperty({ type: String, format: 'uuid' })
  billerId;

  @ApiProperty({ type: Boolean })
  active;
}

export class ChangeBillerDto {
  @ApiProperty({ type: String, required: false, example: 'ELECTROCO' })
  code;

  @ApiProperty({ type: String, required: false, example: 'ElectroCo' })
  name;

  @ApiProperty({ type: String, required: false, example: 'ELECTROCO' })
  adapterCode;

  @ApiProperty({ type: Boolean, required: false })
  active;

  @ApiProperty({ type: String, example: 'A new contract', description: '1 to 500 characters, saved in the audit log' })
  reason;
}

export class NewBillerDto extends ChangeBillerDto {
  @ApiProperty({ type: String, example: 'ELECTROCO' })
  code;

  @ApiProperty({ type: String, example: 'ElectroCo' })
  name;

  @ApiProperty({ type: String, example: 'ELECTROCO' })
  adapterCode;
}

export class ChangeServiceDto {
  @ApiProperty({ type: String, format: 'uuid', required: false })
  categoryId;

  @ApiProperty({ type: String, required: false, example: 'Electricity' })
  name;

  @ApiProperty({ type: [String], required: false, example: ['meterNumber'] })
  requiredInputFields;

  @ApiProperty({ type: String, required: false, nullable: true, example: '5.00' })
  minAmount;

  @ApiProperty({ type: String, required: false, nullable: true, example: '5000.00' })
  maxAmount;

  @ApiProperty({ type: Boolean, required: false })
  active;

  @ApiProperty({ type: String, example: 'A new contract', description: '1 to 500 characters, saved in the audit log' })
  reason;
}

export class NewServiceDto extends ChangeServiceDto {
  @ApiProperty({ type: String, format: 'uuid' })
  categoryId;

  @ApiProperty({ type: String, example: 'Electricity' })
  name;

  @ApiProperty({ type: [String], example: ['meterNumber'] })
  requiredInputFields;
}
