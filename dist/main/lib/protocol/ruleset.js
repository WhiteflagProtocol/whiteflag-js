export { createDefaultRuleset };
import { WfEvent } from "../events.js";
import { createDecodeMsgChain } from "./decode.js";
async function createDefaultRuleset() {
    return [
        {
            name: 'DecodeReceivedMessage',
            trigger: WfEvent.MESSAGE_RECEIVED,
            event: WfEvent.MESSAGE_DECODED,
            chain: await createDecodeMsgChain(),
        }
    ];
}
