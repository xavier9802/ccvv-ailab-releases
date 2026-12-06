const CHANNELS=[
 {id:'stable',label:'STABLE',title:'稳定更新源',description:'面向正式部署环境的稳定更新'},
 {id:'beta',label:'BETA',title:'公开测试更新源',description:'用于候选版本和公开测试'},
 {id:'nightly',label:'NIGHTLY',title:'内部预览更新源',description:'用于持续集成与内部预览'}
];
const state={index:null,filter:'all',query:'',latestStatus:{}};
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const safePath=value=>typeof value==='string'&&/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+(?:\.[a-z0-9]+)?$/i.test(value)&&!value.split('/').includes('..');
const time=value=>Number.isFinite(value)?new Date(value*1000).toLocaleString('zh-CN',{hour12:false}):'—';
const bytes=value=>{const binary=atob(value);return Uint8Array.from(binary,c=>c.charCodeAt(0));};
const hex=value=>Array.from(value,b=>b.toString(16).padStart(2,'0')).join('');
async function payloadDigest(payload){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(payload))));}
function pemBytes(pem){const body=pem.replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g,'');return bytes(body);}
async function verifyEnvelope(envelope){
 if(!globalThis.crypto?.subtle)return {state:'unsupported'};
 try{
  const response=await fetch('./keys/'+encodeURIComponent(envelope.keyId)+'.pem',{cache:'no-store'});
  if(!response.ok)return {state:'key-missing'};
  const pem=await response.text();
  const key=await crypto.subtle.importKey('spki',pemBytes(pem),{name:'Ed25519'},false,['verify']);
  const valid=await crypto.subtle.verify({name:'Ed25519'},key,bytes(envelope.signature),bytes(envelope.payload));
  return {state:valid?'verified':'invalid'};
 }catch{return {state:'unsupported'};}
}
function meta(parent,label,value){const item=el('div','channel-stat');item.append(el('b','',value));item.append(el('span','',label));parent.append(item);}
function statusPill(state){const map={verified:['签名有效','ok'],pending:['公钥未发布','warn'],unsupported:['浏览器不支持验签','warn'],invalid:['验签失败','bad'],error:['清单不匹配','bad'],empty:['尚未发布','']};const [label,cls]=map[state]||['待检查','warn'];return el('span','status-pill '+cls,label);}
async function loadLatest(channel,entry){
 if(!entry)return {state:'empty'};
 if(!safePath(entry.latestPath)||!safePath(entry.routePath))return {state:'error'};
 try{
  const response=await fetch('./'+entry.latestPath,{cache:'no-store'});
  if(!response.ok)throw Error('latest feed unavailable');
  const envelope=await response.json(),digest=await payloadDigest(envelope.payload);
  const manifest=JSON.parse(new TextDecoder().decode(bytes(envelope.payload)));
  if(envelope.keyId!==entry.keyId||digest!==entry.payloadSha256||manifest.channel!==channel||manifest.version!==entry.version||manifest.sequence!==entry.sequence||manifest.fromSequence!==entry.fromSequence||manifest.product!=='ccvv-ailab')return {state:'error'};
  return await verifyEnvelope(envelope);
 }catch{return {state:'error'};}
}
function renderChannel(channel){
 const entry=state.index.channels?.[channel.id]?.latest||null,card=el('article','channel-card'),top=el('div','channel-top');
 top.append(el('span','channel-name',channel.label));
 const verification=state.latestStatus[channel.id]||{state:entry?'pending':'empty'};
 top.append(statusPill(verification.state));card.append(top);
 card.append(el('h3','',entry?.version||'暂无发行'));
 card.append(el('div','channel-sub',channel.title+' · '+channel.description));
 if(entry){
  const stats=el('div','channel-stats');
  meta(stats,'发行序号','#'+entry.sequence);
  meta(stats,'来源序号','from-'+entry.fromSequence);
  meta(stats,'历史版本',state.index.channels[channel.id].releaseCount+' 个');
  card.append(stats);
  const links=el('div','channel-links');
  if(safePath(entry.latestPath)){const a=el('a','small-link','最新签名清单');a.href='./'+entry.latestPath;links.append(a);}
  if(safePath(entry.routePath)){const a=el('a','small-link','来源升级路径');a.href='./'+entry.routePath;links.append(a);}
  card.append(links);
 }else card.append(el('div','empty-channel','该通道还没有已发布的签名版本。'));
 return card;
}
function renderHistory(){
 const root=$('history-list');root.replaceChildren();
 const query=state.query.trim().toLowerCase();
 const releases=(state.index?.releases||[]).filter(item=>(state.filter==='all'||item.channel===state.filter)&&(!query||[item.version,item.channel,item.sequence,item.fromSequence,item.notes].join(' ').toLowerCase().includes(query)));
 $('history-count').textContent=releases.length+' / '+(state.index?.releases?.length||0)+' 条记录';
 if(!releases.length){root.append(el('div','empty-state',state.index?.releases?.length?'没有符合条件的发行记录。':'暂无历史发行记录。'));return;}
 for(const item of releases){
  const row=el('article','release-row'),main=el('div','release-main'),line=el('div','release-line');
  line.append(el('span','release-version',item.version));
  line.append(el('span','release-channel',item.channel.toUpperCase()));
  line.append(el('span','status-pill','序号 #'+item.sequence));
  main.append(line);
  const metadata=el('div','release-meta');
  metadata.append(el('span','', '来源序号 from-'+item.fromSequence));
  metadata.append(el('span','', '签发于 '+time(item.issuedAt)));
  metadata.append(el('span','', '密钥 '+item.keyId));
  main.append(metadata);
  if(item.notes)main.append(el('p','release-notes',item.notes));
  const actions=el('div','release-actions');
  if(safePath(item.archivePath)){const a=el('a','action-link primary','查看签名清单');a.href='./'+item.archivePath;actions.append(a);}
  const latest=state.index.channels?.[item.channel]?.latest;
  if(latest&&latest.sequence===item.sequence&&safePath(latest.routePath)){const a=el('a','action-link','来源升级路径');a.href='./'+latest.routePath;actions.append(a);}
  if(safePath(item.archivePath)){const copy=el('button','action-link','复制清单地址');copy.type='button';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(new URL('./'+item.archivePath,location.href).href);copy.textContent='已复制';}catch{copy.textContent='复制失败';}});actions.append(copy);}
  row.append(main,actions);root.append(row);
 }
}
function renderAll(){
 const grid=$('channel-grid');grid.replaceChildren();
 for(const channel of CHANNELS)grid.append(renderChannel(channel));
 renderHistory();
}
async function start(){
 try{
  const response=await fetch('./release-index.json',{cache:'no-store'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const index=await response.json();
  if(index.format!==1||index.product!=='ccvv-ailab'||!index.channels||!Array.isArray(index.releases))throw Error('发行索引格式不正确');
  state.index=index;
  $('index-updated').textContent=time(index.generatedAt);
  const results=await Promise.all(CHANNELS.map(async channel=>[channel.id,await loadLatest(channel,index.channels[channel.id]?.latest||null)]));
  state.latestStatus=Object.fromEntries(results);
  const verified=results.filter(([,v])=>v.state==='verified').length;
  const pending=results.filter(([,v])=>v.state==='key-missing'||v.state==='unsupported').length;
  const failed=results.filter(([,v])=>v.state==='invalid'||v.state==='error').length;
  $('feed-status').textContent=failed?('发现 '+failed+' 项清单校验异常'):pending?('索引已同步 · '+verified+' 个通道完成验签'):('发行索引已同步 · '+verified+' 个通道签名有效');
  renderAll();
 }catch(error){
  $('feed-status').textContent='发行索引读取失败';
  $('index-updated').textContent='—';
  $('channel-grid').replaceChildren(el('div','empty-state','无法读取发行索引：'+(error.message||error)));
  $('history-list').replaceChildren(el('div','empty-state','发行历史暂不可用，请稍后刷新。'));
 }
}
$('history-search').addEventListener('input',event=>{state.query=event.target.value;renderHistory();});
document.querySelectorAll('[data-channel]').forEach(button=>button.addEventListener('click',()=>{
 state.filter=button.dataset.channel;
 document.querySelectorAll('[data-channel]').forEach(item=>item.classList.toggle('active',item===button));
 renderHistory();
}));
start();
