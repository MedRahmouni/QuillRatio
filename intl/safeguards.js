'use strict';
// Preserve the frozen algorithms. This layer only accepts complete, contiguous field blocks.
function reviewBlock(raw,engine,extract) {
 const fixed=typeof module==='object'?require('./confirmed').fixedStatement:fixedStatement;
 const hold={status:'review'};
 if(typeof raw!=='string'||raw.length>400||/[\r\n\t]/.test(raw))return hold;
 const input=raw.replace(/[’]/g,"'").replace(/[‑]/g,'-').replace(/−/g,'-').replace(/ +/g,' ').trim();
 if(/[^\x20-\x7e]/.test(input))return hold;
 const base=fixed(input,engine,extract);
 if(base.status!=='review')return base;
 // No free outcome text, no extra clauses and no inferred adjustment or tails.
 const m=/^(?:(?:the|an?|our) )?(unadjusted,? two[ -](?:tailed|sided)|two[ -](?:tailed|sided),? unadjusted) (?:(?:paired|one-sample|two-sample|independent) )?student(?:'s)? t[ -]test(?: (?:for|of|on) (?:the )?(?:mean|score|difference|change|accuracy|duration|response time|outcome|performance|reaction time|height|weight|distance|yield|temperature|latency|speed|mean difference|total score|test score))?(?: (?:gave|yielded|returned|produced|showed|found|resulted in|was)|[:,])?[, :]? *(t\b.+)$/i.exec(input);
 if(!m)return hold;
 return fixed(m[1]+' '+m[2],engine,extract);
}
function reviewBinding(raw,t,df,p,engine,extract) {
 const out=reviewBlock(raw,engine,extract);
 if(out.status!=='review')return out.t===t&&out.df===df&&out.p===p;
 const bound=typeof module==='object'?require('../methods/bound'):boundValues;
 return bound(raw,t,df,p);
}
function reviewCues(a,b,prior,locked=''){
 const legacy=typeof module==='object'?require('../methods/selected').selectedCues:selectedCues;
 const events=new Set(legacy(a,b,prior,locked));
 function trace(s,re){return Array.from(s.normalize('NFC').toLowerCase().matchAll(re),m=>m[0]).sort().join('|')}
 const compare=(reason,re)=>{if(trace(a,re)!==trace(b,re))events.add(reason)};
 compare('Boundary / Seuil / حد',/\b(?:at least|at most|up to|younger than|older than|under|over|or younger|or older|above|below|between|aged?|inclusive|exclusive|au moins|au plus|moins de|plus de)\b|[<>]=?|[≤≥]|أقل من|أكثر من|على الأقل|على الأكثر/gu);
 compare('Setting / Cadre / السياق',/\b(?:urban|rural|inpatients?|outpatients?|hospitalized|community|university|college|elementary|undergraduate|postgraduate|graduates?|universitaire|rurale?|urbain(?:e)?)\b|الريف|الحضر|الجامعة|المدرسة/gu);
 compare('Units / Unités / الوحدات',/\b(?:litres?|liters?|milligrams?|kilograms?|grams?|millilitres?|seconds?|milliseconds?|kilometres?|kilometers?|metres?|meters?|centimetres?|minutes?|participants? per|per (?:household|person|sample|patient|child|visit|school|unit|year|day|week|month)|mg\/kg|km\/h)\b|(?:\/|par |لكل )[\p{L}]+/gu);
 compare('Qualification / Réserve / تحفّظ',/(?<!\p{L})(?:pas|jamais|sans|aucune?|seulement|tous|toutes|peut|pourrait|pourraient|cause|entraîne|augmente|diminue|avant|après|لا|لم|لن|ليس|ليست|غير|دون|قد|ربما|يمكن|فقط|جميع|كل|يسبب|أدى|قبل|بعد|زاد|انخفض)(?!\p{L})/gu);
 compare('Consent / Consentement / الموافقة',/\b(?:waived|waiver|exempt|consented|assent|consent|approved|approval|refused|withdrawn|consentement|dispense)\b|موافقة|إعفاء/gu);
 const digits=s=>s.replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).match(/\d+(?:[.٫]\d+)?/g)||[];
 const x=digits(a),y=digits(b);
 if(x.join()!==y.join()&&(/[٠-٩]/.test(a+b)||x.slice().sort().join()===y.slice().sort().join()))events.add('Number order / Ordre des valeurs / ترتيب القيم');
 return [...events]
}
if(typeof module==='object')module.exports={reviewBlock,reviewBinding,reviewCues};
