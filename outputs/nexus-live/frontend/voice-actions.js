async function executeNexusActions(actions, token){
    let submitted=false;
    for(const action of actions){
        if(token!==turnCounter||expired)return{submitted};
        if(action.type==='fill_answer'||action.type==='submit_answer'){
            if(solved||!/^([01]\d|2[0-3]):[0-5]\d$/.test(action.value))throw Error('That time could not be entered. Please use hours and minutes.');
            const input=$('#answer');input.value=action.value;input.dispatchEvent(new Event('input',{bubbles:true}));
            $('#action-notice').textContent='Time entered: '+action.value+'. Say “submit my answer” to verify it.';
            input.classList.add('field-updated');setTimeout(()=>input.classList.remove('field-updated'),1700);
            motion($('.answer-control'),[{transform:'scale(.98)'},{transform:'scale(1.025)'},{transform:'scale(1)'}],{duration:450});
            if(action.type==='submit_answer'){
                if(answerPending)throw Error('An answer is already being checked. Wait a moment.');
                await $('#answer-form').onsubmit(new Event('submit',{cancelable:true}));
                $('#action-notice').textContent=$('#feedback').textContent;submitted=true;
            }else if(innerWidth<1200)$('#answer-form').scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'});
        }else if(action.type==='open_record'){
            if(!Number.isInteger(action.record)||action.record<0||action.record>2)throw Error('Unknown evidence record.');
            selectRecord(action.record);$('#inspect').click();await syncQueue;
            if(token!==turnCounter)return{submitted};
            $('#action-notice').textContent='Opened '+records[action.record].name+'. Say “close the record” when you are done.';
        }else if(action.type==='close_record'){
            closeModal();$('#action-notice').textContent='Back to NEXUS. You can keep talking or inspect another record.';
        }else if(action.type==='append_note'){
            if(typeof action.value!=='string')throw Error('No note was received.');
            const notes=$('#notes');notes.value=(notes.value+(notes.value?'\n':'')+action.value).slice(0,10000);notes.dispatchEvent(new Event('input',{bubbles:true}));
            $('#action-notice').textContent='Added to your notebook: '+action.value;
            notes.classList.add('field-updated');setTimeout(()=>notes.classList.remove('field-updated'),1700);
        }else throw Error('This action is not supported. Your fields have not been changed.');
    }
    return{submitted};
}
