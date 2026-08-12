/**
 * @module main/processing/accounts
 * @summary Whiteflag JS accounts processing module
 * @todo Deal with initialization of dependecies
 */
export {
    checkAccount
}

/* Dependencies */
import { Address } from '@whiteflagprotocol/common';
import { WfAccount } from '@whiteflagprotocol/core';

/* Package modules */
import { WfEvent, WfEventEmitter } from '../events.ts';
import { WfNetwork } from '../network.ts';
import { WfState } from '../state.ts';

/* Related singleton classes */
let wfEvent: WfEventEmitter;
let wfNetwork: WfNetwork;
let wfState: WfState;

/* MAIN FUNCTIONS */
/**
 * Checks if a Whiteflag account is known, else it creates a new one
 * @param blockchain the name of the blockchain
 * @param address the account address
 * @returns `true` if account is authenticated, else `false`
 * @emits if new account discovered
 */
async function checkAccount(blockchain: string, address: Address): Promise<boolean> {
    let wfEvent: WfEventEmitter = WfEventEmitter.getInstance();
    let wfNetwork: WfNetwork = await WfNetwork.readyInstance();
    let wfState: WfState = await WfState.readyInstance();
    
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
