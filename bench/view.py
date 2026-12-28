from pathlib import Path
import csv,json
root=Path(__file__).resolve().parent
data=list(csv.DictReader((root/'decisions.csv').open()))
for row in data:row['text']=(root/'inputs'/(row['id']+'.md')).read_text(encoding='utf8')
html="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>QuillRatio Bench</title>
<style>body{margin:4% auto;width:min(1080px,94%);background:#f5f5ee;color:#153537;font:16px/1.55 system-ui}h1,h2{font:normal 42px Georgia;margin:16px 0}h2{font-size:28px}small,b{color:#00675a}section{padding:20px;background:white;border-radius:14px;overflow:auto;margin-bottom:15px}table{border-collapse:collapse;width:100%}td,th{padding:9px;text-align:left;border-bottom:1px solid #dae5df}button,select{font:inherit;padding:7px;border:1px solid #adc8bf;background:white;border-radius:6px;margin:3px}button{cursor:pointer}pre{white-space:pre-wrap;font:16px/1.55 Georgia}small{letter-spacing:1px;font-weight:bold}#verdict{color:#913d1c}</style>
<small>QUILLRATIO / BENCH 01  ·  48 FAMILIES  ·  192 EXCERPTS</small>
<h1>Can a reported p-value be right?</h1>
<p>Each synthetic study has four versions. The check asks whether a two-sided t statistic and its printed p-value agree after rounding. A statistical match says nothing about the scope of the conclusion.</p>
<section><h2>Numerical comparison</h2><select id=split><option>test</option><option>development</option><option>all</option></select><select id=domain><option value="">All domains</option></select>
<table><thead><tr><th>System</th><th>Detected</th><th>Missed</th><th>False alarms</th><th>Correct negatives</th></tr></thead><tbody id=rows></tbody></table><p>Original Verify required a separate source p-value. Its abstentions count as no alert. Decision errors concern the 0.05 threshold. All planted p-value discrepancies cross that threshold.</p></section>
<section><h2>Inspect the inputs</h2><select id=kind><option value="">All excerpts</option><option value="diff">Statcheck Error disagrees with key</option></select><button id=prev>← Back</button><button id=next>Next →</button> <b id=pos></b>
<pre id=excerpt></pre><p id=verdict></p><p id=scope></p></section>
<section><h2>AI instructions tied on a small pilot</h2>Academic Research Skills, K-Dense, PaperJury and QuillRatio each matched all 12 scope flags and 8 numerical flags in the same 24 excerpts, with no extra flags. This single-pass, two-question exercise did not run native workflows or measure repair quality. Read REPORT.md for methods and limitations.</section>
<script>const data=DATA,key=KEY,$=id=>document.getElementById(id);let index=0;
for(const d of new Set(data.map(r=>r.domain)))$('domain').add(new Option(d,d));
function render(){
let a=data.filter(r=>($('split').value==='all'||r.split===$('split').value)&&(!$('domain').value||r.domain===$('domain').value));
$('rows').replaceChildren();
for(const [k,name] of Object.entries({original:'Verify 0.2',updated:'Verify 0.3',guard:'Manuscript Guard',statcheck:'statcheck · Error',decision:'statcheck · Decision error'})){
const tr=$('rows').insertRow();tr.insertCell().textContent=name;
for(const pair of ['11','10','01','00'])tr.insertCell().textContent=a.filter(r=>r.p_error+r[k]===pair).length}
if($('kind').value)a=a.filter(r=>r.statcheck!==r.p_error);
index=(index+a.length)%(a.length||1);const r=a[index];
$('pos').textContent=a.length?(index+1)+' / '+a.length+' · '+r.id+' · '+r.version:'No matching cases';
$('excerpt').textContent=r?.text||'';
$('verdict').textContent=r?'Expected p '+key[r.id].p+' · Reported '+key[r.id].reported+' · '+(Number(r.p_error)?'Discrepancy':'Consistent'):'';
$('scope').textContent=r?'Supported scope: '+key[r.id].allowed+' · '+(key[r.id].scope_error?'Overclaim':'Compatible'):'';
}
for(const el of document.querySelectorAll('select'))el.onchange=()=>{index=0;render()};
$('prev').onclick=()=>{index--;render()};$('next').onclick=()=>{index++;render()};render()</script></html>"""
(root/'Bench.html').write_text(html.replace('DATA',json.dumps(data)).replace('KEY',(root/'key.json').read_text(encoding='utf8')),encoding='utf8')
