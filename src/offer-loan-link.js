// A borrowed loan principal is a draft tied to the exact written offer.
// After the visitor edits that offer, its previous principal and calculation
// are stale. An independently edited principal is no longer tied to it.
export function createOfferLoanLink() {
  let linked = false
  return {
    transferred() { linked = true },
    loanEdited(name) {
      if (name === 'principalMan') { linked = false; return false }
      if (['purchaseMan', 'downMan'].includes(name) && linked) {
        // Switching to the purchase-price mode disables the old principal
        // field. Remove it now so clearing the price cannot revive it later.
        linked = false
        return true
      }
      return false
    },
    offerEdited() {
      const wasLinked = linked
      linked = false
      return wasLinked
    },
  }
}
