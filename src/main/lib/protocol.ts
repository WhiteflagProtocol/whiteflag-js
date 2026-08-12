'use strict';
/**
 * @module main/protocol
 * @summary Whiteflag JS main protocol module
 */
export {
    WfProtocol,
    WfProcessingRule
};

/* Dependencies */
import { WfErrorCode, WfProtocolError, WfRuntimeError } from '@whiteflagprotocol/common';
import { ready } from '@whiteflagprotocol/util';

/* Package modules */
import { WfEvent, WfEventEmitter, WfEventData, WfEventDataType } from './events.ts';
import { WfNetwork } from './network.ts';
import { WfState } from './state.ts';
import { WfProcessingRule, createDefaultRules, initProcessingRules } from './protocol/ruleset.ts';

/* Related singleton classes */
const wfEvent: WfEventEmitter = WfEventEmitter.getInstance();

/* Constants */
const TIMEOUT = 10000;

/* MODULE DECLARATIONS */
/** Function that invokes a Whiteflag protocol rule */
type WfRuleInvoker = (data: WfEventData) => void;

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
class WfProtocol {
    /* CLASS PROPERTIES */
    /** Singleton instantiation token */
    static readonly #sit: Symbol = Symbol('WfProtocol');
    /** Property to keep a single instance of the class */
    static #instance: WfProtocol;   // NOSONAR typescript:S1444
    /** The processing rules */
    readonly #rules: Map<WfProcessingRule, WfRuleInvoker> = new Map();

    /* CONSTRUCTOR AND STATIC FACTORY METHODS */
    /**
     * Constructs the Whiteflag protocol layer
     * @param sit the singleton instantiation token
     */
    private constructor(sit: Symbol) {
        if (sit !== WfProtocol.#sit) {
            throw new WfRuntimeError('Cannot directly instantiate Whiteflag protocol layer');
        }
        if (!WfState.isInitialized()) {
            throw new WfRuntimeError('Whiteflag state must be initialized before the Whiteflag protocol layer');
        }
        if (!WfNetwork.isInitialized()) {
            throw new WfRuntimeError('Whiteflag blockchain network layer must be initialized before the Whiteflag protocol layer');
        }
        Object.freeze(this);
    }
    /**
     * Initializes the Whiteflag protocol layer
     * @returns the Whiteflag protocol layer singular instance
     * @throws if called before Whiteflag state has been initialized
     * @todo Create the default processing rules
     */
    public static async init(): Promise<WfProtocol> {
        /* Cannot initialize again */
        if (this.#instance) {
            throw new WfRuntimeError('Whiteflag protocol layer has already been initialized');
        }
        /* Create protocol layer */
        await initProcessingRules();
        this.#instance = new WfProtocol(this.#sit);
        this.#instance.addRuleSet(createDefaultRules());

        /* All done */
        wfEvent.emit(WfEvent.PROTOCOL_INITIALIZED, this.#instance);
        return this.#instance;
    }
    /**
     * Gets the Whiteflag protocol protocol layer
     * @returns the Whiteflag protocol protocol layer singular instance
     * @throws if the Whiteflag protocol layer has not been initialized
     */
    public static getInstance(): WfProtocol {
        if (!this.#instance) {
            throw new WfRuntimeError('Whiteflag protocol layer has not been been initialized');
        }
        return this.#instance;
    }
    /**
     * Waits for the initialized Whiteflag protocol layer
     * @returns the Whiteflag protocol layer singular instance
     * @remarks This is a safer method to get the Whiteflag protocol layer
     * instance, because it waits for the Whiteflag protocol layer to have
     * been initialized.
     */
    public static async readyInstance(): Promise<WfProtocol> {
        await ready(this.#instance, 'Timeout waiting for Whiteflag protocol layer to initialize', TIMEOUT);
        return this.#instance;
    }

    /* STATIC METHODS */
    /**
     * Indicates if the Whiteflag protocol layer has been initialzed
     */
    public static isInitialized(): boolean {
        return !!this.#instance;
    }

    /* PUBLIC METHODS */
    /**
     * Adds a processing rule
     * @param rule the processing rule to add
     * @returns `true` if rule has been added, else `false`
     */
    public addRule(rule: WfProcessingRule): boolean {
        if (this.#rules.has(rule)) return false;

        /* Create invoker for the rule */
        const invoker = this.#createInvoker(rule);

        /* Store and activate rule and invoker */
        this.#rules.set(rule, invoker);
        wfEvent.addListener(rule.trigger, invoker);
        return true;
    }
    /**
     * Adds multiple processing rules
     * @param rules the Whiteflag processing rule set to add
     * @returns a corresponding array with `true` for a rule has been added, and `false` if not
     */
    public addRuleSet(rules: WfProcessingRule[]): boolean[] {
        return rules.map(this.addRule);
    }
    /**
     * Removes a processing rule
     * @param rule the Whiteflag processing rule to remove
     * @returns `true` if rule has been removed, or `false` if the rule did not exist
     */
    public removeRule(rule: WfProcessingRule): boolean {
        const invoker = this.#rules.get(rule);
        if (!invoker) return false;

        /* Deactivate and remove rule and invoker */
        wfEvent.removeListener(rule.trigger, invoker);
        return this.#rules.delete(rule);
    }
    /**
     * Removes multiple processing rules
     * @param rules the Whiteflag processing rule set to remove
     * @returns a corresponding array with `true` for a rule has been removed, and `false` if not
     */
    public removeRuleSet(rules: WfProcessingRule[]): boolean[] {
        return rules.map(this.removeRule);
    }

    /* PRIVATE METHODS */
    /**
     * Creates an invoker function for the function chain of a processing rule
     * @param rule the rule to create an invoker function for
     * @returns an invoker function
     * @remarks The invoker executes the function chain of the rule and
     * emits the protocol event with the resulting data upon completion.
     */
    #createInvoker(rule: WfProcessingRule): WfRuleInvoker {
        return function(data: WfEventData) {
            rule.chain.execute(data).then(result => {
                if (result instanceof Error) return wfEvent.emit(WfEvent.ERROR, result as Error);
                if (result !== undefined) return wfEvent.emit(rule.event, result as WfEventDataType<typeof rule.event>);
            }).catch(err => {
                if (err instanceof WfProtocolError) {
                    return wfEvent.emit(WfEvent.ERROR, new WfProtocolError(`Chain ${rule.name}: ${err.message}`, err.causes, err.code as WfErrorCode));
                }
                throw err;
            });
        }
    }
}
