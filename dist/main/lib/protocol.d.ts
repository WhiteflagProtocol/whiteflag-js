/**
 * @module main/protocol
 * @summary Whiteflag JS protocol invoker module
 */
export { WfProtocol, WfProcessingRule };
import { WfProcessingRule } from './protocol/ruleset.ts';
/**
 * The Whiteflag protocol layer
 * @remarks This class represents the Whiteflag protocol layer. It is
 * implemented as a set of processing rules. A rule consists of
 * 1. a protocol event (as defined by `WfEvents`) that triggers the rule,
 * 2. a chain of functions (created with the `FunctionChain` class) that
 * executes the rule by operating on the provided data, and finally
 * 3. a protocol event that is emitted with the resulting data when the
 * rule succesfully completes.
 */
declare class WfProtocol {
    #private;
    /**
     * Constructs the Whiteflag protocol layer
     * @param sit the singleton instantiation token
     */
    private constructor();
    /**
     * Initializes the Whiteflag protocol layer
     * @returns the Whiteflag protocol layer singular instance
     * @throws if called before Whiteflag state has been initialized
     * @todo Create the default processing rules
     */
    static init(): Promise<WfProtocol>;
    /**
     * Gets the Whiteflag protocol protocol layer
     * @returns the Whiteflag protocol protocol layer singular instance
     * @throws if the Whiteflag protocol layer has not been initialized
     */
    static getInstance(): WfProtocol;
    /**
     * Waits for the initialized Whiteflag protocol layer
     * @returns the Whiteflag protocol layer singular instance
     * @remarks This is a safer method to get the Whiteflag protocol layer
     * instance, because it waits for the Whiteflag protocol layer to have
     * been initialized.
     */
    static readyInstance(): Promise<WfProtocol>;
    /**
     * Indicates if the Whiteflag protocol layer has been initialzed
     */
    static isInitialized(): boolean;
    /**
     * Adds a processing rule
     * @param rule the processing rule to add
     * @returns `true` if rule has been added, else `false`
     */
    addRule(rule: WfProcessingRule): boolean;
    /**
     * Adds multiple processing rules
     * @param rules the Whiteflag processing rule set to add
     * @returns a corresponding array with `true` for a rule has been added, and `false` if not
     */
    addRuleSet(rules: WfProcessingRule[]): boolean[];
    /**
     * Removes a processing rule
     * @param rule the Whiteflag processing rule to remove
     * @returns `true` if rule has been removed, or `false` if the rule did not exist
     */
    removeRule(rule: WfProcessingRule): boolean;
    /**
     * Removes multiple processing rules
     * @param rules the Whiteflag processing rule set to remove
     * @returns a corresponding array with `true` for a rule has been removed, and `false` if not
     */
    removeRuleSet(rules: WfProcessingRule[]): boolean[];
}
