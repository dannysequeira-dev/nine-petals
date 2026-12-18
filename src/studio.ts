/* Studio — local-only editor. Build embeds the shared runtime, CSS and approved emblem. */
declare const NP: any;
declare const EXPORT_RUNTIME: string;
declare const EXPORT_CSS: string;
declare const BRAND_EMBLEM: string;

const studio = (() => {
  const app=document.getElementById('studio')!;
  const byId=(id:string)=>document.getElementById(id)!;
  const state:{current:any;destroy:()=>void;view:'gallery'|'editor';timer:number|null}={current:null,destroy:()=>{},view:'gallery',timer:null};
  const node=(tag:string,cls='',text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const btn=(label:string,cb:()=>void,cls='button')=>{const b=node('button',cls,label) as HTMLButtonElement;b.type='button';b.addEventListener('click',cb);return b;};
  function setStatus(message:string,error=false){const e=byId('studio-status');e.textContent=message;e.classList.toggle('error',error);}
  function download(content:string,name:string,type:string){
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([content],{type}));
    a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function brand(){const image=document.createElement('img');image.src=BRAND_EMBLEM;image.alt='Nine Petals emblem';image.className='brand-mark';return image;}
  function header(){
    const h=node('header','studio-header');const b=node('button','brand-button') as HTMLButtonElement; b.type='button';
    b.addEventListener('click',()=>showGallery());b.append(brand(),node('span','brand-name','Nine Petals'));
    const nav=node('div','studio-nav');nav.append(btn('Experiences',()=>showGallery(),'nav-button'),btn('Import configuration',()=>importConfig(),'nav-button secondary'));h.append(b,nav);return h;
  }
  function iconArt(id:string){
    const tile=node('div','tile-art tile-'+id);tile.setAttribute('aria-hidden','true');
    if(id==='reasons'){const image=document.createElement('img');image.src=BRAND_EMBLEM;image.alt='';tile.append(image);return tile;}
    if(id==='greeting'){tile.append(node('div','mini-sun'),node('span','mini-line','So lucky to know you'));}
    if(id==='letter'){const env=node('div','mini-envelope');env.append(node('i'),node('span','','✦'));tile.append(env);}
    if(id==='flowers'){const wrap=node('div','mini-bouquet');for(let k=0;k<3;k++){const flower=node('div','mini-flower');for(let i=0;i<8;i++){const p=node('i');p.style.transform='rotate('+(i*45)+'deg) translateY(-13px)';flower.append(p);}flower.append(node('b'));wrap.append(flower);}tile.append(wrap);}
    if(id==='terminal'){const term=node('div','mini-terminal');const top=node('div','mini-terminal-bar');top.append(node('i'),node('i'),node('i'));term.append(top,node('div','mini-terminal-code','$ hello, beautiful_'),node('div','mini-terminal-code muted','> a little message for you'));tile.append(term);}
    if(id==='stars'){const w=node('div','mini-stars');const loc=[[10,65],[28,28],[45,52],[61,12],[78,63],[91,24]];loc.forEach((p,i)=>{const a=node('i','',i%2?'✦':'✧');a.style.left=p[0]+'%';a.style.top=p[1]+'%';w.append(a);});tile.append(w);}
    if(id==='coffee'){const cup=node('div','mini-cup');cup.append(node('i'),node('i'),node('i'));tile.append(cup);}
    if(id==='memory'){const p=node('div','mini-polaroid');p.append(node('div','mini-photo','✦'),node('span','','a moment to keep'));tile.append(p);}
    if(id==='light'){const candle=node('div','mini-candle');candle.append(node('div','mini-flame'));tile.append(candle);}
    return tile;
  }
  function showGallery(){
    state.destroy();if(state.timer!==null){clearTimeout(state.timer);state.timer=null;}state.view='gallery';app.replaceChildren();app.append(header());
    const main=node('main','gallery-main');const hero=node('section','gallery-hero');
    const heroCopy=node('div','hero-copy');heroCopy.append(node('p','eyebrow','A little piece of your world'),node('h1','hero-title','Make something beautiful.'),node('p','hero-subtitle','Nine ways to express care through code. Choose an experience, make it yours, and share it as a small gift.'));
    const heroArt=node('div','hero-art');heroArt.append(brand());hero.append(heroCopy,heroArt);main.append(hero);
    const section=node('section','gallery');const label=node('div','section-top');label.append(node('h2','','Choose an experience'),node('span','subtle','9 petals'));
    const grid=node('div','card-grid');
    NP.templates.forEach((t:any)=>{
      const b=btn('',()=>openExperience(t.id),'experience-card');
      const picture=iconArt(t.id);const copy=node('div','card-copy');const top=node('div','card-title');top.append(node('h3','',t.name),node('span','card-number',t.number));copy.append(top,node('p','',t.description),node('span','card-action','Personalize  →'));b.append(picture,copy);grid.append(b);
    });
    section.append(label,grid);main.append(section);
    const foot=node('footer','studio-footer');foot.append(node('span','','Inspired by grace. Written in code.'),node('span','','Local-first · No accounts · No tracking'));main.append(foot);app.append(main);
    window.scrollTo(0,0);
  }
  function importConfig(){
    const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
    input.addEventListener('change',async()=>{const f=input.files?.[0];if(!f)return;try{if(f.size>5_000_000)throw Error('Configuration is too large.');const raw=JSON.parse(await f.text());openExperience(raw.experience,NP.normalize(raw));}catch(e:any){if(state.view==='editor')setStatus(e.message,true);else alert('Could not import configuration: '+e.message);}});
    input.click();
  }
  function openExperience(id:string,initial?:any){
    state.destroy();if(state.timer!==null){clearTimeout(state.timer);state.timer=null;}state.view='editor';state.current=initial||NP.defaults(id);
    const t=NP.templates.find((t:any)=>t.id===id);app.replaceChildren();app.append(header());
    const main=node('main','editor-main');const top=node('div','editor-top');
    const left=node('div','editor-heading');left.append(btn('← All experiences',()=>showGallery(),'back-button'),node('h1','',t.name),node('p','subtle',t.description));top.append(left);main.append(top);
    const layout=node('div','editor-layout');const controls=node('section','editor-panel');controls.append(node('h2','','Make it yours'));
    const form=node('form','editor-form') as HTMLFormElement;form.addEventListener('submit',e=>e.preventDefault());
    function field(label:string,key:string,max:number,multi=false,placeholder=''){
      const wrap=node('label','field');wrap.append(node('span','field-label',label));
      const input=(multi?document.createElement('textarea'):document.createElement('input')) as HTMLInputElement|HTMLTextAreaElement;
      input.name=key;input.maxLength=max;input.value=state.current[key]||'';input.placeholder=placeholder;if(input instanceof HTMLTextAreaElement)input.rows=4;
      input.addEventListener('input',()=>{state.current[key]=input.value;schedulePreview();});wrap.append(input);form.append(wrap);
    }
    field('To (optional)','recipient',100,false,'Someone special');
    field('Title','title',160);
    field('Your message','message',4000,true);
    if(['coffee','memory','light'].includes(id))field(id==='coffee'?'When or where (optional)':id==='memory'?'Date or caption':'Verse or encouragement (optional)','detail',400,true);
    if(id==='flowers'){
      const wrap=node('label','field');wrap.append(node('span','field-label','Flower style'));const select=document.createElement('select');
      for(const item of ['sunflower','rose','tulip']){const o=document.createElement('option');o.value=item;o.textContent=item[0].toUpperCase()+item.slice(1);select.append(o);}select.value=state.current.flower;select.addEventListener('change',()=>{state.current.flower=select.value;schedulePreview();});wrap.append(select);form.append(wrap);
    }
    if(id==='memory'){
      const wrap=node('label','field');wrap.append(node('span','field-label','Your photo (optional)'));
      const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';const note=node('span','field-hint',state.current.image?'Photo attached.':'Choose an image up to 3 MB. It stays in the file you export.');input.addEventListener('change',()=>{const f=input.files?.[0];if(!f)return;if(f.size>3_000_000||!/^image\/(png|jpeg|webp|gif)$/.test(f.type)){setStatus('Choose a PNG, JPEG, WebP or GIF under 3 MB.',true);return;}const reader=new FileReader();reader.onload=()=>{state.current.image=String(reader.result||'');note.textContent='Photo attached.';schedulePreview();};reader.onerror=()=>setStatus('Could not read that image.',true);reader.readAsDataURL(f);});wrap.append(input,note);form.append(wrap,btn('Remove photo',()=>{state.current.image='';input.value='';note.textContent='No photo attached.';schedulePreview();},'button quiet'));
    }
    if(id==='stars'||id==='reasons'){
      form.append(node('h3','field-heading',id==='stars'?'Six little messages':'Nine reasons'));
      state.current.items.forEach((v:string,i:number)=>{const wrap=node('label','field');wrap.append(node('span','field-label',(id==='stars'?'Star ':'Petal ')+(i+1)));const inp=document.createElement('input');inp.value=v;inp.maxLength=240;inp.addEventListener('input',()=>{state.current.items[i]=inp.value;schedulePreview();});wrap.append(inp);form.append(wrap);});
    }
    field('From (optional)','sender',100,false,'Your name');
    controls.append(form);
    const actions=node('div','editor-actions');
    actions.append(btn('Download HTML',()=>{try{download(NP.makeHtml(state.current,EXPORT_CSS,EXPORT_RUNTIME),'nine-petals-'+id+'.html','text/html;charset=utf-8');setStatus('Download created. The HTML works offline and includes your message.');}catch(e:any){setStatus(e.message,true);}},'button primary'),btn('Save configuration',()=>{download(JSON.stringify(NP.normalize(state.current),null,2)+'\n','nine-petals-'+id+'.json','application/json');setStatus('Configuration downloaded. Keep personal messages private.');},'button secondary'));
    controls.append(actions,node('p','field-hint privacy-note','Nothing is uploaded. Your downloaded files include the content you enter.'));
    const status=node('p','studio-status');status.id='studio-status';status.setAttribute('role','status');controls.append(status);
    const previewPanel=node('section','preview-panel');const previewTop=node('div','preview-top');previewTop.append(node('span','preview-label','Live preview'),btn('Replay',()=>renderPreview(),'button quiet'));
    const viewport=node('div','preview-viewport');viewport.id='experience-preview';previewPanel.append(previewTop,viewport);
    layout.append(controls,previewPanel);main.append(layout);app.append(main);renderPreview();window.scrollTo(0,0);
  }
  function renderPreview(){if(state.view!=='editor')return;state.destroy();const root=byId('experience-preview');try{state.destroy=NP.mount(root,state.current,{preview:true});}catch(e:any){setStatus(e.message,true);}}
  function schedulePreview(){if(state.timer!==null)clearTimeout(state.timer);state.timer=window.setTimeout(()=>{state.timer=null;renderPreview();},180);}
  return {showGallery};
})();
studio.showGallery();
