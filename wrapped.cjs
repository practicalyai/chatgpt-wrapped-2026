#!/usr/bin/env node
'use strict';
const fs=require('node:fs'), path=require('node:path');
const {analyze,readFile}=require('./engine.cjs');
const inflate=require('./fflate.cjs');
const args=process.argv.slice(2);
function value(flag){const i=args.indexOf(flag);return i<0?undefined:args[i+1];}
function main(){
  const output=value('--out'), input=value('--export'), context=value('--context');
  if(!output || Boolean(input)===Boolean(context))throw Error('Use node wrapped.cjs --export FILE_OR_FOLDER --year 2026 --out STORY.html OR --context CONTEXT.json --out STORY.html. Choose a new output file.');
  let recap;
  if(context){
    const c=JSON.parse(fs.readFileSync(context,'utf8'));
    if(!Number.isInteger(c.year)||typeof c.scope!=='string'||!Array.isArray(c.highlights)||!c.highlights.length)throw Error('Context needs a year, a scope and at least one supported highlight.');
    const check=entries=>entries.slice(0,6).map(item=>{if(typeof item.title!=='string'||typeof item.detail!=='string')throw Error('Each highlight or reflection needs title and detail strings.');return {title:item.title.slice(0,100),detail:item.detail.slice(0,325)};});
    recap={mode:'context',year:c.year,scope:c.scope.slice(0,210),highlights:check(c.highlights),reflections:check(c.reflections||[])};
  }else{
    const dir=fs.statSync(input).isDirectory();
    const files=dir?fs.readdirSync(input).filter(f=>/^conversations(?:[-_]\d+)?\.json$/i.test(f)).map(f=>path.join(input,f)):[input];
    if(!files.length)throw Error('Select the ZIP or the folder containing the conversation JSON files.');
    const chats=files.flatMap(f=>readFile(f,fs.readFileSync(f),inflate));
    const result=analyze(chats,Number(value('--year')||2026));recap=result.stats;
    const digest=value('--digest');
    if(digest)fs.writeFileSync(digest,JSON.stringify(result.digest,null,2),{flag:'wx',mode:0o600});
    if(value('--reflections')){
      const items=JSON.parse(fs.readFileSync(value('--reflections'),'utf8'));
      if(!Array.isArray(items)||items.some(item=>typeof item.title!=='string'||typeof item.detail!=='string'))throw Error('Reflections must be a list of {title, detail} entries.');
      recap.reflections=items.slice(0,5).map(i=>({title:i.title.slice(0,100),detail:i.detail.slice(0,325)}));
    }
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  const safe=JSON.stringify(recap).replace(/</g,'\\u003c');
  fs.writeFileSync(output,html.replace(/(<script id="recap" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+safe+b),{flag:'wx',mode:0o600});
  console.log('Wrote '+output+(context?' (context edition)':', '+recap.prompts+' prompts across '+recap.chats+' chats'));
}
try{main()}catch(e){console.error(e.message);process.exitCode=1;}
