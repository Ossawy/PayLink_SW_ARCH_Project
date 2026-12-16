import { ADAPTER_CODE } from '../../../shared/contracts/data-shapes.js';
import { NotConnectedAdapter } from '../core/not-connected.adapter.js';

/** Placeholder until #52. Replace "extends" with the three real BillerGateway methods. */
export class AquaCoAdapter extends NotConnectedAdapter {
  code = ADAPTER_CODE.AQUACO;
}
