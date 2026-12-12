"""Progressive hints keep the explanation consistent with the actual puzzle."""
import re


def is_hint_request(message):
    text=message.lower().strip(' .!?')
    text=re.sub(r'^(?:hey\s+)?nexus[, :]*','',text).strip()
    return bool(re.match(r'^(?:(?:please|can you|could you)\s+)*(?:hint|next hint|another hint|give me .*hint|i need .*hint|help me with .*hint)',text))


def hint_for(session):
    session.refresh()
    if not session.started:
        text='Activate NEXUS first. Then read the three records on the left.'
    elif session.expired:
        text='Time is up. You can review the records or restart with ten fresh minutes.'
    elif session.solved:
        text='You solved it: the monitor stopped at 23:49, and the medical report confirms that this is the moment of death.'
    elif 0 not in session.inspected:
        text='Start with the security log. Read the full record to see the four events in order.'
    elif 1 not in session.inspected:
        text='Read the medical report next. It tells you which event in the security log marks the moment of death.'
    else:
        session.hint_level=min(3,session.hint_level+1)
        text=[
            'Use records 1 and 2 together. The medical report tells you which event matters; the security log tells you when it happened.',
            'The medical report says the health monitor stopped exactly when Voss died. Look for the health-monitor row in the security log.',
            'Use the time beside “Voss’s health monitor stops.” The camera stopped earlier and the call came later. Read Vale’s statement too, then enter the monitor time as HH:MM.'
        ][session.hint_level-1]
    return dict(answer=text,sources=[],actions=[],hint={'level':session.hint_level,'total':3,'text':text},state=session.view())
