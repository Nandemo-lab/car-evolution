// A first-party cash decision can be useful without a decorative car photo.
// This narrow exception requires a working input/result UI, a distinct worked
// comparison and three independent primary-source links. It cannot be reused
// for a thin editorial page by adding a generic form.
export function qualifiesImageFreeCalculator({ url, html, main, chars }) {
  if (url === '/replacement-sale-offer-range.html') {
    if (chars < 1600 || !main.includes('id="sale-offer-range-form"') ||
        !main.includes('id="sale-offer-range-result"') || !main.includes('role="status"') ||
        !(/src="\/src\/sale-offer-range-page\.js"/.test(html) ||
          /src="\/assets\/replacement-sale-offer-range-[A-Za-z0-9_-]+\.js"/.test(html))) return false
    const inputs = [...main.matchAll(/<input\b[^>]*>/g)].map(match => match[0])
    const requiredYen = ['lowOfferYen', 'highOfferYen', 'payoffYen', 'saleFeesYen',
      'purchaseYen', 'borrowingYen', 'cashYen']
    if (!requiredYen.every(name => inputs.some(tag => tag.includes(`name="${name}"`) && tag.includes('type="number"') && tag.includes('required'))) ||
        !inputs.some(tag => tag.includes('name="sameCarTerms"') && tag.includes('type="checkbox"') && tag.includes('required')) ||
        !main.includes('name="receiptTiming"') || (main.match(/<th scope="row">/g) || []).length < 3 ||
        !main.includes('下限90万円') || !main.includes('上限120万円')) return false
    return [
      'https://www.jpuc.or.jp/useful/article/loan/',
      'https://www.jpuc.or.jp/useful/article/car-appraisal-guide-1/',
      'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html',
    ].every(source => main.includes(`href="${source}"`))
  }
  if (url === '/new-vs-used-ownership-cost.html') {
    if (chars < 1600 || !main.includes('id="new-used-ownership-form"') ||
        !main.includes('id="new-used-ownership-result"') || !main.includes('role="status"') ||
        !(/src="\/src\/new-used-ownership-page\.js"/.test(html) ||
          /src="\/assets\/new-vs-used-ownership-cost-[A-Za-z0-9_-]+\.js"/.test(html))) return false
    const inputs = [...main.matchAll(/<input\b[^>]*>/g)].map(match => match[0])
    const requiredYen = ['newPurchaseYen', 'newExtraYen', 'newAnnualYen', 'newFinanceYen', 'newResaleYen',
      'usedPurchaseYen', 'usedExtraYen', 'usedAnnualYen', 'usedFinanceYen', 'usedResaleYen']
    if (!requiredYen.every(name => inputs.some(tag => tag.includes(`name="${name}"`) && tag.includes('type="number"') && tag.includes('required'))) ||
        !inputs.some(tag => tag.includes('name="years"') && tag.includes('required')) ||
        !['noDuplicates', 'sameTerm'].every(name => inputs.some(tag => tag.includes(`name="${name}"`) && tag.includes('type="checkbox"') && tag.includes('required'))) ||
        (main.match(/<th scope="row">/g) || []).length < 4 || !main.includes('205万円') || !main.includes('248万円')) return false
    return [
      'https://www.aftc.or.jp/contents/am/shiharai/index.html',
      'https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html',
      'https://www.kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf',
      'https://www.jpuc.or.jp/useful/article/car-appraisal-guide-1/',
    ].every(source => main.includes(`href="${source}"`))
  }
  if (url !== '/car-insurance-deductible-compare.html' || chars < 1100) return false
  if (!main.includes('id="insurance-deductible-form"') ||
      !main.includes('id="insurance-deductible-result"') ||
      !main.includes('role="status"') ||
      !(/src="\/src\/insurance-deductible-page\.js"/.test(html) ||
        /src="\/assets\/car-insurance-deductible-compare-[A-Za-z0-9_-]+\.js"/.test(html)) ||
      !main.includes('事故なし') || !main.includes('補償対象')) return false
  const inputs = [...main.matchAll(/<input\b[^>]*>/g)].map(match => match[0])
  const numericNames = ['premiumAYen', 'deductibleAYen', 'premiumBYen', 'deductibleBYen', 'repairYen']
  if (!numericNames.every(name => inputs.some(tag => tag.includes(`name="${name}"`) && tag.includes('type="number"') && tag.includes('required')))) return false
  if (!inputs.some(tag => tag.includes('name="sameCoverage"') && tag.includes('type="checkbox"') && tag.includes('required'))) return false
  if ((main.match(/<th scope="row">/g) || []).length < 2) return false
  return ['q015', 'q044', 'q049'].every(number => main.includes(`href="https://soudanguide.sonpo.or.jp/car/${number}.html"`))
}
