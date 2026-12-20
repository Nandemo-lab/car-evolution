const retryableCodes = new Set(['UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT','ECONNRESET','ETIMEDOUT','EAI_AGAIN'])
export function isRetryableTransportError(error) {
  return error?.name === 'TimeoutError' || (error?.name === 'TypeError' && retryableCodes.has(error.cause?.code))
}

// At most one transport retry per request and six for the complete invocation.
// Never retry or forgive a wrong HTTP status, canonical, content hash or sitemap.
export function createTransportReader({fetcher = fetch, delay = ms => new Promise(resolve => setTimeout(resolve, ms)), maxRetries = 6} = {}) {
  const retries = []
  return {
    retries,
    async read(url, {timeout = 15000, binary = false} = {}) {
      const run = async () => {
        const response = await fetcher(url, {signal: AbortSignal.timeout(timeout), redirect: 'error'})
        const body = binary ? Buffer.from(await response.arrayBuffer()) : await response.text()
        return {status: response.status, body, url: response.url,
          headers: Object.fromEntries(['cf-ray','cf-cache-status','cache-control','content-type','server']
            .map(name => [name,response.headers.get(name)]).filter(([,value]) => value))}
      }
      try { return await run() }
      catch (error) {
        if (!isRetryableTransportError(error) || retries.length >= maxRetries) throw error
        const entry = {path: new URL(url).pathname, reason: error.cause?.code || error.name, recovered: false}
        retries.push(entry)
        await delay(250)
        const result = await run()
        entry.recovered = true
        entry.status = result.status
        return result
      }
    },
  }
}

