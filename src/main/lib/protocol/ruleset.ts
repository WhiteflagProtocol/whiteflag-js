/**
 * @module main/protocol/chains
 * @summary Whiteflag JS main processing chains interface
 * @remarks This module provides the default processing chains.
 */
export {
    WfProcessingRule,
    createDefaultRuleset
}

/* Dependencies */
import { FunctionChain } from '@whiteflagprotocol/util';

/* Package modules */
import { WfEvent, WfEventData } from '../events.ts';
import { createDecodeMsgChain } from './decode.ts';

/* MODULE DECLARATIONS */
/**
 * Whiteflag processing rule defintion structure
 */
interface WfProcessingRule {
    /** A unqiue short descriptive name
     *  identifying the processing rule */
    name: string;
    /** The protocol event that
     *  triggers the processing rule */
    trigger: WfEvent;
    /** The event that is emitted when
     *  the processing rule completes */
    event: WfEvent;
    /** The function chain implements the processing rule
        and will be executed when the rule is triggered */
    chain: FunctionChain<WfEventData>
}

/* MAIN FUNCTIONS */
/**
 * Creates the default Whiteflag processing chain
 * @returns Creates
 */
async function createDefaultRuleset(): Promise<WfProcessingRule[]> {
    return [
        {
            name: 'DecodeReceivedMessage',
            trigger: WfEvent.MESSAGE_RECEIVED,
            event: WfEvent.MESSAGE_DECODED,
            chain: await createDecodeMsgChain(),
        }
    ]
}
