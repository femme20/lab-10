import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class PositiveIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    // Reject '0', '-1', '1abc', decimals, and unsafe integers.
    if (!/^[1-9]\d*$/.test(value)) throw new BadRequestException('ID must be a positive integer');
    const id = Number(value);
    if (!Number.isSafeInteger(id)) throw new BadRequestException('ID exceeds safe integer range');
    return id;
  }
}
