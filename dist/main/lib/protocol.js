'use strict';
export { WfProtocol };
import { WfProtocolError, WfRuntimeError } from '@whiteflagprotocol/common';
import { ready } from '@whiteflagprotocol/util';
import { WfEvent, WfEventEmitter } from "./events.js";
import { WfNetwork } from "./network.js";
import { WfState } from "./state.js";
import { createDefaultRules, initProcessingRules } from "./protocol/ruleset.js";
const wfEvent = WfEventEmitter.getInstance();
const TIMEOUT = 10000;
class WfProtocol {
    static #sit = Symbol('WfProtocol');
    static #instance;
    #rules = new Map();
    constructor(sit) {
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
    static async init() {
        if (this.#instance) {
            throw new WfRuntimeError('Whiteflag protocol layer has already been initialized');
        }
        await initProcessingRules();
        this.#instance = new WfProtocol(this.#sit);
        this.#instance.addRuleSet(createDefaultRules());
        wfEvent.emit(WfEvent.PROTOCOL_INITIALIZED, this.#instance);
        return this.#instance;
    }
    static getInstance() {
        if (!this.#instance) {
            throw new WfRuntimeError('Whiteflag protocol layer has not been been initialized');
        }
        return this.#instance;
    }
    static async readyInstance() {
        await ready(this.#instance, 'Timeout waiting for Whiteflag protocol layer to initialize', TIMEOUT);
        return this.#instance;
    }
    static isInitialized() {
        return !!this.#instance;
    }
    addRule(rule) {
        if (this.#rules.has(rule))
            return false;
        const invoker = this.#createInvoker(rule);
        this.#rules.set(rule, invoker);
        wfEvent.addListener(rule.trigger, invoker);
        return true;
    }
    addRuleSet(rules) {
        return rules.map(this.addRule);
    }
    removeRule(rule) {
        const invoker = this.#rules.get(rule);
        if (!invoker)
            return false;
        wfEvent.removeListener(rule.trigger, invoker);
        return this.#rules.delete(rule);
    }
    removeRuleSet(rules) {
        return rules.map(this.removeRule);
    }
    #createInvoker(rule) {
        return function (data) {
            rule.chain.execute(data).then(result => {
                if (result instanceof Error)
                    return wfEvent.emit(WfEvent.ERROR, result);
                if (result !== undefined)
                    return wfEvent.emit(rule.event, result);
            }).catch(err => {
                if (err instanceof WfProtocolError) {
                    return wfEvent.emit(WfEvent.ERROR, new WfProtocolError(`Chain ${rule.name}: ${err.message}`, err.causes, err.code));
                }
                throw err;
            });
        };
    }
}
