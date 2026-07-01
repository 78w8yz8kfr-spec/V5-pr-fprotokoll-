const STORAGE='vde-protokoll-v4';
let logoData=localStorage.getItem('vde-firmenlogo')||'logo.png';
const fields=['kunde','objekt','adresse','datum','pruefer','firma','netzform','spannung','erst','wieder','aenderung','gHersteller','gTyp','gSerie','gKal','maengel','ergebnis','next','firmName','firmStreet','firmCity','firmTel','firmFax','firmMobile','firmEmail','firmCEO','firmCourt','firmHRB','defaultPruefer'];
const checkItems=['Schutz gegen elektrischen Schlag vorhanden','Schutzleiter und Potentialausgleich vorhanden','Leitungen/Betriebsmittel richtig ausgewählt','Stromkreise eindeutig beschriftet','RCD-Prüftaste betätigt','Drehfeld geprüft','Polung geprüft','Abschaltbedingungen geprüft'];
const fuses={
  'B6':30,'B10':50,'B13':65,'B16':80,'B20':100,'B25':125,'B32':160,'B40':200,
  'C6':60,'C10':100,'C13':130,'C16':160,'C20':200,'C25':250,'C32':320,'C40':400,
  'D6':120,'D10':200,'D13':260,'D16':320,'D20':400,'D25':500,'D32':640,'D40':800
};
let uid=1;
const checks=document.getElementById('checks');
checkItems.forEach((t,i)=>checks.insertAdjacentHTML('beforeend',`<div class="checkrow"><span>${t}</span><label><input type="radio" name="c${i}" value="io"> i.O.</label><label><input type="radio" name="c${i}" value="nio"> n.i.O.</label></div>`));
function id(){return 'id'+(Date.now())+'_'+(uid++)}
function dec(v){if(v===undefined||v===null||String(v).trim()==='')return NaN;return parseFloat(String(v).replace(',','.').replace(/[^0-9.\-]/g,''))}
function val(root,sel){return root.querySelector(sel)?.value||''}
function checked(root,sel){return !!root.querySelector(sel)?.checked}
function esc(s){return String(s||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function addUv(data={}){const uvId=data.id||id();document.getElementById('uvs').insertAdjacentHTML('beforeend',uvHtml(uvId,data));const uv=document.querySelector(`[data-uv="${uvId}"]`);(data.rcds||[]).forEach(r=>addRcd(uvId,r));(data.direct||[]).forEach(c=>addCircuit(uv.querySelector('.directCircuits'),c));if(!(data.rcds||[]).length&&!(data.direct||[]).length)addRcd(uvId,{name:'FI 1'});evalAll();}
function uvHtml(uvId,d={}){return `<div class="uv" data-uv="${uvId}"><div class="titleRow"><h3>Unterverteilung</h3><button class="danger small" onclick="this.closest('.uv').remove();evalAll();saveData()">UV löschen</button></div><div class="grid"><label>UV-Bezeichnung<input class="uv-name" value="${esc(d.name||'UV')}" placeholder="z.B. UV EG"></label><label>Zuleitung / Vorsicherung<input class="uv-feed" value="${esc(d.feed||'')}" placeholder="z.B. 5x10 mm² / 35A"></label><label>Ort<input class="uv-place" value="${esc(d.place||'')}"></label></div><div class="row" style="margin-top:10px"><button onclick="addRcd('${uvId}')">+ FI/RCD</button><button class="secondary" onclick="addCircuit(this.closest('.uv').querySelector('.directCircuits'))">+ Stromkreis ohne FI</button></div><div class="subhead">FI/RCD-Gruppen</div><div class="rcds"></div><div class="subhead">Stromkreise ohne FI</div><div class="directCircuits circuits"></div></div>`}
function addRcd(uvId,data={}){const uv=document.querySelector(`[data-uv="${uvId}"]`);const rcdId=data.id||id();uv.querySelector('.rcds').insertAdjacentHTML('beforeend',rcdHtml(rcdId,data));const r=uv.querySelector(`[data-rcd="${rcdId}"]`);(data.circuits||[]).forEach(c=>addCircuit(r.querySelector('.circuits'),c));if(!(data.circuits||[]).length)addCircuit(r.querySelector('.circuits'));
evalAll();}
function rcdHtml(rcdId,d={}){return `<div class="rcd" data-rcd="${rcdId}"><div class="titleRow"><h4>FI/RCD</h4><button class="danger small" onclick="this.closest('.rcd').remove();evalAll();saveData()">FI löschen</button></div><div class="grid"><label>Bezeichnung<input class="rcd-name" value="${esc(d.name||'FI')}" placeholder="z.B. FI Bad/Küche"></label><label>Typ<select class="rcd-type"><option ${d.type==='A'?'selected':''}>A</option><option ${d.type==='F'?'selected':''}>F</option><option ${d.type==='B'?'selected':''}>B</option><option ${d.type==='AC'?'selected':''}>AC</option></select></label><label>Charakteristik<select class="rcd-char"><option ${d.char==='unverzögert'?'selected':''}>unverzögert</option><option ${d.char==='G / kurzzeitverzögert'?'selected':''}>G / kurzzeitverzögert</option><option ${d.char==='S / selektiv'?'selected':''}>S / selektiv</option></select></label><label>Bemessungsstrom In<select class="rcd-in"><option>25 A</option><option ${d.inn==='40 A'?'selected':''}>40 A</option><option ${d.inn==='63 A'?'selected':''}>63 A</option><option ${d.inn==='80 A'?'selected':''}>80 A</option></select></label><label>Bemessungsdifferenzstrom IΔn<select class="rcd-idn"><option ${d.idn==='10'?'selected':''} value="10">10 mA</option><option ${!d.idn||d.idn==='30'?'selected':''} value="30">30 mA</option><option ${d.idn==='100'?'selected':''} value="100">100 mA</option><option ${d.idn==='300'?'selected':''} value="300">300 mA</option></select></label><label>gemessene Auslösezeit bei IΔn ms<input class="rcd-ms" value="${esc(d.ms||'')}" inputmode="decimal"></label><label>gemessener Auslösestrom mA<input class="rcd-ma" value="${esc(d.ma||'')}" inputmode="decimal"></label><label>Prüftaste<input class="rcd-test" type="checkbox" ${d.test?'checked':''}></label></div><div class="status neutral rcd-status">FI-Bewertung fehlt</div><div class="row" style="margin-top:10px"><button onclick="addCircuit(this.closest('.rcd').querySelector('.circuits'))">+ Sicherung/Stromkreis nach FI</button></div><div class="circuits"></div></div>`}
function addCircuit(container,data={}){if(typeof container==='string')container=document.querySelector(container);container.insertAdjacentHTML('beforeend',circuitHtml(data));evalAll();saveData();}
function circuitHtml(d={}){return `<div class="circuit"><div class="grid"><label>Stromkreis / Sicherung<input class="ck-name" value="${esc(d.name||'')}" placeholder="z.B. F1 Steckdosen Küche"></label><label>LS-Charakteristik<select class="ck-char"><option ${d.char==='B'?'selected':''}>B</option><option ${d.char==='C'?'selected':''}>C</option><option ${d.char==='D'?'selected':''}>D</option></select></label><label>LS-Nennstrom<select class="ck-a"><option>6</option><option ${d.a==='10'?'selected':''}>10</option><option ${d.a==='13'?'selected':''}>13</option><option ${!d.a||d.a==='16'?'selected':''}>16</option><option ${d.a==='20'?'selected':''}>20</option><option ${d.a==='25'?'selected':''}>25</option><option ${d.a==='32'?'selected':''}>32</option><option ${d.a==='40'?'selected':''}>40</option></select></label><label>RPE Ω<input class="ck-rpe" value="${esc(d.rpe||'')}" inputmode="decimal"></label><label>RISO MΩ<input class="ck-riso" value="${esc(d.riso||'')}" inputmode="decimal"></label><label>ZS Ω<input class="ck-zs" value="${esc(d.zs||'')}" inputmode="decimal"></label><label>IK A<input class="ck-ik" value="${esc(d.ik||'')}" inputmode="decimal"></label><label>Bemerkung<input class="ck-note" value="${esc(d.note||'')}"></label></div><div class="status neutral">Bewertung fehlt</div><button class="danger small" onclick="this.closest('.circuit').remove();evalAll();saveData()">Stromkreis löschen</button></div>`}
function evalRcd(r){const idn=dec(val(r,'.rcd-idn'));const ms=dec(val(r,'.rcd-ms'));const ma=dec(val(r,'.rcd-ma'));const ch=val(r,'.rcd-char');let ok=true,warn=false,msg=[];
 if(!checked(r,'.rcd-test')){warn=true;msg.push('Prüftaste nicht bestätigt')}
 if(!isNaN(ms)){let limit=ch.includes('S /')?500:300;if(ms>limit){ok=false;msg.push(`Auslösezeit > ${limit} ms`)}} else {warn=true;msg.push('Auslösezeit fehlt')}
 if(!isNaN(ma)&&!isNaN(idn)){if(ma>idn){ok=false;msg.push('Auslösestrom > IΔn')} if(ma<idn*0.5){warn=true;msg.push('Auslösestrom < 0,5×IΔn prüfen')}} else {warn=true;msg.push('Auslösestrom fehlt')}
 const st=r.querySelector('.rcd-status');st.className='status rcd-status '+(ok?(warn?'warn':'ok'):'bad');st.textContent=ok?(warn?'FI: prüfen / Angaben unvollständig':'FI: i.O.'):'FI: n.i.O.';if(msg.length)st.innerHTML+=`<ul class="details"><li>${msg.map(esc).join('</li><li>')}</li></ul>`;return {ok,warn,msg};}
function evalCircuit(c,hasRcd){const riso=dec(val(c,'.ck-riso')), zs=dec(val(c,'.ck-zs')), ik=dec(val(c,'.ck-ik')), rpe=dec(val(c,'.ck-rpe'));const key=val(c,'.ck-char')+val(c,'.ck-a');const ia=fuses[key];let ok=true,warn=false,msg=[];
 if(isNaN(riso)){warn=true;msg.push('RISO fehlt')} else if(riso<1){ok=false;msg.push('RISO < 1 MΩ')}
 if(!isNaN(rpe)&&rpe>1){warn=true;msg.push('RPE > 1 Ω, Leitungslänge/Querschnitt prüfen')}
 if(!hasRcd){if(isNaN(zs)&&isNaN(ik)){warn=true;msg.push('ZS oder IK fehlt')}else{if(!isNaN(zs)&&ia){const max=230/ia;if(zs>max){ok=false;msg.push(`ZS > ${max.toFixed(2)} Ω für ${key}A`)}} if(!isNaN(ik)&&ia&&ik<ia){ok=false;msg.push(`IK < Ia ${ia} A für ${key}A`)}}}
 else {if(!isNaN(zs)&&zs>50){warn=true;msg.push('ZS sehr hoch, Plausibilität prüfen')}}
 const st=c.querySelector('.status');st.className='status '+(ok?(warn?'warn':'ok'):'bad');st.textContent=ok?(warn?'Stromkreis: prüfen / Angaben unvollständig':'Stromkreis: i.O.'):'Stromkreis: n.i.O.';if(msg.length)st.innerHTML+=`<ul class="details"><li>${msg.map(esc).join('</li><li>')}</li></ul>`;return {ok,warn,msg};}
function evalAll(){let bad=0,warn=0,total=0;document.querySelectorAll('.rcd').forEach(r=>{total++;const x=evalRcd(r);if(!x.ok)bad++;else if(x.warn)warn++;r.querySelectorAll('.circuit').forEach(c=>{total++;const y=evalCircuit(c,true);if(!y.ok)bad++;else if(y.warn)warn++;});});document.querySelectorAll('.uv > .directCircuits > .circuit').forEach(c=>{total++;const y=evalCircuit(c,false);if(!y.ok)bad++;else if(y.warn)warn++;});const o=document.getElementById('overall'),l=document.getElementById('overallList');o.className='overall '+(bad?'bad':warn?'warn':'ok');o.textContent=bad?`Nicht in Ordnung: ${bad} Fehler, ${warn} Hinweise`:warn?`Prüfen: ${warn} Hinweise / fehlende Werte`:`In Ordnung: ${total} geprüfte Elemente`;l.innerHTML='';}
function collect(){const data={fields:{},checks:{},uvs:[],sig:document.getElementById('sig').toDataURL()};fields.forEach(id=>{const e=document.getElementById(id);data.fields[id]=e.type==='checkbox'?e.checked:e.value});checkItems.forEach((_,i)=>{const e=document.querySelector(`[name=c${i}]:checked`);data.checks[i]=e?e.value:''});document.querySelectorAll('.uv').forEach(uv=>{const u={id:uv.dataset.uv,name:val(uv,'.uv-name'),feed:val(uv,'.uv-feed'),place:val(uv,'.uv-place'),rcds:[],direct:[]};uv.querySelectorAll(':scope > .rcds > .rcd').forEach(r=>{const rd={id:r.dataset.rcd,name:val(r,'.rcd-name'),type:val(r,'.rcd-type'),char:val(r,'.rcd-char'),inn:val(r,'.rcd-in'),idn:val(r,'.rcd-idn'),ms:val(r,'.rcd-ms'),ma:val(r,'.rcd-ma'),test:checked(r,'.rcd-test'),circuits:[]};r.querySelectorAll('.circuit').forEach(c=>rd.circuits.push(circuitData(c)));u.rcds.push(rd)});uv.querySelectorAll(':scope > .directCircuits > .circuit').forEach(c=>u.direct.push(circuitData(c)));data.uvs.push(u)});return data}
function circuitData(c){return {name:val(c,'.ck-name'),char:val(c,'.ck-char'),a:val(c,'.ck-a'),rpe:val(c,'.ck-rpe'),riso:val(c,'.ck-riso'),zs:val(c,'.ck-zs'),ik:val(c,'.ck-ik'),note:val(c,'.ck-note')}}
function saveData(manual=false){localStorage.setItem(STORAGE,JSON.stringify(collect()));if(manual)alert('Gespeichert')}
function toggleSettings(){const p=document.getElementById('settingsPanel');p.style.display=p.style.display==='none'?'block':'none'}
function updateLogoPreview(){const p=document.getElementById('logoPreview');if(p)p.innerHTML=logoData?`<img src="${logoData}" alt="Firmenlogo">`:''}
function initSettings(){updateLogoPreview();const fl=document.getElementById('firmLogo');if(fl){fl.addEventListener('change',e=>{const file=e.target.files&&e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{logoData=r.result;localStorage.setItem('vde-firmenlogo',logoData);updateLogoPreview();saveData(true)};r.readAsDataURL(file);});}const dp=document.getElementById('defaultPruefer');if(dp){dp.addEventListener('change',()=>{const pr=document.getElementById('pruefer');if(pr&&!pr.value)pr.value=dp.value;});}}
function loadData(){const raw=localStorage.getItem(STORAGE);if(!raw){addUv({name:'UV EG'});return}try{const data=JSON.parse(raw);fields.forEach(id=>{const e=document.getElementById(id);if(e&&data.fields&&data.fields[id]!==undefined){if(e.type==='checkbox')e.checked=data.fields[id];else e.value=data.fields[id]}});Object.entries(data.checks||{}).forEach(([i,v])=>{const e=document.querySelector(`[name=c${i}][value=${v}]`);if(e)e.checked=true});(data.uvs||[]).forEach(addUv);if(!(data.uvs||[]).length)addUv({name:'UV EG'});if(data.sig){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,canvas.width,canvas.height);img.src=data.sig}}catch(e){addUv({name:'UV EG'})}if(!document.getElementById('firma').value)document.getElementById('firma').value=document.getElementById('firmName').value;if(!document.getElementById('pruefer').value)document.getElementById('pruefer').value=document.getElementById('defaultPruefer').value;updateLogoPreview();evalAll()}
function resetData(){if(confirm('Alles löschen?')){localStorage.removeItem(STORAGE);location.reload()}}
document.addEventListener('input',()=>{evalAll();saveData()});document.addEventListener('change',()=>{evalAll();saveData()});document.getElementById('fotos').addEventListener('change',e=>{const p=document.getElementById('preview');p.innerHTML='';[...e.target.files].forEach(f=>{const img=document.createElement('img');img.src=URL.createObjectURL(f);p.appendChild(img)})});
const canvas=document.getElementById('sig'),ctx=canvas.getContext('2d');ctx.lineWidth=4;ctx.lineCap='round';let drawing=false;function pos(e){const r=canvas.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-r.left)*canvas.width/r.width,y:(t.clientY-r.top)*canvas.height/r.height}}function start(e){drawing=true;const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);e.preventDefault()}function move(e){if(!drawing)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke();e.preventDefault()}function end(){drawing=false;saveData()}canvas.addEventListener('mousedown',start);canvas.addEventListener('mousemove',move);canvas.addEventListener('mouseup',end);canvas.addEventListener('touchstart',start,{passive:false});canvas.addEventListener('touchmove',move,{passive:false});canvas.addEventListener('touchend',end);function clearSig(){ctx.clearRect(0,0,canvas.width,canvas.height);saveData()}
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{})}initSettings();loadData();

