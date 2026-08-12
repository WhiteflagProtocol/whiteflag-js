/**
 * @module main/protocol/ruleset
 * @summary Whiteflag JS main protocol ruleset module
 * @remarks This module initializes the processing rules and creates the default processing ruleset.
 */
export { WfProcessingRule, initProcessingRules, createDefaultRules };
import { FunctionChain } from '@whiteflagprotocol/util';
import { WfEvent, WfEventData } from '../events.ts';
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
    chain: FunctionChain<WfEventData>;
}
/**
 * Initiliazes Whiteflag processing rules
 * @returns `true` if succesfully initialized
 */
declare function initProcessingRules(): Promise<boolean>;
/**
 * Creates the default Whiteflag protocol ruleset
 * @returns an array with Whiteflag processing rule defintions
 */
declare function createDefaultRules(): WfProcessingRule[];
