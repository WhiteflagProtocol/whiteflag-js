export { initProcessingRules, createDefaultRules };
import { WfRuntimeError, handleError } from '@whiteflagprotocol/common';
import { WfEvent } from "../events.js";
import { initAccounts } from "./accounts.js";
import { createDecodeMsgChain, initDecoding } from "./decode.js";
let _init = false;
async function initProcessingRules() {
    try {
        await Promise.all([
            initAccounts(),
            initDecoding(),
        ]);
    }
    catch (err) {
        handleError(err, 'Could not initialize Whiteflag processing modules');
    }
    return _init = true;
}
function createDefaultRules() {
    if (!_init)
        throw new WfRuntimeError('Whiteflag processing modules have not been initialized');
    return [
        {
            name: 'DecodeReceivedMessage',
            trigger: WfEvent.MESSAGE_RECEIVED,
            event: WfEvent.MESSAGE_DECODED,
            chain: createDecodeMsgChain(),
        }
    ];
}
