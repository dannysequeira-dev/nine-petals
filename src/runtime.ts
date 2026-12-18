/* Shared recipient experience runtime — no dependencies, network or storage. */
type PetalId = 'greeting'|'letter'|'flowers'|'terminal'|'stars'|'coffee'|'memory'|'light'|'reasons';
type Petal = {
  experience: PetalId; recipient: string; sender: string; title: string;
  message: string; detail: string; items: string[]; flower: string; image: string;
};
type Template = {
  id: PetalId; number: string; name: string; description: string; icon: string;
  title: string; message: string; detail?: string; items?: string[];
};
const NP: any = (() => {
  const templates: Template[] = [
    {id:'greeting',number:'01',name:'Lucky to Know You',description:'A little note for someone who makes ordinary days brighter.',icon:'sun',title:'I’m lucky to know you.',message:'Some people make an ordinary day feel extraordinary. Thank you for being one of them.'},
    {id:'letter',number:'02',name:'Unwritten Letter',description:'An envelope opens and your words slowly come to life.',icon:'letter',title:'A letter for you',message:'There are things I can write more easily than I can say. So I made this little corner of the internet for you. I hope it brings you a smile.'},
    {id:'flowers',number:'03',name:'A Flower for You',description:'A small garden blooms with a personal dedication.',icon:'flower',title:'A flower for you',message:'Something beautiful for someone who deserves beautiful things.'},
    {id:'terminal',number:'04',name:'Hello, Beautiful',description:'A small terminal, a typed message, a little courage.',icon:'terminal',title:'A message, from my world to yours.',message:'Hello! I thought I would share a little piece of my world with you. It is a pleasure to know you.'},
    {id:'stars',number:'05',name:'Somewhere Among the Stars',description:'Connect a constellation, one little message at a time.',icon:'stars',title:'Somewhere among the stars',message:'Every little light is a reason to be grateful.',items:['Your kindness','Your courage','Your laughter','Your warmth','The little things you do','The way you make people feel seen']},
    {id:'coffee',number:'06',name:'Coffee With You',description:'An invitation to slow down and share a warm moment.',icon:'coffee',title:'Coffee with you?',message:'Would you like to share a coffee sometime? No pressure — just a little time to talk.',detail:'Whenever it feels right'},
    {id:'memory',number:'07',name:'A Moment to Keep',description:'A photograph and a message, tucked away like a memory.',icon:'memory',title:'A moment to keep',message:'Some little moments stay with us for a long time.',detail:'A day worth remembering'},
    {id:'light',number:'08',name:'A Little Light',description:'A quiet light and a few words of encouragement.',icon:'light',title:'A little light for today',message:'May you find peace in the middle of everything, and remember that you are loved.',detail:'Let all that you do be done in love. — 1 Corinthians 16:14'},
    {id:'reasons',number:'09',name:'Nine Reasons',description:'Nine petals reveal nine thoughtful reasons, one by one.',icon:'reasons',title:'Nine little things',message:'Thank you for being you.',items:['Your kindness','Your smile','Your patience','Your honesty','Your strength','Your curiosity','Your generosity','Your sense of humor','The joy you bring']}
  ];
  const flowerTypes = ['sunflower','rose','tulip'];
  function clean(value: unknown, fallback='', max=4000): string {
    if (typeof value !== 'string') return fallback;
    return value.replace(/\u0000/g,'').slice(0,max);
  }
  function normalize(value: any): Petal {
    if(!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Choose a valid experience configuration.');
    const t=templates.find(t=>t.id===value.experience);
    if(!t) throw new Error('Unknown experience.');
    const count=t.id==='reasons'?9:t.id==='stars'?6:0;
    const items=Array.from({length:count},(_,i)=>clean(Array.isArray(value.items)?value.items[i]:undefined,t.items?.[i]||'',240));
    const image=typeof value.image==='string' && value.image.length<=4200000 && /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value.image) ? value.image:'';
    return {
      experience:t.id, recipient:clean(value.recipient,'',100),sender:clean(value.sender,'',100),
      title:clean(value.title,t.title,160),message:clean(value.message,t.message,4000),
      detail:clean(value.detail,t.detail||'',400),items,flower:flowerTypes.includes(value.flower)?value.flower:'sunflower',
      image:t.id==='memory'?image:''
    };
  }
  function defaults(id: PetalId): Petal { return normalize({experience:id}); }
  function element(tag: string, cls='', text=''): HTMLElement {
    const e=document.createElement(tag); if(cls)e.className=cls; if(text)e.textContent=text; return e;
  }
  function button(text: string, action: ()=>void, cls='petal-action'): HTMLButtonElement {
    const b=element('button',cls,text) as HTMLButtonElement;b.type='button';b.addEventListener('click',action);return b;
  }
  function mount(root: HTMLElement, raw: any, options: {preview?:boolean}={}): ()=>void {
    const c=normalize(raw), t=templates.find(x=>x.id===c.experience)!;
    const timers=new Set<ReturnType<typeof setTimeout>>();let alive=true;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function later(fn:()=>void,ms:number){const id=setTimeout(()=>{timers.delete(id);if(alive)fn();},ms);timers.add(id);return id;}
    function stop(){alive=false;timers.forEach(clearTimeout);timers.clear();}
    root.replaceChildren();
    const stage=element('article','petal-stage exp-'+c.experience);
    stage.setAttribute('aria-label',t.name);
    const scene=element('div','petal-scene'); stage.append(scene);
    function heading(title=c.title){const h=element('h1','petal-title',title);return h;}
    function message(text=c.message){return element('p','petal-copy',text);}
    function signature(){return c.sender?element('p','petal-signature','With care, '+c.sender):element('span');}
    function intro(){const d=element('div','petal-intro');if(c.recipient)d.append(element('p','petal-recipient','For '+c.recipient));return d;}
    function animateText(target:HTMLElement,text:string,done:()=>void){
      const chars=Array.from(text);let i=0;let finished=false;const finish=()=>{if(finished)return;finished=true;target.textContent=text;done();};
      if(reduced||!chars.length){finish();return finish;}
      const tick=()=>{if(finished||!alive)return;i+=Math.max(1,Math.ceil(chars.length/180));target.textContent=chars.slice(0,i).join('');if(i<chars.length)later(tick,34);else finish();};
      tick();return finish;
    }
    function revealText(container:HTMLElement, text:string){
      const body=message('');const skip=button('Show full message',()=>finish(),'petal-link');container.append(body,skip);
      let finish=()=>{};finish=animateText(body,text,()=>skip.remove());
    }
    function addSparkles(host:HTMLElement,count=10){
      const layer=element('div','sparkle-layer');layer.setAttribute('aria-hidden','true');
      for(let i=0;i<count;i++){const e=element('i');e.style.setProperty('--i',String(i));e.style.left=((i*37+9)%94+3)+'%';e.style.top=((i*23+11)%88+5)+'%';layer.append(e);}host.append(layer);
    }
    switch(c.experience){
      case 'greeting':{
        addSparkles(scene,12);
        const sun=element('div','greeting-sun');sun.setAttribute('aria-hidden','true');sun.append(element('span'));scene.append(sun);
        const content=intro();content.append(heading(),message(),signature());scene.append(content);break;
      }
      case 'letter':{
        const content=intro();content.append(heading());
        const env=element('div','envelope');env.setAttribute('aria-hidden','true');env.append(element('div','envelope-flap'),element('div','envelope-seal','✦'));
        const letter=element('div','letter-paper');letter.hidden=true;
        const open=button('Open the letter',()=>{env.classList.add('opened');open.hidden=true;letter.hidden=false;letter.replaceChildren();revealText(letter,c.message);letter.append(signature());});
        content.append(env,open,letter);scene.append(content);break;
      }
      case 'flowers':{
        const garden=element('div','garden '+c.flower);garden.setAttribute('aria-hidden','true');
        for(const n of [0,1,2]){const stem=element('div','flower-stem');stem.style.setProperty('--index',String(n));const bloom=element('div','flower-bloom');for(let i=0;i<12;i++){const p=element('i','flower-petal');p.style.setProperty('--rotate',i*30+'deg');bloom.append(p);}bloom.append(element('span','flower-center'));stem.append(element('div','flower-leaf'),element('div','flower-leaf opposite'),bloom);garden.append(stem);}
        const content=intro();content.append(garden,heading(),message(),signature());scene.append(content);break;
      }
      case 'terminal':{
        const content=intro();content.append(heading());
        const terminal=element('div','terminal-window');const bar=element('div','terminal-bar');bar.append(element('i'),element('i'),element('i'),element('span','','nine-petals'));
        const body=element('div','terminal-body');body.append(element('p','terminal-command','$ nine-petals greet'),element('p','terminal-muted','[ ready ] a little message from my world'));
        const output=element('pre','terminal-output');body.append(output);const run=button('Run message',()=>{run.disabled=true;output.textContent='';animateText(output,c.message,()=>{run.disabled=false;run.textContent='Replay message';});},'petal-action terminal-run');
        body.append(run);terminal.append(bar,body);content.append(terminal,signature());scene.append(content);break;
      }
      case 'stars':{
        addSparkles(scene,15);const content=intro();content.append(heading());
        const sky=element('div','constellation');sky.setAttribute('aria-label','Six interactive stars');
        const locations=[[15,57],[30,26],[48,45],[65,15],[74,60],[88,36]];const read=new Set<number>();
        const status=element('p','interaction-status','Choose a star');status.setAttribute('aria-live','polite');
        const final=element('div','final-note');final.hidden=true;
        c.items.forEach((item,i)=>{const b=button('✧',()=>{read.add(i);b.classList.add('revealed');b.setAttribute('aria-pressed','true');status.textContent=item||'A little light';if(read.size===c.items.length){final.hidden=false;final.replaceChildren(message(),signature());}},'star-button');
          b.style.left=locations[i][0]+'%';b.style.top=locations[i][1]+'%';b.setAttribute('aria-label','Star '+(i+1));b.setAttribute('aria-pressed','false');sky.append(b);});
        content.append(sky,status,final);scene.append(content);break;
      }
      case 'coffee':{
        const content=intro();const cup=element('div','coffee-art');cup.setAttribute('aria-hidden','true');const steam=element('div','steam');for(let i=0;i<3;i++)steam.append(element('i'));cup.append(steam,element('div','coffee-cup'),element('div','coffee-saucer'));
        content.append(cup,heading(),message());if(c.detail)content.append(element('p','coffee-detail',c.detail));content.append(signature());scene.append(content);break;
      }
      case 'memory':{
        const content=intro();content.append(heading());const frame=element('figure','polaroid');const pic=element('div','polaroid-image');if(c.image){const image=document.createElement('img');image.alt='A shared memory';image.src=c.image;pic.append(image);}else{pic.classList.add('memory-placeholder');pic.append(element('span','','✦'));}frame.append(pic,element('figcaption','',c.detail||'A moment worth keeping'));content.append(frame,message(),signature());scene.append(content);break;
      }
      case 'light':{
        const content=intro();content.append(heading());const candle=element('div','candle');candle.setAttribute('aria-hidden','true');candle.append(element('div','candle-halo'),element('div','candle-flame'),element('div','candle-wick'),element('div','candle-wax'));
        const note=element('div','light-note');note.hidden=true;
        const ignite=button('Light a candle',()=>{candle.classList.add('lit');ignite.hidden=true;note.hidden=false;note.append(message());if(c.detail)note.append(element('p','light-verse',c.detail));note.append(signature());});
        content.append(candle,ignite,note);scene.append(content);break;
      }
      case 'reasons':{
        const content=intro();content.append(heading());const petals=element('div','reason-flower');const center=element('div','reason-center','✝');center.setAttribute('aria-hidden','true');petals.append(center);
        const status=element('p','interaction-status','Choose a petal');status.setAttribute('aria-live','polite');const read=new Set<number>();const final=element('div','final-note');final.hidden=true;
        c.items.forEach((item,i)=>{const angle=(i/9)*Math.PI*2-Math.PI/2;const b=button(String(i+1),()=>{read.add(i);b.classList.add('revealed');b.setAttribute('aria-pressed','true');status.textContent=item||'A little reason';if(read.size===9){final.hidden=false;final.replaceChildren(message(),signature());}},'reason-petal');b.style.left=(50+37*Math.cos(angle))+'%';b.style.top=(50+37*Math.sin(angle))+'%';b.style.setProperty('--angle',(i*40)+'deg');b.setAttribute('aria-label','Petal '+(i+1));b.setAttribute('aria-pressed','false');petals.append(b);});
        content.append(petals,status,final);scene.append(content);break;
      }
    }
    if(!options.preview){const foot=element('footer','petal-footer','Nine Petals · Made with care');stage.append(foot);}
    root.append(stage);return stop;
  }
  function jsonScript(value:any):string{return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
  function escapeHtml(s:string):string{return s.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]!));}
  function makeHtml(raw:any,css:string,runtime:string):string {
    const c=normalize(raw);
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>'+escapeHtml(c.title||'Nine Petals')+'</title><style>'+css+'</style></head><body class="recipient-page"><main id="petal-root"></main><script type="application/json" id="petal-config">'+jsonScript(c)+'</script><script>'+runtime.replace(/<\/script/gi,'<\\/script')+'\nNP.mount(document.getElementById("petal-root"),JSON.parse(document.getElementById("petal-config").textContent));</script></body></html>';
  }
  return {templates,normalize,defaults,mount,makeHtml,jsonScript,escapeHtml};
})();
