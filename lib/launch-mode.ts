/** Cloud deployments default to the empty launch until explicitly enabled after storage review. */
export function emptyLedgerLaunch():boolean {
 return process.env.LEDGER_LAUNCH_EMPTY==="1"||(process.env.VERCEL==="1"&&process.env.LEDGER_LAUNCH_EMPTY!=="0");
}
