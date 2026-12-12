// Speech starts after the first validated text chunk is ready. No artificial delay.
function speechChunks(text,engine='kokoro'){
    if(engine!=='kokoro')return[text];
    const sentences=[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(text)].map(s=>s.segment.trim()),chunks=[];
    for(let part of sentences){while(part.length>(chunks.length?140:90)){const limit=chunks.length?140:90;let cut=Math.max(part.lastIndexOf(', ',limit),part.lastIndexOf('; ',limit));if(cut<35)cut=part.lastIndexOf(' ',limit);if(cut<1)cut=limit;else if(',;'.includes(part[cut]))cut++;chunks.push(part.slice(0,cut).trim());part=part.slice(cut).trim()}if(part)chunks.push(part)}
    return chunks;
}
async function voiceBytes(text,engine,signal){const response=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,engine}),signal});if(!response.ok){const error=await response.json();throw Error('Reply available as text. '+(error.detail||'Voice generation failed.'))}return response.arrayBuffer()}
async function speakReply(text,token,signal,onFirst){
    if(!preferences.spoken||expired||token!==turnCounter||signal.aborted)return;
    const engine=$('#voice-engine').value,chunks=speechChunks(text,engine);
    // Fetch at most one chunk ahead. Attach error handling immediately on prefetch.
    const fetchChunk=i=>voiceBytes(chunks[i],engine,signal).then(bytes=>({bytes}),error=>({error}));
    let pending=fetchChunk(0);
    for(let i=0;i<chunks.length;i++){
        const result=await pending;if(token!==turnCounter||expired||!preferences.spoken)return;if(result.error)throw result.error;
        if(i+1<chunks.length)pending=fetchChunk(i+1);
        await playGenerated(result.bytes,token,true,i===0?onFirst:null);
    }
    if(token===turnCounter&&!expired&&preferences.spoken){$('#voice-status').textContent='NEXUS is here · local Qwen';$('#presence-state').textContent='Standing by'}
}
function showReplyTiming(textSeconds,voiceSeconds){const target=$('#response-timing');if(target)target.textContent='Last reply: text '+textSeconds.toFixed(2)+'s'+(voiceSeconds===undefined?' · voice preparing…':' · first voice '+voiceSeconds.toFixed(2)+'s')}
async function initializeQuestions(){try{const groups=await api('/api/questions');const menu=$('#question-menu');for(const [group,items] of Object.entries(groups)){const section=document.createElement('div');section.className='question-group';const title=document.createElement('h3');title.textContent={case:'Investigate',help:'Use the workspace',talk:'Conversation'}[group];section.append(title);for(const [label,message] of items){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>{menu.open=false;askNexus(message)};section.append(button)}$('#question-options').append(section)}}catch{$('#question-menu').hidden=true}}
initializeQuestions();
