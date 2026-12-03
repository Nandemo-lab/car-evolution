// A borrowed loan principal is a draft tied to the exact written offer.
// After the visitor edits that offer, its previous principal and calculation
// are stale. An independently edited principal is no longer tied to it.
export function createOfferLoanLink() {
  let linked = false
  return {
    transferred() { linked = true },
    loanEdited(name) {
      if (['principalMan', 'purchaseMan', 'downMan'].includes(name)) linked = false
    },
    offerEdited() {
      const wasLinked = linked
      linked = false
      return wasLinked
    },
  }
}
