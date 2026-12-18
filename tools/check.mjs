import {spawnSync} from 'node:child_process';
const run=(cmd,args)=>{
  const result=spawnSync(cmd,args,{stdio:'inherit',shell:false});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
};
run(process.execPath,['tools/build.mjs']);
run(process.execPath,['--test','tests/runtime.test.cjs']);
const candidates=process.env.PYTHON?[[process.env.PYTHON,[]]]:(process.platform==='win32'?[['py',['-3']],['python',[]],['python3',[]]]:[['python3',[]],['python',[]]]);
const python=candidates.find(([cmd,args])=>spawnSync(cmd,[...args,'--version'],{stdio:'ignore'}).status===0);
if(!python){console.error('Python 3.10+ is required for the terminal checks.');process.exit(2);}
run(python[0],[...python[1],'-m','unittest','discover','-s','tests','-p','test_*.py']);
