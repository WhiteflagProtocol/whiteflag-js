/**
 * @module main/processing/decode
 * @summary Whiteflag JS default decoding processing chain module
 * @todo Deal with initialization of dependecies
 * @todo Complete decoding functions
 */
export { createDecodeMsgChain };
import { FunctionChain } from '@whiteflagprotocol/util';
/**
 * Create processing chain to decode an incoming message
 */
declare function createDecodeMsgChain(): Promise<FunctionChain<any>>;
