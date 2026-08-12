export { initAccounts, checkAccount };
import { WfRuntimeError, handleError } from '@whiteflagprotocol/common';
import { WfAccount } from '@whiteflagprotocol/core';
import { WfEvent, WfEventEmitter } from "../events.js";
import { WfNetwork } from "../network.js";
import { WfState } from "../state.js";
let wfEvent;
let wfNetwork;
let wfState;
let _init = false;
async function initAccounts() {
    try {
        wfEvent = WfEventEmitter.getInstance();
        wfNetwork = await WfNetwork.readyInstance();
        wfState = await WfState.readyInstance();
    }
    catch (err) {
        handleError(err, 'Could not initialize accounts processing module');
    }
    return _init = true;
}
async function checkAccount(blockchain, address) {
    checkInit();
    let account = wfState.getAccount(address);
    if (!account) {
        const bc = wfNetwork.getBlockchain(blockchain);
        account = await WfAccount.fromAddress(bc, address);
        wfState.upsertAccount(account);
        wfEvent.emit(WfEvent.ACCOUNT_DISCOVERED, account);
    }
    return account.authenticated;
}
function checkInit() {
    if (!_init)
        throw new WfRuntimeError(`Accounts processing module has not been initialized`);
    return _init;
}
