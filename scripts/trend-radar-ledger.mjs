// Do not infer a published state from a source reference, a completed CI, or a pending job.
export function isProcessedRevision(prior, revision) {
  return !!prior && !!revision && /^[a-f0-9]{64}$/.test(revision) &&
    prior.evidenceRevision === revision && ['pending-release','published','excluded'].includes(prior.status) &&
    typeof prior.proof === 'string' && prior.proof.trim() !== ''
}
