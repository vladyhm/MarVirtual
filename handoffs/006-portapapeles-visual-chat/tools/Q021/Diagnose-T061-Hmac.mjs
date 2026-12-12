// Reproducción puramente sintética: sin API, navegador, DB, archivos privados o cambios al runner Tester.
import { createHmac, randomBytes } from 'node:crypto';
const key=randomBytes(32);
const responseA=[
  {entityType:'APPLICATION',entityId:'11111111-1111-4111-8111-111111111111',displayLabel:'Synthetic App A',insertionText:'Synthetic App A'},
  {entityType:'APPLICATION',entityId:'22222222-2222-4222-8222-222222222222',displayLabel:'Synthetic App B',insertionText:'Synthetic App B'}
];
const responseB=responseA.map((item,index)=>({...item,entityId:index===0?'33333333-3333-4333-8333-333333333333':'44444444-4444-4444-8444-444444444444'}));
const sign=(rows,includeId)=>createHmac('sha256',key).update(rows.map(r=>includeId?[r.entityType,r.entityId,r.displayLabel,r.insertionText]:[r.entityType,r.displayLabel,r.insertionText]).map(r=>JSON.stringify(r)).sort().join('\\n')).digest('hex');
const result={
  experiment:'T061_SYNTHETIC_COMPARATOR_DIAGNOSIS',
  sameVisibleRowsDifferentOpaqueIds:sign(responseA,true)!==sign(responseB,true),
  semanticComparatorIgnoresResponseScopedIds:sign(responseA,false)===sign(responseB,false),
  semanticComparatorIgnoresOrder:sign(responseA,false)===sign([...responseB].reverse(),false),
  semanticComparatorDetectsChangedLabel:sign(responseA,false)!==sign(responseB.map((r,i)=>i?{...r,displayLabel:'Changed'}:r),false),
  semanticComparatorPreservesMultiplicity:sign(responseA,false)!==sign([...responseB,responseB[0]],false),
  codeMarkerCannotMatchVisibleName:!'SPEC006CHAT68QA App Orphan'.includes('SPEC006CHAT68QA_APP_ORPHAN'),
  visibleMarkerMatchesLabel:'SPEC006CHAT68QA App Orphan'.includes('SPEC006CHAT68QA App Orphan')
};
key.fill(0);
console.log(JSON.stringify(result,null,2));
if(Object.values(result).some(value=>value===false))process.exitCode=1;
