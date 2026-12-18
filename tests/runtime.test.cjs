const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const runtime=fs.readFileSync(path.join(root,'dist/runtime.js'),'utf8');
class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.parent=null;this.style={setProperty:(name,value)=>{this.style[name]=value}};this.attrs={};this.events={};this.hidden=false;this.textContent='';this.className='';this.classList={add:(c)=>{this.className+=' '+c},toggle:(c,on)=>{if(on)this.classList.add(c)}};}
  append(...children){for(const child of children){this.children.push(child);child.parent=this;}}
  replaceChildren(...children){this.children=[];this.append(...children);}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(i=>i!==this);}
  setAttribute(n,v){this.attrs[n]=v;}
  addEventListener(name,fn){this.events[name]=fn;}
  click(){this.events.click?.();}
}
const document={createElement:tag=>new Element(tag)};
const context=vm.createContext({document,window:{matchMedia:()=>({matches:true})},setTimeout,clearTimeout});
const NP=vm.runInContext(runtime+'\nNP',context);
const plain=obj=>JSON.parse(JSON.stringify(obj));
const all=(root,fn)=>[...(fn(root)?[root]:[]),...root.children.flatMap(c=>all(c,fn))];
const text=root=>[root.textContent,...root.children.map(text)].join(' ');
const findButton=(root,label)=>all(root,e=>e.tagName==='button'&&e.textContent===label)[0];
const ids=['greeting','letter','flowers','terminal','stars','coffee','memory','light','reasons'];

test('catalog: exactly nine unique templates; checked-in terminal metadata matches',()=>{
  assert.deepEqual(plain(NP.templates.map(t=>t.id)),ids);
  assert.deepEqual(plain(NP.templates.map(t=>NP.defaults(t.id))),JSON.parse(fs.readFileSync(path.join(root,'examples/catalog.json'),'utf8')));
});
test('config rejects unknown ids, caps input and validates images',()=>{
  assert.throws(()=>NP.normalize({experience:'other'}),/Unknown/);
  const c=NP.normalize({experience:'greeting',message:'x'.repeat(5000),recipient:'y'.repeat(200),image:'data:image/png;base64,YQ=='});
  assert.equal(c.message.length,4000);assert.equal(c.recipient.length,100);assert.equal(c.image,'');
  assert.equal(NP.normalize({experience:'memory',image:'https://example.com'}).image,'');
  assert.equal(NP.normalize({experience:'memory',image:'data:image/png;base64,YQ=='}).image,'data:image/png;base64,YQ==');
  assert.equal(NP.normalize({experience:'reasons',items:['First']}).items.length,9);
});
test('mounts all nine experiences and cleanup is callable',()=>{
  for(const id of ids){const host=new Element('main');const stop=NP.mount(host,NP.defaults(id));assert.equal(host.children.length,1,id);assert.match(host.children[0].className,new RegExp('exp-'+id));stop();}
});
test('letter opens and shows exact user message as text',()=>{
  const host=new Element('main');let c=NP.defaults('letter');c.message='<img src=x onerror=alert(1)>';NP.mount(host,c);
  findButton(host,'Open the letter').click();assert.ok(text(host).includes(c.message));
  assert.equal(all(host,e=>e.tagName==='img').length,0);
});
test('terminal and light reveal their personal messages',()=>{
  for(const [id,label] of [['terminal','Run message'],['light','Light a candle']]){
    const host=new Element('main'),c=NP.defaults(id);NP.mount(host,c);findButton(host,label).click();assert.ok(text(host).includes(c.message),id);
  }
});
test('six stars and nine petals each reveal all items and final message',()=>{
  for(const [id,className,count] of [['stars','star-button',6],['reasons','reason-petal',9]]){
    const host=new Element('main'),c=NP.defaults(id);NP.mount(host,c);
    const bs=all(host,e=>e.className.includes(className));assert.equal(bs.length,count);
    bs.forEach((b,i)=>{b.click();assert.ok(text(host).includes(c.items[i]));assert.equal(b.attrs['aria-pressed'],'true');});
    assert.ok(text(host).includes(c.message));assert.equal(all(host,e=>e.className==='final-note')[0].hidden,false);
  }
});
test('HTML export is self contained, safely serialized and has a restrictive CSP',()=>{
  const payload='</script><script>globalThis.bad=1</script><img src=x>';
  const html=NP.makeHtml({...NP.defaults('letter'),title:payload,message:payload},'body{}',runtime);
  assert.ok(html.includes('Content-Security-Policy'));
  assert.ok(!html.includes(payload));assert.ok(html.includes('\\u003c/script\\u003e'));
  const json=html.match(/id="petal-config">([\s\S]*?)<\/script>/)[1];
  assert.equal(JSON.parse(json).message,payload);
  assert.ok(!/<script[^>]+src=/.test(html));
});
test('studio build embeds code and assets without network fetches',()=>{
  const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
  assert.ok(html.includes('BRAND_EMBLEM="data:image/webp;base64,'));
  assert.ok(!/<script[^>]+src=/.test(html));
  assert.ok(html.includes('no-referrer'));
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(()=>new vm.Script(script));
});
test('studio gallery and all nine editors mount and navigate in a DOM harness',()=>{
  const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
  const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const mount=new Element('div');mount.id='studio';
  class Input extends Element{constructor(){super('input');}}
  class TextArea extends Element{constructor(){super('textarea');}}
  const doc={
    createElement:tag=>tag==='input'?new Input():tag==='textarea'?new TextArea():new Element(tag),
    getElementById:id=>all(mount,e=>e.id===id)[0]||null,
  };
  vm.runInNewContext(source,{document:doc,window:{scrollTo:()=>{},matchMedia:()=>({matches:true}),setTimeout},HTMLInputElement:Input,HTMLTextAreaElement:TextArea,setTimeout,clearTimeout});
  assert.equal(all(mount,e=>e.className==='experience-card').length,9);
  for(let i=0;i<9;i++){
    all(mount,e=>e.className==='experience-card')[i].click();
    assert.equal(all(mount,e=>e.className==='editor-panel').length,1);
    assert.equal(all(mount,e=>e.className.includes('exp-'+ids[i])).length,1);
    findButton(mount,'← All experiences').click();
    assert.equal(all(mount,e=>e.className==='experience-card').length,9);
  }
});
