import { BRISA_PANEL_HTML } from './ui/brisa-panel.generated.js';

export const BRISA_UI_URI = 'ui://space-journey/brisa-v1';
export const BRISA_SHARE_URL = 'https://chatgpt.com/s/sharepet_6aee7b4222e481918ecf251f042b4ff9';
export const BRISA_PANEL_WEB_URL = 'https://spacejourney.app/brisa/';
const language = value => ['es', 'pt'].includes(String(value || '').slice(0, 2).toLowerCase()) ? String(value).slice(0, 2).toLowerCase() : 'en';
export function sensoryEarthUrl(destination='', locale='es') {
  const url=new URL('https://spacejourney.app/earth/');
  url.searchParams.set('lang',language(locale));
  if(destination)url.searchParams.set('dest',destination);
  return url.href;
}
export function brisaPanelUrl(destination='', locale='es') {
  const url=new URL(BRISA_PANEL_WEB_URL);
  url.searchParams.set('lang',language(locale));
  if(destination)url.searchParams.set('dest',destination);
  return url.href;
}
export const BRISA_PANEL_TOOL = {
  name: 'open_brisa_panel',
  title: 'Brisa · Space Journey',
  description: 'Open the Space Journey companion panel when requested: trip planner, Sensory Earth, optional Brisa adoption, sounds and local microphone-driven listening animation. Does not book, publish routes or install a pet.',
  inputSchema: {type:'object', properties:{language:{type:'string', enum:['es','en','pt']}, destination:{type:'string', maxLength:120, description:'Country to explore in Sensory Earth, preferably a country name rather than a city. Omit if the country is unknown; the user can choose it in the panel.'}}, additionalProperties:false},
  outputSchema: {type:'object', properties:{language:{type:'string'}, destination:{type:'string'}, links:{type:'object', properties:{panel:{type:'string'}, planner:{type:'string'}, earth:{type:'string'}, adopt:{type:'string'}}, required:['panel','planner','earth','adopt'], additionalProperties:false}}, required:['language','destination','links'], additionalProperties:false},
  annotations:{readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false},
  readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false,
  _meta:{ui:{resourceUri:BRISA_UI_URI}, 'openai/ui':{entrypoints:[{type:'global'},{type:'thread'}]}}
};
const RESOURCE_META = {
  ui:{csp:{connectDomains:[],resourceDomains:[],frameDomains:[]},permissions:{microphone:{}},prefersBorder:false},
  'openai/ui':{availableDisplayModes:['inline','fullscreen'],preferredDisplayMode:'inline'}
};
export function brisaResourceList(){return [{uri:BRISA_UI_URI,name:'brisa-panel',title:'Brisa · Space Journey',mimeType:'text/html;profile=mcp-app',_meta:RESOURCE_META}]}
export function brisaResourceRead(uri){return uri===BRISA_UI_URI ? {contents:[{uri,mimeType:'text/html;profile=mcp-app',text:BRISA_PANEL_HTML,_meta:RESOURCE_META}]} : null}
export function openBrisaPanel(args={}){
  if (Object.keys(args).some(k=>!['language','destination'].includes(k)) || (args.language!==undefined&&!['es','en','pt'].includes(args.language)) || (args.destination!==undefined&&(typeof args.destination!=='string'||args.destination.length>120))) throw new TypeError('Invalid Brisa panel arguments');
  const lang=language(args.language||'es'),destination=(args.destination||'').trim();
  const planner={es:'https://spacejourney.app/planificador-de-viajes/',en:'https://spacejourney.app/en/itinerary-planner/',pt:'https://spacejourney.app/pt-br/planejador-de-viagens/'}[lang];
  const earth=new URL(sensoryEarthUrl(destination,lang));
  const panel=new URL(brisaPanelUrl(destination,lang));
  const data={language:lang,destination,links:{panel:panel.href,planner,earth:earth.href,adopt:BRISA_SHARE_URL}};
  return {structuredContent:data,content:[{type:'text',text:`Brisa · Space Journey\n[${{es:'Abrir panel de Brisa',en:'Open Brisa panel',pt:'Abrir painel da Brisa'}[lang]}](${panel.href})\n[${{es:'Planificar mi viaje',en:'Plan my trip',pt:'Planejar minha viagem'}[lang]}](${planner})\n[Sensory Earth](${earth.href})\n[${{es:'Adoptar a Brisa',en:'Adopt Brisa',pt:'Adotar a Brisa'}[lang]}](${BRISA_SHARE_URL})`}]};
}
