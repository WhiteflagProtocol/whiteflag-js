export { checkAccount };
import { WfAccount } from '@whiteflagprotocol/core';
import { WfEvent, WfEventEmitter } from "../events.js";
import { WfNetwork } from "../network.js";
import { WfState } from "../state.js";
let wfEvent;
let wfNetwork;
let wfState;
async function checkAccount(blockchain, address) {
    let wfEvent = WfEventEmitter.getInstance();
    let wfNetwork = await WfNetwork.readyInstance();
    let wfState = await WfState.readyInstance();
    let account = wfState.getAccount(address);
    if (!account) {
        const bc = wfNetwork.getBlockchain(blockchain);
        account = await WfAccount.fromAddress(bc, address);
        wfState.upsertAccount(account);
        wfEvent.emit(WfEvent.ACCOUNT_DISCOVERED, account);
    }
    return account.authenticated;
}
