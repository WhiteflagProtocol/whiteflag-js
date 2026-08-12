/**
 * @module main/processing/decode
 * @summary Whiteflag JS main decoding module
 * @todo Complete decoding functions
 */
export { initDecoding, createDecodeMsgChain };
import { FunctionChain } from '@whiteflagprotocol/util';
/**
 * Initializes the decoding processing module
 * @returns `true` if succesfully initialized
 */
declare function initDecoding(): Promise<boolean>;
/**
 * Create processing chain to decode an incoming message
 */
declare function createDecodeMsgChain(): FunctionChain<any>;
