/**
 * @module main/processing/accounts
 * @summary Whiteflag JS accounts processing module
 * @todo Deal with initialization of dependecies
 */
export { checkAccount };
import { Address } from '@whiteflagprotocol/common';
/**
 * Checks if a Whiteflag account is known, else it creates a new one
 * @param blockchain the name of the blockchain
 * @param address the account address
 * @returns `true` if account is authenticated, else `false`
 * @emits if new account discovered
 */
declare function checkAccount(blockchain: string, address: Address): Promise<boolean>;
