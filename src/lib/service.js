export const hostedBackend='https://ohmies-api.onrender.com';
export function serviceEndpoint(override='',location=globalThis.location){
  if(override)return override.replace(/\/$/,'');
  return location?.hostname==='kpents.github.io'&&/^\/ohmies(?:\/|$)/.test(location.pathname)?hostedBackend:'';
}
