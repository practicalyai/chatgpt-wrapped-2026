/* Shared by the offline page and the command-line runner. */
const Wrapped = (() => {
  const filename = /(?:^|\/)conversations(?:[-_]\d+)?\.json$/i;
  const dateKey = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  function readFile(name, bytes, inflate) {
    const decode = data => JSON.parse(new TextDecoder().decode(data).replace(/^\uFEFF/,''));
    const rows = obj => {
      const list = Array.isArray(obj) ? obj : obj.conversations;
      if (!Array.isArray(list)) throw Error('Expected a list of conversations in the JSON file.');
      return list;
    };
    if (!/\.zip$/i.test(name)) return rows(decode(bytes));
    let expanded = 0;
    const parts = inflate.unzipSync(bytes, {filter(entry) {
      if (!filename.test(entry.name) || entry.name.includes('__MACOSX/')) return false;
      expanded += entry.originalSize;
      if (expanded > 512 * 1024 * 1024) throw Error('This archive is large. Extract it locally and select the conversation JSON files.');
      return true;
    }});
    if (!Object.keys(parts).length) throw Error('No conversations.json or numbered conversation JSON files were found in this ZIP.');
    return Object.values(parts).flatMap(part => rows(decode(part)));
  }
  function stamp(value) {
    if (value === null || value === undefined || value === '') return NaN;
    const num = Number(value);
    return Number.isFinite(num) ? (Math.abs(num)<1e11 ? num*1000 : num) : Date.parse(value);
  }
  function branch(chat) {
    const map = chat.mapping;
    if (!map || typeof map!=='object') return [];
    let node = map[chat.current_node];
    if (!node) {
      const parents = new Set(Object.values(map).map(n => n?.parent).filter(Boolean));
      const leaves = Object.entries(map).filter(([id,n])=>n && !parents.has(id));
      // Fallback for exports without a branch selection.
      leaves.sort((a,b)=>(stamp(b[1].message?.create_time)||0)-(stamp(a[1].message?.create_time)||0));
      node = leaves[0]?.[1];
    }
    const path=[], seen=new Set();
    while (node && !seen.has(node)) {
      seen.add(node);
      if (node.message) path.push(node.message);
      node=map[node.parent];
    }
    return path.reverse();
  }
  function visible(m) {
    return ['user','assistant'].includes(m.author?.role) && (!m.recipient || m.recipient==='all')
      && (!m.channel || m.channel==='final') && !m.metadata?.is_visually_hidden_from_conversation
      && ['text','multimodal_text'].includes(m.content?.content_type);
  }
  const body = m => (m.content.parts||[]).filter(p=>typeof p==='string').join(' ').trim();
  function analyze(chats, year, demo=false) {
    const months=Array(12).fill(0), hours=Array(24).fill(0), days=new Map(), threads=[], digest=[];
    let replies=0, prompts=0, words=0, first=null, last=null, undated=0;
    const seenChats=new Set();
    for (const chat of chats) {
      if (!chat || typeof chat!=='object') continue;
      const key=chat.conversation_id || chat.id;
      if (key && seenChats.has(key)) continue;
      if(key)seenChats.add(key);
      const user=[], seenMessages=new Set();
      let answers=0;
      for (const m of branch(chat)) {
        if (!visible(m) || (m.id && seenMessages.has(m.id))) continue;
        if(m.id)seenMessages.add(m.id);
        const date=new Date(stamp(m.create_time));
        if (Number.isNaN(+date)) {undated++;continue;}
        if (date.getFullYear()!==year) continue;
        if(m.author.role==='assistant'){answers++;continue;}
        const txt=body(m), day=dateKey(date);
        months[date.getMonth()]++;hours[date.getHours()]++;
        days.set(day,(days.get(day)||0)+1); prompts++;
        words+=(txt.match(/\S+/gu)||[]).length;
        const msg={ts:+date,day,text:txt.replace(/\s+/g,' ').slice(0,240)};
        if (!first || msg.ts<first.ts) first=msg;
        if (!last || msg.ts>last.ts) last=msg;
        user.push(msg);
      }
      if (!user.length) continue;
      replies+=answers;
      const row={title:String(chat.title||'Untitled conversation').slice(0,110),count:user.length, start:user[0].day, excerpt:user[0].text};
      threads.push(row);
      digest.push({id:'thread-'+threads.length, title:row.title, prompts:row.count, samples:user.filter(m=>m.text).slice(0,3).map(m=>m.text)});
    }
    if (!prompts) throw Error('No dated user messages found in '+year+'. Check the year or select the conversation JSON from your ChatGPT export.');
    const sorted=[...days.keys()].sort();
    let prev=null,run=0,streak=0;
    for(const d of sorted){
      const day=Date.parse(d+'T00:00:00Z')/86400000;
      run=day===prev+1?run+1:1;prev=day;streak=Math.max(streak,run);
    }
    const longest=threads.reduce((a,b)=>b.count>a.count?b:a);
    const peak=Math.max(...hours),peakDays=Math.max(...days.values());
    const repeat=threads.filter(t=>t.count>1).length;
    return {stats:{year,demo,first:first.day,last:last.day,prompts,replies,words,chats:threads.length,active:sorted.length,
      months,hours,peakHours:hours.map((v,i)=>v===peak?i:-1).filter(i=>i>=0),peak,
      busiest:sorted.find(d=>days.get(d)===peakDays),busyCount:peakDays,streak,repeat,longest:longest.count,undated,
      firstText:first.text,deepTitle:longest.title,deepDate:longest.start},digest};
  }
  return {analyze,readFile};
})();
if(typeof module!=='undefined' && module.exports)module.exports=Wrapped;
