/**
 * @module main/processing/accounts
 * @summary Whiteflag JS main accounts processing module
 */
export {
    initAccounts,
    checkAccount
}

/* Dependencies */
import { Address, WfRuntimeError, handleError } from '@whiteflagprotocol/common';
import { WfAccount } from '@whiteflagprotocol/core';

/* Package modules */
import { WfEvent, WfEventEmitter } from '../events.ts';
import { WfNetwork } from '../network.ts';
import { WfState } from '../state.ts';

/* Related singleton classes */
let wfEvent: WfEventEmitter;
let wfNetwork: WfNetwork;
let wfState: WfState;

/* Initialization flag */
let _init: boolean = false;

/* MAIN FUNCTIONS */
/**
 * Initializes the accounts processing module
 * @returns `true` if succesfully initialized
 */
async function initAccounts(): Promise<boolean> {
    try {
        wfEvent = WfEventEmitter.getInstance();
        wfNetwork = await WfNetwork.readyInstance();
        wfState = await WfState.readyInstance();
    } catch(err) {
        handleError(err, 'Could not initialize accounts processing module');
    }
    return _init = true;
}
/**
 * Checks if a Whiteflag account is known, else it creates a new one
 * @param blockchain the name of the blockchain
 * @param address the account address
 * @returns `true` if account is authenticated, else `false`
 * @emits if new account discovered
 */
async function checkAccount(blockchain: string, address: Address): Promise<boolean> {
    checkInit();
    let account = wfState.getAccount(address);
    if (!account) {
        /* New account discovered */
        const bc = wfNetwork.getBlockchain(blockchain);
        account = await WfAccount.fromAddress(bc, address);
        wfState.upsertAccount(account);
        wfEvent.emit(WfEvent.ACCOUNT_DISCOVERED, account);
    }
    return account.authenticated;
}

/** PRIVATE MODULE FUNCTIONS */
/**
 * Checks if this module has been initialized
 * @private
 */
function checkInit(): boolean {
    if (!_init) throw new WfRuntimeError(`Accounts processing module has not been initialized`);
    return _init;
}
