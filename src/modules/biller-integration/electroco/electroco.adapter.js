import { ADAPTER_CODE } from '../../../shared/contracts/data-shapes.js';
import { NotConnectedAdapter } from '../core/not-connected.adapter.js';

/** Placeholder until #41. Replace "extends" with the three real BillerGateway methods. */
export class ElectroCoAdapter extends NotConnectedAdapter {
  code = ADAPTER_CODE.ELECTROCO;
}
