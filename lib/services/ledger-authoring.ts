/** Privileged local authoring boundary. Never import into public client code or expose without authorization. */
export { listRecords, readRecord, mutateRecord, recordHistory } from "../record-authoring.ts";
// Future Revena adapter must validate, stage drafts and use explicit publishing approval.
// No adapter, synchronization credentials or cross-system identity ownership is configured.
