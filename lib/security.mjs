/** @param {unknown} origin @param {string} requestUrl @param {string|undefined} configured */
export function allowedOrigin(origin,requestUrl,configured){if(typeof origin!=='string'||!origin)return false;try{return origin===new URL(requestUrl).origin||Boolean(configured&&origin===new URL(configured).origin)}catch{return false}}
/** @param {unknown} token */
export function validTrackingToken(token){return typeof token==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)}
