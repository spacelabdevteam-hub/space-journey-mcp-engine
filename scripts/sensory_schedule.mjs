export function catchUp(ordered, published, today) {
  const elapsed = (Date.parse(today+'T00:00:00Z')-Date.UTC(2026,11,15))/86400000;
  if (!Number.isInteger(elapsed) || elapsed<0) throw Error('Invalid release date');
  const due = Math.min(ordered.length, elapsed+1);
  const result=new Set(published);
  if (published.some(code=>!ordered.includes(code))) throw Error('Incomplete territory catalog');
  const added=[];
  for (const code of ordered) {
    if(result.size>=due) break;
    if(!result.has(code)){result.add(code);added.push(code)}
  }
  return added;
}
// Country tags and country centroids are not evidence of Antarctic broadcasting.
export const eligibleRadio = iso => iso !== 'AQ';
