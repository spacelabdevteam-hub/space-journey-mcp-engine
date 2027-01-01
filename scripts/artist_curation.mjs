import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const evidence=JSON.parse(readFileSync(new URL('./artist_evidence.json',import.meta.url),'utf8'));
const classes=['origin','diaspora','career','work'];
const key=(c,n,w='')=>createHash('sha256').update([c,n.trim(),w.trim()].join('|').normalize('NFC')).digest('hex');
for(const [id,[category,url]] of Object.entries(evidence)){
 if(!/^[a-f0-9]{64}$/.test(id)||!classes.includes(category)||new URL(url).protocol!=='https:')throw Error('Invalid artist evidence');
}
export function curate(r){
 const {country_iso:c,artist_name:n,featured_work:w}=r;
 const exact=w&&evidence[key(c,n,w)];
 const entry=exact||evidence[key(c,n)];
 if(entry && (entry[0]==='work')!==Boolean(exact))throw Error('Invalid scope');
 return {...r,curation_category:entry?.[0]??null,curation_status:entry?'documented':'pending',
  curation_scope:entry?(exact?'work':'artist'):null,curation_source:entry?.[1]??null};
}
export function curationCard(rows){
 const count=k=>rows.filter(r=>r.curation_category===k).length;
 return [
 '## Cultural connections · Vínculos culturales · Vínculos culturais','',
 '| Code | English | Español | Português | Rows |','|---|---|---|---|---:|',
 '| origin | Born or formed locally, or documented origin | Nacimiento, formación u origen local | Nascimento, formação ou origem local | '+count('origin')+' |',
 '| diaspora | Documented family or migration ties | Diáspora documentada | Diáspora documentada | '+count('diaspora')+' |',
 '| career | Local artistic career | Trayectoria local | Trajetória local | '+count('career')+' |',
 '| work | Place-inspired work | Obra inspirada en el lugar | Obra inspirada no lugar | '+count('work')+' |','',
 'Pending review · Pendientes de revisión · Em revisão — '+count(null)+' rows.','',
 'Filter by curation_status (documented or pending) and curation_category. The country_iso field identifies the curated destination. It does not establish nationality. Each documented association has a curation_source URL and a curation_scope of artist or work. Work links apply only to the named work. A single primary category is recorded per row. Counts refer to records, not unique people.','',
 'ES · El territorio indica el destino de la selección. Una obra inspirada en un lugar no acredita el origen del artista. Las filas pendientes conservan la categoría, el alcance y la fuente en nulo.','',
 'PT · O território indica o destino da seleção. Uma obra inspirada em um lugar não comprova a origem do artista. Registros pendentes mantêm categoria, escopo e fonte nulos.','',
 'The daily export revisits previously released records. Exact territory and artist matches are required, plus the work title for thematic links. Unresolved identities remain pending. Sources include Wikidata and editorial references. The dataset license does not extend to third-party sources.',''
 ].join('\n');
}
