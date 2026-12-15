const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
let last;
function fake(){
 const actions={};
 return {value:'',dataset:{},addEventListener(k,f){actions[k]=f},emit(k){actions[k]?.()},classList:{toggle(){}},setAttribute(){},focus(){},replaceChildren(){},remove(){},append(){},click(){last={url:this.href,name:this.download}}};
}
const elements=Object.fromEntries(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>[m[1],fake()]));
elements.palette.textContent=fs.readFileSync('tokens.css','utf8');
const ctx={URL,Blob,setTimeout(){},document:{getElementById:id=>elements[id],querySelectorAll:()=>[],createElement:fake,createTextNode:t=>t,body:fake()},addEventListener(){}};
ctx.window=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script>([\s\S]+?)<\/script>/g))vm.runInContext(m[1],ctx);
const e=elements;
e.downloadPage.emit('click');
assert.equal(last,undefined);
e.scene.value='4';e.scene.emit('change');
assert.equal(e.sceneName.textContent,'市集企劃人');
e.shape.value='16:9';e.shape.emit('change');
assert.ok(e.photoPrompt.value.includes('16:9'));
e.tryBio.emit('click');e.downloadPage.emit('click');
assert.equal(last.name,'教學範例_我的個人頁.html');
const resolve=require('node:buffer').resolveObjectURL;
const sample=resolve(last.url);URL.revokeObjectURL(last.url);
e.name.value='小安';e.story.value='在班會整理問題';e.goal.value='';e.story.emit('input');
e.scene.value='1';e.scene.emit('change');
assert.equal(e.name.value,'小安');assert.equal(e.story.value,'在班會整理問題');
assert.equal(e.goal.placeholder,'例如，'+ctx.Campus.roles[1].goal);
e.downloadPage.emit('click');
assert.equal(last.name,'我的個人頁.html');
const real=resolve(last.url);URL.revokeObjectURL(last.url);
Promise.all([sample.text(),real.text()]).then(([s,r])=>{
 assert.ok(s.includes('教學範例')&&s.includes('小予')&&s.includes('杯子容量'));
 assert.ok(!r.includes('教學範例')&&r.includes('小安')&&r.includes('在班會整理問題')&&!r.includes('小予'));
 assert.ok(!r.includes('<script')&&r.includes('--color-accent:'));
 console.log('Passed actual app export handlers using mock DOM and Node Blob URLs:',sample.size,real.size);
});