function circuitEvalText(c,hasRcd){
  const riso=dec(c.riso), zs=dec(c.zs), ik=dec(c.ik), rpe=dec(c.rpe);
  const key=(c.char||'B')+(c.a||'16'); const ia=fuses[key];
  let ok=true,warn=false,msg=[];
  if(isNaN(riso)){warn=true;msg.push('RISO fehlt')} else if(riso<1){ok=false;msg.push('RISO < 1 MΩ')}
  if(!isNaN(rpe)&&rpe>1){warn=true;msg.push('RPE > 1 Ω prüfen')}
  if(!hasRcd){
    if(isNaN(zs)&&isNaN(ik)){warn=true;msg.push('ZS oder IK fehlt')}
    else{
      if(!isNaN(zs)&&ia){const max=230/ia;if(zs>max){ok=false;msg.push(`ZS > ${max.toFixed(2)} Ω`)}}
      if(!isNaN(ik)&&ia&&ik<ia){ok=false;msg.push(`IK < Ia ${ia} A`)}
    }
  } else if(!isNaN(zs)&&zs>50){warn=true;msg.push('ZS sehr hoch')}
  return {state:ok?(warn?'warn':'ok'):'bad', text:ok?(warn?'prüfen':'i.O.'):'n.i.O.', msg:msg.join('; '), ia:ia||''};
}
function rcdEvalText(r){
  const idn=dec(r.idn), ms=dec(r.ms), ma=dec(r.ma); const ch=r.char||'';
  let ok=true,warn=false,msg=[];
  if(!r.test){warn=true;msg.push('Prüftaste nicht bestätigt')}
  if(!isNaN(ms)){let limit=ch.includes('S /')?500:300;if(ms>limit){ok=false;msg.push(`Auslösezeit > ${limit} ms`)}} else {warn=true;msg.push('Auslösezeit fehlt')}
  if(!isNaN(ma)&&!isNaN(idn)){if(ma>idn){ok=false;msg.push('Auslösestrom > IΔn')} if(ma<idn*0.5){warn=true;msg.push('Auslösestrom < 0,5×IΔn')}} else {warn=true;msg.push('Auslösestrom fehlt')}
  return {state:ok?(warn?'warn':'ok'):'bad', text:ok?(warn?'prüfen':'i.O.'):'n.i.O.', msg:msg.join('; ')};
}
function yn(v){return v?'Ja':'Nein'}
function preparePrint(){
  evalAll(); saveData();
  const d=collect(); const f=d.fields||{};
  let bad=0,warn=0,rows='';
  (d.uvs||[]).forEach((u,ui)=>{
    rows += `<tr><th colspan="13">UV: ${esc(u.name||('UV '+(ui+1)))} &nbsp; | &nbsp; Ort: ${esc(u.place||'-')} &nbsp; | &nbsp; Zuleitung/Vorsicherung: ${esc(u.feed||'-')}</th></tr>`;
    (u.rcds||[]).forEach((r,ri)=>{
      const re=rcdEvalText(r); if(re.state==='bad')bad++; else if(re.state==='warn')warn++;
      rows += `<tr><td colspan="13"><b>FI/RCD:</b> ${esc(r.name||('FI '+(ri+1)))} | Typ ${esc(r.type)} | Charakteristik ${esc(r.char)} | In ${esc(r.inn)} | IΔn ${esc(r.idn)} mA | Zeit ${esc(r.ms||'-')} ms | Strom ${esc(r.ma||'-')} mA | Prüftaste ${yn(r.test)} | <span class="${re.state}">${re.text}</span>${re.msg?' – '+esc(re.msg):''}</td></tr>`;
      rows += measHeader();
      (r.circuits||[]).forEach((c,ci)=>{const ce=circuitEvalText(c,true); if(ce.state==='bad')bad++; else if(ce.state==='warn')warn++; rows += measRow(u.name,r.name,c,ce,ci+1);});
    });
    if((u.direct||[]).length){
      rows += `<tr><td colspan="13"><b>Stromkreise ohne FI/RCD</b></td></tr>`+measHeader();
      (u.direct||[]).forEach((c,ci)=>{const ce=circuitEvalText(c,false); if(ce.state==='bad')bad++; else if(ce.state==='warn')warn++; rows += measRow(u.name,'ohne FI/RCD',c,ce,ci+1);});
    }
  });
  const checksHtml=checkItems.map((t,i)=>`<tr><td>${esc(t)}</td><td>${d.checks&&d.checks[i]==='io'?'X':''}</td><td>${d.checks&&d.checks[i]==='nio'?'X':''}</td></tr>`).join('');
  const prueferSig = d.sig && d.sig.length>1000 ? `<img src="${d.sig}">` : '';
  const overall = bad?`<span class="bad">Nicht in Ordnung (${bad} Fehler, ${warn} Hinweise)</span>`:warn?`<span class="warn">Prüfen / unvollständig (${warn} Hinweise)</span>`:`<span class="ok">In Ordnung</span>`;
  const logo = logoData ? `<img src="${logoData}" alt="Firmenlogo">` : '<div></div>';
  const footer = `<div class="pdfFooter"><div><b>${esc(f.firmName||'')}</b><br>${esc(f.firmStreet||'')}<br>${esc(f.firmCity||'')}</div><div>Tel.: ${esc(f.firmTel||'')}<br>Fax: ${esc(f.firmFax||'')}<br>Mobil: ${esc(f.firmMobile||'')}<br>E-Mail: ${esc(f.firmEmail||'')}</div><div>${esc(f.firmHRB||'')}<br>${esc(f.firmCourt||'')}<br>Geschäftsführer:<br>${esc(f.firmCEO||'')}</div></div>`;
  document.getElementById('printReport').innerHTML = `
    <div class="printHeader"><div>${logo}</div><div><h1>Elektro-Prüfprotokoll</h1><p>DIN VDE 0100-600 / DIN VDE 0105-100 / DGUV Vorschrift 3</p></div><div class="smalltxt"><b>Datum:</b> ${esc(f.datum||'-')}<br><b>Prüfer:</b> ${esc(f.pruefer||'-')}</div></div>
    <div class="meta">
      <div class="box"><b>Auftraggeber:</b> ${esc(f.kunde)}<br><b>Objekt:</b> ${esc(f.objekt)}<br><b>Adresse:</b> ${esc(f.adresse)}</div>
      <div class="box"><b>Prüfdatum:</b> ${esc(f.datum)}<br><b>Prüfer:</b> ${esc(f.pruefer)}<br><b>Firma:</b> ${esc(f.firma)}</div>
      <div class="box"><b>Netzform:</b> ${esc(f.netzform)}<br><b>Nennspannung:</b> ${esc(f.spannung)}<br><b>Prüfart:</b> ${f.erst?'Erstprüfung ':''}${f.wieder?'Wiederholungsprüfung ':''}${f.aenderung?'Änderung/Erweiterung':''}</div>
      <div class="box"><b>Prüfgerät:</b> ${esc(f.gHersteller)} ${esc(f.gTyp)}<br><b>Seriennummer:</b> ${esc(f.gSerie)}<br><b>Kalibrierung bis:</b> ${esc(f.gKal)}</div>
    </div>
    <h2>Besichtigen und Erproben</h2>
    <table><tr><th>Prüfpunkt</th><th>i.O.</th><th>n.i.O.</th></tr>${checksHtml}</table>
    <h2>Messwerte nach UV / FI / Stromkreis</h2>
    <table>${rows || '<tr><td>Keine Messwerte eingetragen</td></tr>'}</table>
    <h2>Mängel / Hinweise</h2>
    <div class="box">${esc(f.maengel||'Keine Angaben').replace(/\n/g,'<br>')}</div>
    <h2>Ergebnis</h2>
    <div class="box"><b>Automatische Bewertung:</b> ${overall}<br><b>Ergebnis laut Prüfer:</b> ${esc(f.ergebnis)}<br><b>Nächste Prüfung empfohlen bis:</b> ${esc(f.next)}</div>
    <div class="signatures">
      <div><b>Unterschrift Prüfer</b><div class="sigImg">${prueferSig}</div><div class="smalltxt">Datum / Name / Unterschrift</div></div>
      <div><b>Kundenunterschrift</b><div class="sigBox"></div><div class="smalltxt">Datum / Name / Unterschrift Auftraggeber/Betreiber</div></div>
    </div>
    <p class="smalltxt">Hinweis: Automatische Bewertungen sind Hilfsfunktionen und ersetzen nicht die fachliche Beurteilung durch die Elektrofachkraft.</p><div class="footerSpace"></div>${footer}`;
}
function measHeader(){return `<tr><th>Nr.</th><th>Stromkreis</th><th>FI-Zuordnung</th><th>LS</th><th>Ia A</th><th>RPE Ω</th><th>RISO MΩ</th><th>ZS Ω</th><th>IK A</th><th>Bemerkung</th><th>Bewertung</th><th>Hinweis</th></tr>`}
function measRow(uv,fi,c,ce,n){return `<tr><td>${n}</td><td>${esc(c.name||'-')}</td><td>${esc(fi||'-')}</td><td>${esc((c.char||'')+(c.a||'')+'A')}</td><td>${esc(ce.ia)}</td><td>${esc(c.rpe||'-')}</td><td>${esc(c.riso||'-')}</td><td>${esc(c.zs||'-')}</td><td>${esc(c.ik||'-')}</td><td>${esc(c.note||'')}</td><td class="${ce.state}">${ce.text}</td><td>${esc(ce.msg)}</td></tr>`}
window.addEventListener('beforeprint',preparePrint);
