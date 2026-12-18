import {
  BadRequestException, Bind, Body, Controller, Dependencies, HttpCode, NotFoundException, Post, Req, UnauthorizedException,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { TopUpNetCallbackService } from './callback.service.js';

@ApiExcludeController()
@Controller('callbacks')
@Dependencies(TopUpNetCallbackService)
export class TopUpNetCallbackController {
  constructor(callbacks) {
    this.callbacks = callbacks;
  }

  @Post('topupnet')
  @HttpCode(200)
  @Bind(Req(), Body())
  async topupnet(request, body) {
    const rawBody = Buffer.isBuffer(request.rawBody)
      ? request.rawBody.toString('utf8')
      : request.rawBody ?? JSON.stringify(body ?? {});
    const result = await this.callbacks.receive({
      body,
      rawBody,
      signature: request.headers['x-topupnet-signature'],
    });
    if (result.reason === 'INVALID_SIGNATURE') throw new UnauthorizedException('Invalid callback signature');
    if (result.reason === 'INVALID_PAYLOAD') throw new BadRequestException('Invalid callback payload');
    if (result.reason === 'UNMATCHED') throw new NotFoundException('Payment not found');
    return { status: result.status, processed: result.processed, receiptId: result.receiptId };
  }
}
