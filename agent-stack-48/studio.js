async function pythonWorker(){
 const base='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
 const root='https://raw.githubusercontent.com/AnanthKumar1810/api-migration-agent/3b4f2484e0e70d048397ebaaab48130183a90900/migration-studio/';
 try{
 importScripts(base+'pyodide.js');
 const py=await loadPyodide({indexURL:base});
 await Promise.all(['engine','alias_analysis','candidate_validation','transport_migration','response_mappings','response_verification','shared_payloads'].map(async name=>{
 const r=await fetch(root+name+'.py');if(!r.ok)throw Error('Could not load '+name);
 py.FS.writeFile(name+'.py',await r.text());
 }));
 py.runPython(`
import engine,json,io,zipfile,base64
def evaluate(payload):
 d=json.loads(payload)
 if d["task"]=="zip":
  with zipfile.ZipFile(io.BytesIO(base64.b64decode(d["content"]))) as z:
   pyfiles=[i for i in z.infolist() if i.filename.endswith(".py") and not set(i.filename.split("/"))&{"__MACOSX","venv",".venv","__pycache__",".git","node_modules"}]
   if len(pyfiles)>30 or sum(i.file_size for i in pyfiles)>256000: raise ValueError("ZIP exceeds 30 source files or 256 KB.")
   return [{"path":i.filename,"content":z.read(i).decode("utf-8-sig")} for i in pyfiles]
 v=d["value"]
 if d["task"]=="analyze":return engine.analyze(v)
 candidate=engine.build_candidate(v,d["finding"],d.get("mapping"))
 if d["task"]=="verify":
  if candidate['candidate_hash']!=d["approved"] or candidate["diff"]!=d["diff"]: raise ValueError("The approved patch no longer matches. Review again.")
  for f in candidate["files"]:compile(f["content"],f["path"],"exec")
  return candidate["checks"]+[{"name":"Patch matches the approved diff and source digest","status":"passed"}]
 return candidate
`);
 onmessage=({data})=>{try{py.globals.set('payload',JSON.stringify(data));postMessage({value:JSON.parse(py.runPython("json.dumps(evaluate(payload))"))})}catch(e){postMessage({error:e.message.trim().split('\n').at(-1)})}};
 postMessage({ready:true})
 }catch(e){postMessage({error:e.message})}
}
(()=>{
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),pretty=x=>JSON.stringify(x,null,2);
const examples=[{"name":"Shared invoice payload helper / isolated migration","old_spec":{"openapi":"3.0.3","info":{"title":"Invoices","version":"1"},"servers":[{"url":"http://127.0.0.1:8765"}],"paths":{"/invoices":{"post":{"operationId":"createInvoice","requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["customer_name"],"properties":{"customer_name":{"type":"string"},"amount":{"type":"integer"}}}}}},"responses":{"201":{"description":"Created","content":{"application/json":{"schema":{"type":"object","required":["id"],"properties":{"id":{"type":"string"}}}}}}}}}}},"new_spec":{"openapi":"3.0.3","info":{"title":"Invoices","version":"1"},"servers":[{"url":"http://127.0.0.1:8765"}],"paths":{"/invoices":{"post":{"operationId":"createInvoice","requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["customer_display_name"],"properties":{"amount":{"type":"integer"},"customer_display_name":{"type":"string"}}}}}},"responses":{"201":{"description":"Created","content":{"application/json":{"schema":{"type":"object","required":["id"],"properties":{"id":{"type":"string"}}}}}}}}}}},"files":[{"path":"client.py","content":"import httpx\nfrom payloads import build_payload\n\ndef create_invoice(name, amount):\n    with httpx.Client(base_url=\"http://127.0.0.1:8765\", trust_env=False, timeout=2.0) as client:\n        response = client.post(\"/invoices\", json=build_payload(name, amount))\n        return response.json()\n"},{"path":"payloads.py","content":"def build_payload(name, amount):\n    return {\"customer_name\": name, \"amount\": amount}\n\ndef unrelated_metadata():\n    return {\"customer_name\": \"internal label\"}\n"}]},{"name":"Customer service request migration","old_spec":{"openapi":"3.0.3","info":{"title":"Customer API","version":"1.0"},"paths":{"/customers":{"post":{"operationId":"createCustomer","requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["user_id"],"properties":{"user_id":{"type":"string"}}}}}},"responses":{"200":{"description":"Customer created","content":{"application/json":{"schema":{"type":"object","properties":{"customer_id":{"type":"string"},"status":{"type":"string"}}}}}}}}}}},"new_spec":{"openapi":"3.0.3","info":{"title":"Customer API","version":"2.0"},"paths":{"/customers":{"post":{"operationId":"createCustomer","requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["customer_id"],"properties":{"customer_id":{"type":"string"}}}}}},"responses":{"200":{"description":"Customer created","content":{"application/json":{"schema":{"type":"object","properties":{"customer_id":{"type":"string"},"status":{"type":"string"}}}}}}}}}}},"files":[{"path":"client.py","content":"\"\"\"Registered synthetic customer API client used for the controlled demo.\"\"\"\nimport httpx\n\nAPI_BASE_URL = \"https://api.example.test\"\n\n\ndef create_customer(user_id):\n    response = httpx.post(\n        f\"{API_BASE_URL}/customers\",\n        json={\"user_id\": user_id},\n    )\n    response.raise_for_status()\n    return response.json()\n"}]},{"name":"Nested invoice response — explicit semantics","old_spec":{"openapi":"3.0.3","info":{"title":"Registered synthetic invoice API","version":"1.0"},"servers":[{"url":"https://invoice.example.test"}],"paths":{"/invoice":{"get":{"operationId":"getInvoice","parameters":[{"name":"customer_id","in":"query","required":true,"schema":{"type":"string"}}],"responses":{"200":{"description":"Invoice response","content":{"application/json":{"schema":{"type":"object","required":["total"],"properties":{"total":{"type":"number","description":"Invoice amount in major USD units; legacy client returns a float."}}}}}}}}}}},"new_spec":{"openapi":"3.0.3","info":{"title":"Registered synthetic invoice API","version":"2.0"},"servers":[{"url":"https://invoice.example.test"}],"paths":{"/invoice":{"get":{"operationId":"getInvoice","parameters":[{"name":"customer_id","in":"query","required":true,"schema":{"type":"string"}}],"responses":{"200":{"description":"Invoice response","content":{"application/json":{"schema":{"type":"object","required":["billing"],"properties":{"billing":{"type":"object","required":["amount_cents"],"properties":{"amount_cents":{"type":"integer","description":"Invoice amount in integer USD cents."}}}}}}}}}}}}},"files":[{"path":"client.py","content":"\"\"\"Registered first-party invoice client; sample-only execution profile.\"\"\"\nimport httpx\n\nAPI_BASE_URL = \"https://invoice.example.test\"\n\n\ndef get_total(customer_id):\n    response = httpx.get(f\"{API_BASE_URL}/invoice\", params={\"customer_id\": customer_id})\n    response.raise_for_status()\n    data = response.json()\n    return data[\"total\"]\n"},{"path":"service.py","content":"\"\"\"Registered first-party consumer; its public result shape must stay stable.\"\"\"\nfrom client import get_total\n\n\ndef invoice_summary(customer_id):\n    amount = get_total(customer_id)\n    return {\"amount\": amount, \"display\": f\"USD {amount:.2f}\"}\n"}]}];
const tasks=['Inputs','Impact','Review','Verify','Export'],titles=['New migration','Review API changes','Review patch','Verify approved patch','Export migration'],descs=['Compare API contracts and locate changes in your Python project.','Inspect each finding and confirm what the change means.','Confirm the exact source changes before verification.','Rebuild the patch and check the approved source without executing it.','Download the files for your normal code review.'];
let worker,ready,stage=0,files=[],report,value,chosen=0,patch,checks,active=false;
function connect(){
 if(ready)return ready;
 ready=new Promise((ok,no)=>{
 worker=new Worker(URL.createObjectURL(new Blob(['('+pythonWorker.toString()+')()'],{type:'text/javascript'})));
 const timer=setTimeout(()=>no(Error('Python timed out. Check your connection and retry.')),60000);
 worker.onerror=e=>{clearTimeout(timer);no(Error(e.message||'Unable to start Python.'))};
 worker.onmessage=e=>{clearTimeout(timer);if(e.data.ready){$('engineState').textContent='●  Engine ready';ok()}else no(Error(e.data.error))}
 }).catch(e=>{ready=null;worker?.terminate();$('engineState').textContent='Python unavailable';throw e});
 return ready
}
async function call(task,body){
 await connect();
 return new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>{worker.terminate();ready=null;reject(Error('Analysis timed out. Try a smaller project.'))},30000);
 worker.onmessage=e=>{clearTimeout(timer);e.data.error?reject(Error(e.data.error)):resolve(e.data.value)};
 worker.postMessage({task,...body})
 })
}
function notice(msg=''){$('notice').textContent=msg;if(msg)$('notice').scrollIntoView({block:'nearest'})}
async function busy(label,fn){
 if(active)return;active=true;notice(label);$('studioWork').inert=true;
 try{await fn();notice()}catch(e){notice(e.message)}finally{active=false;$('studioWork').inert=false}
}
const icon=folder=>'<svg viewBox="0 0 24 24" fill="none" stroke="#087865" stroke-width="1.6"><path d="'+(folder?'M2 6h8l3 3h9v11H2z':'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8M8 17h6')+'"/></svg>';
const drop=(id,name,help,props)=>'<label class="drop">'+icon(id==='folderInput')+'<b>'+name+'</b><em id="'+id+'Hint">'+help+'</em><input type="file" aria-label="'+name+'" id="'+id+'" '+props+'></label>';
$('studioWork').innerHTML=`<div class="intro"><div><h1 id="flowTitle"></h1><p id="flowDesc"></p></div><div class="strip"><button id="backStep"></button><button id="startOver">New migration</button><button id="invoiceTry" class="go">Try invoice sample</button></div></div><div class="rail" id="rail"></div>
<div id="inputs" class="cols"><div>
<div class="paper"><div class="bar"><h2>API contracts</h2><span class="tag">OpenAPI 3.0</span></div><p>Use JSON files up to 512 KB each.</p>
<div class="pair">${drop('oldFile','Current contract','Choose or drop JSON','accept=".json"')}${drop('newFile','New contract','Choose or drop JSON','accept=".json"')}</div>
<details id="contractEdit"><summary>Paste or edit JSON</summary><label>Current contract JSON<textarea id="oldText" spellcheck="false"></textarea></label><label>New contract JSON<textarea id="newText" spellcheck="false"></textarea></label></details></div>
<div class="paper"><div class="bar"><h2>Python source</h2><button class="quiet" id="sourceCity">View in city ↗</button></div><p>Select files or import a folder. Your code stays in this tab.</p><div class="pair">${drop('sourceInput','Select files','.py or .zip','multiple accept=".py,.zip"')}${drop('folderInput','Choose folder','Include subfolders','multiple webkitdirectory')}</div>
<div id="fileBox" hidden><div class="bar foot"><b id="selection"></b><button class="quiet" id="clearFiles">Clear selection</button></div><input id="filterFiles" placeholder="Filter source files" aria-label="Filter source files"><div id="sourceList"></div><details><summary>Inspect selected source</summary><div id="sourceView"></div></details></div>
<div class="bar foot"><small>Migration limit · 30 files / 256 KB</small><button class="go" id="analyzeStudio">Analyze changes →</button></div></div></div>
<div><div class="paper"><div class="bar"><h2>Explore Pydantic</h2><span class="tag">Code city</span></div><a href="#explore" aria-label="Explore Pydantic map"><canvas id="mini" width="840" height="414"></canvas></a><div class="metrics">${[[105,'Python files'],[485,'Import links'],[Object.values(real).reduce((s,a)=>s+a[0],0).toLocaleString(),'Source lines']].map(([n,l])=>'<div><strong>'+n+'</strong><small>'+l+'</small></div>').join('')}</div><div class="foot"><a href="#explore">Open interactive city →</a></div></div>
<div class="paper"><h3>Guided examples</h3>${['Shared invoice helper','Request field rename','Nested response mapping'].map((x,i)=>'<button class="item" data-demo="'+i+'">'+x+'<span>→</span></button>').join('')}<small>Examples replace the current inputs.</small></div>
<div class="paper"><h3>Already have a patch?</h3><p>Check a Migration Studio export against its approval and recorded tests.</p><a href="#audit">Open agent review →</a></div></div></div><div id="resultsStudio"></div>`;
function thumbnail(){
 const node=$('mini'),c=node.getContext('2d');
 const model=Object.entries(real).map(([k,[lines]],i)=>({x:i%11,y:Math.floor(i/11),lines,k})).sort((a,b)=>a.x+a.y-b.x-b.y);
 function face(x,y,pts,color){c.fillStyle=color;c.beginPath();for(let [a,b] of pts)c.lineTo(x+a,y+b);c.closePath();c.fill()}
 for(let {x,y,lines,k} of model){
 const a=402+(x-y)*34,b=98+(x+y)*15,v=12+Math.sqrt(lines)*1.32;
 const colors=k.startsWith('_internal')?['#efa759','#ba7035','#db873f']:k.startsWith('deprecated')?['#bfa8fd','#7059ad','#977dd9']:x<5?['#65dec8','#258e89','#39b7ac']:['#79c9fc','#337cad','#4a9dd6'];
 face(a,b,[[0,0],[-29,-13],[-29,-13-v],[0,-v]],colors[1]);face(a,b,[[0,0],[29,-13],[29,-13-v],[0,-v]],colors[2]);face(a,b,[[0,-v],[-29,-13-v],[0,-26-v],[29,-13-v]],colors[0])
 }
}
function go(i){
 stage=i;notice();$('inputs').hidden=i!==0;$('flowTitle').textContent=titles[i];$('flowDesc').textContent=descs[i];$('backStep').hidden=$('startOver').hidden=!i;$('invoiceTry').hidden=!!i;$('backStep').textContent='← '+tasks[i-1];
 $('rail').innerHTML=tasks.map((t,j)=>'<button data-stage="'+j+'" '+(j>=i?'disabled':'')+' class="'+(j<=i?'done':'')+'"><span>'+(j<i?'✓':j+1)+'</span>'+t+'</button>').join('<i></i>');
 $('rail').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.stage));$('resultsStudio').replaceChildren();if(i===1)impactPanel();if(i===2)reviewPanel();if(i===3)verifyPanel();if(i===4)exportPanel();window.scrollTo(0,0)
}
const selected=()=>files.filter(f=>f.checked).map(({path,content})=>({path,content}));
function update(){
 $('fileBox').hidden=!files.length;$('sourceCity').hidden=!selected().length;$('selection').textContent=selected().length+' of '+files.length+' selected';
 $('sourceView').innerHTML=selected().map(f=>'<h4>'+esc(f.path)+'</h4><pre>'+esc(f.content)+'</pre>').join('');
 for(let id of ['old','new'])$(id+'FileHint').textContent=$(id+'Text').value?'JSON supplied · replace':'Choose or drop JSON'
}
function rows(){
 $('sourceList').innerHTML=files.map((f,i)=>f.path.toLowerCase().includes($('filterFiles').value.toLowerCase())?'<label class="row"><input type="checkbox" data-file="'+i+'" '+(f.checked?'checked':'')+'>'+esc(f.path)+'</label>':'').join('');update()
}
$('filterFiles').oninput=rows;$('sourceList').onchange=e=>{files[e.target.dataset.file].checked=e.target.checked;update()};
function load(sample){
 $('filterFiles').value='';files=(sample?.files||[]).map(f=>({...f,checked:true}));
 for(let k of ['old','new'])$(k+'Text').value=sample?pretty(sample[k+'_spec']):'';
 rows();go(0)
}
$('startOver').onclick=()=>load();$('backStep').onclick=()=>go(stage-1);$('invoiceTry').onclick=()=>load(examples[0]);$('clearFiles').onclick=()=>{files=[];rows()};
document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>load(examples[b.dataset.demo]));
for(let k of ['old','new']){
 $(k+'Text').oninput=update;$(k+'File').onchange=e=>busy('Reading contract…',async()=>{let f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>512000)throw Error('Contract exceeds 512 KB.');$(k+'Text').value=await f.text();update()})
}
for(let k of ['sourceInput','folderInput'])$(k).onchange=e=>busy('Reading Python files…',async()=>{
 const list=[...e.target.files];e.target.value='';const set=[];let size=0;
 for(let f of list){
 let name=f.webkitRelativePath?f.webkitRelativePath.split('/').slice(1).join('/'):f.name;
 if(/(^|\/)(\.venv|venv|\.git|node_modules|__pycache__|__MACOSX)\//.test(name))continue;
 if(k==='sourceInput'&&name.endsWith('.zip')){
 if(f.size>5000000)throw Error('Choose a ZIP under 5 MB.');
 const content=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
 set.push(...await call('zip',{content}))
 }else if(name.endsWith('.py')){if((size+=f.size)>2000000||set.length>=240)throw Error('Choose a smaller folder, up to 240 files and 2 MB before selection.');set.push({path:name,content:await f.text()})}
 }
 if(!set.length)throw Error('No Python files found.');if(set.length>240||set.some(f=>f.path.startsWith('/')||f.path.split('/').includes('..'))||new Set(set.map(f=>f.path)).size!==set.length)throw Error('Use distinct relative Python paths within the project.');
 files=set.map(f=>({...f,checked:true}));$('filterFiles').value='';rows()
});
function city(){
 const src=Object.fromEntries(selected().map(f=>[f.path,f.content]));if(!Object.keys(src).length)return;
 const graph=graphOf(src);workspace={slug:'Migration source',src,graph,initial:stage?report.findings[chosen]?.usages?.[0]?.path||Object.keys(src)[0]:Object.keys(src)[0],studio:true,status:'Local source. Return to Migration to continue.'};
 result=null;el('scope').hidden=true;el('repoUrl').value='';msg(workspace.status);
 let opt=el('project').querySelector('[value="repo"]');if(!opt){opt=new Option('','repo');el('project').add(opt)}opt.textContent=workspace.slug;
 el('kindChange').value='path';configure();el('specResult').hidden=true;el('specMsg').textContent='';
 if(stage&&report.findings[chosen]){let path=report.findings[chosen].operation.split(' ')[1];if(path){el('oldVal').value=path;result=scan(graph,src,'path',path)}}
 location.hash='repo'
}
$('sourceCity').onclick=city;
$('analyzeStudio').onclick=()=>busy('Comparing contracts and tracing Python requests…',async()=>{
 const parse=k=>{const s=$(k+'Text').value;if(new Blob([s]).size>512000)throw Error('Each contract must fit within 512 KB.');try{return JSON.parse(s)}catch{throw Error('Provide valid JSON for the '+(k==='old'?'current':'new')+' contract.')}};
 value={old_spec:parse('old'),new_spec:parse('new'),files:selected()};
 if(!value.files.length||value.files.length>30||new Blob(value.files.map(f=>f.content)).size>256000)throw Error('Select 1–30 Python files totaling at most 256 KB.');
 report=await call('analyze',{value});chosen=0;go(1)
});
function save(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const jsonBlock=(label,data)=>'<details><summary>'+label+'</summary><pre>'+esc(pretty(data))+'</pre></details>';
function impactPanel(){
 const arr=report.findings,f=arr[chosen],o=f?.response_mapping_options;
 const options=(name,v)=>'<label>'+name+'<select id="'+name+'">'+v.map(x=>'<option>'+esc(x.path)+'</option>').join('')+'</select></label>';
 $('resultsStudio').innerHTML=`<div class="cols" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><div class="paper"><h2>${arr.length} finding${arr.length===1?'':'s'}</h2>${arr.map((x,i)=>'<button class="item" data-f="'+i+'" aria-pressed="'+(i===chosen)+'">'+esc(x.operation)+'<br>'+esc(x.kind.replaceAll('_',' '))+'</button>').join('')}<div class="foot"><button id="deps" class="quiet">Inspect dependencies ↗</button><br><button class="quiet" id="analysisDownload">Download analysis</button></div>${jsonBlock('Analysis coverage',report.coverage)}</div>
 <div class="paper">${!f?'<h2>No findings</h2><p>No supported change was found. Check the analysis coverage for unresolved references before drawing conclusions.</p>':`<span class="tag">${esc(f.operation)}</span><h2 style="margin:15px 0">${esc(f.kind.replaceAll('_',' '))}</h2><p>${esc(f.reason)}</p>
 ${f.old_field||f.new_field?'<pre>'+esc(f.old_field||'Missing')+' → '+esc(f.new_field||'Removed')+'</pre>':''}
 ${(f.usages||[]).map(u=>'<details><summary>'+esc(u.path)+' · L'+u.line+'</summary><pre>'+esc(u.context)+'</pre></details>').join('')}
 ${jsonBlock('Contract evidence',f.evidence)}
 ${o?'<div class="pair">'+options('Current',o.old)+options('Replacement',o.new)+'</div><label>Conversion<select id="conversion"><option value="identity">Keep the value</option><option value="divide_by_100">Divide integer cents by 100</option></select></label><p>For the invoice sample, choose /total and /billing/amount_cents. Divide cents by 100 to restore dollars.</p><input id="why" aria-label="Business reason" placeholder="Explain the conversion and units">':''}
 ${f.repair_supported||o?'<label class="row"><input type="checkbox" id="confirmMap">I confirm this mapping and its meaning.</label><button class="go" id="prepare" disabled>Prepare patch →</button>':'<b>Manual review required. No patch will be generated.</b>'}`}</div></div>`;
 $('analysisDownload').onclick=()=>save('analysis.json',pretty(report));$('deps').onclick=city;
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.f);go(1)});
 if(!$('prepare'))return;
 $('confirmMap').onchange=()=>$('prepare').disabled=!$('confirmMap').checked;
 if(o)for(let k of ['Current','Replacement','conversion','why'])$(k).oninput=()=>{$('confirmMap').checked=false;$('prepare').disabled=true};
 $('prepare').onclick=()=>busy('Preparing patch…',async()=>{
 if(!$('confirmMap').checked)return;
 const mapping=o?{old_path:$('Current').value,new_path:$('Replacement').value,transform:$('conversion').value,rationale:$('why').value}:null;
 patch=await call('patch',{value,finding:f.id,mapping});checks=null;go(2)
 })
}
function reviewPanel(){
 $('resultsStudio').innerHTML=`<div class="paper"><div class="bar"><h2>Proposed diff</h2><button id="compareDeps">Compare dependencies</button></div><p>${esc(patch.rationale)}</p><pre>${patch.diff.split('\n').map(l=>'<span class="'+(l.startsWith('+')?'add':l.startsWith('-')?'remove':'')+'">'+esc(l)+'</span>').join('')}</pre>
 <label class="row"><input type="checkbox" id="approveCheck">I reviewed and approve this exact patch.</label><div class="bar foot"><button id="reject">Reject</button><button id="approve" class="go" disabled>Approve &amp; continue →</button></div></div>`;
 $('compareDeps').onclick=city;$('reject').onclick=()=>{patch=null;go(1)};$('approveCheck').onchange=()=>$('approve').disabled=!$('approveCheck').checked;
 $('approve').onclick=()=>{if($('approveCheck').checked){checks=null;go(3)}}
}
function verifyPanel(){
 $('resultsStudio').innerHTML=`<div class="paper"><h2>Static verification</h2><p>Recreate the approved edit, compare its digest and compile Python without running the project. Use local Migration Studio for isolated application tests.</p><button id="runStatic" class="go">Run checks</button><div id="checkList"></div><div class="foot"><button class="go" id="exportStep" disabled>Continue to export →</button></div></div>`;
 $('runStatic').onclick=()=>busy('Checking the approved patch…',async()=>{
 $('exportStep').disabled=true;checks=null;$('checkList').replaceChildren();
 checks=await call('verify',{value,finding:patch.finding_id,mapping:patch.semantic_mapping,approved:patch.candidate_hash,diff:patch.diff});
 $('checkList').innerHTML=checks.map(c=>'<div class="bar foot"><span>'+esc(c.name)+'</span><b>'+esc(c.status.replaceAll('_',' '))+'</b></div>').join('');
 $('exportStep').disabled=!checks.every(c=>c.status==='passed'||c.status==='not_run')
 });
 $('exportStep').onclick=()=>go(4)
}
function exportPanel(){
 $('resultsStudio').innerHTML='<div class="paper"><h2>Migration files</h2><p>Review the patch locally before applying it. The browser report records static checks only. For a complete MCP evidence bundle, run the approved tests in local Studio.</p><div class="strip"><button id="diffDownload" class="go">Download patch</button><button id="reviewDownload">Download static review</button><button id="analysisDownload">Download analysis</button></div><div class="foot"><a href="#audit">Try the agent evidence check →</a></div></div>';
 $('diffDownload').onclick=()=>save('migration.patch',patch.diff);$('reviewDownload').onclick=()=>save('static-review.json',pretty({scope:'Static checks only. Application tests not run.',finding:report.findings[chosen],source_hash:patch.source_hash,candidate_hash:patch.candidate_hash,diff:patch.diff,checks}));$('analysisDownload').onclick=()=>save('analysis.json',pretty(report))
}
thumbnail();load();connect().catch(e=>notice('Python could not start. Retry with Analyze changes. '+e.message))
})();