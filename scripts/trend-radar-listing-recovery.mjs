// A supplementary official homepage is not a complete dated archive.
// A failed primary listing never becomes a healthy manufacturer scan, even
// when the homepage returns verified detail candidates.
export async function readOfficialListing(source, readPrimary, readFallback) {
  try {
    return {html:await readPrimary(),partial:false}
  } catch(primaryError) {
    if(source.maker!=='Suzuki'||source.url!=='https://www.suzuki.co.jp/release/'||
      source.partialRecoveryListing!=='https://www.suzuki.co.jp/')throw primaryError
    const detail=String(primaryError?.message??primaryError).slice(0,240)
    try{
      const html=await readFallback(source.partialRecoveryListing)
      if(!/<a\b/i.test(html))throw Error('No links in supplementary official homepage')
      return {html,partial:true,source:source.partialRecoveryListing,primaryError:detail}
    }catch(fallbackError){
      throw Error('Primary listing coverage unproven: '+detail+'; supplementary official homepage failed: '+String(fallbackError?.message??fallbackError).slice(0,200))
    }
  }
}
