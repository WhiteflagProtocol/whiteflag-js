/**
 * @module main/protocol/ruleset
 * @summary Whiteflag JS main protocol ruleset module
 * @remarks This module initializes the processing rules and creates the default processing ruleset.
 */
export {
    WfProcessingRule,
    initProcessingRules,
    createDefaultRules
}

/* Dependencies */
import { WfRuntimeError, handleError } from '@whiteflagprotocol/common';
import { FunctionChain } from '@whiteflagprotocol/util';

/* Package modules */
import { WfEvent, WfEventData } from '../events.ts';
import { initAccounts } from './accounts.ts';
import { createDecodeMsgChain, initDecoding } from './decode.ts';

/* Initialization flag */
let _init: boolean = false;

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
 * Initiliazes Whiteflag processing rules
 * @returns `true` if succesfully initialized
 */
async function initProcessingRules(): Promise<boolean> {
    try {
        await Promise.all([
            initAccounts(),
            initDecoding(),
        ]);
    } catch(err) {
        handleError(err, 'Could not initialize Whiteflag processing modules');
    }
    return _init = true;
}
/**
 * Creates the default Whiteflag protocol ruleset
 * @returns an array with Whiteflag processing rule defintions
 */
function createDefaultRules(): WfProcessingRule[] {
    if (!_init) throw new WfRuntimeError('Whiteflag processing modules have not been initialized');
    return [
        {
            name: 'DecodeReceivedMessage',
            trigger: WfEvent.MESSAGE_RECEIVED,
            event: WfEvent.MESSAGE_DECODED,
            chain: createDecodeMsgChain(),
        }
    ]
}
