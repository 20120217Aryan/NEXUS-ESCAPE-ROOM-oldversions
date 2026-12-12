"""Immediate, state-aware help; open-ended questions still go to local Qwen."""
import math
import re
import time

QUESTIONS = {
    'case': [
        ['What is my objective?', 'What is my objective?'],
        ['What should I do next?', 'What should I do next?'],
        ['Time left?', 'How much time do I have left?'],
        ['Explain the medical report', 'Explain the medical report in simple terms.'],
        ['Compare the records', 'How do the records fit together?'],
        ['Check Vale’s story', 'Why does Vale’s statement conflict with the access log?'],
        ['What is an alibi?', 'What is an alibi?'],
        ['Give me a hint', 'Give me the next hint.'],
    ],
    'help': [
        ['What can you do?', 'What can you do?'],
        ['Voice commands', 'What voice commands can I use?'],
        ['How to enter a time', 'How do I enter a time?'],
        ['Microphone help', 'How do I use the microphone?'],
        ['Change the sound', 'How do I change the volume?'],
        ['Are you offline?', 'Do you work without internet?'],
    ],
    'talk': [
        ['Who are you?', 'Who are you?'],
        ['I’m stuck', 'I am stuck. Help me plan my next step.'],
        ['Reasoning tips', 'How can I tell a fact from an assumption?'],
        ['Think out loud', 'Help me reason through the evidence without giving the answer.'],
        ['Quick chat', 'How is your day going, Nexus?'],
        ['Ask anything', 'Can we talk about things outside this case too?'],
    ],
}


def quick_answer(message, session):
    text=re.sub(r'[^a-z0-9 ]','',message.lower()).strip()
    text=re.sub(r'^(?:hey )?nexus\s*','',text).strip()
    session.refresh()
    if text in {'how much time do i have left','how much time is left','time left','time remaining','how long do i have','whats the time left'}:
        if not session.started:return 'You have ten minutes once you activate NEXUS. The timer has not started.'
        if session.expired:return 'Your time is up. You can review the evidence or restart for ten fresh minutes.'
        if session.solved:return 'The case is solved and your timer is stopped.'
        seconds=max(0,math.ceil(session.deadline-time.time()))
        return f'You have {seconds//60} minutes and {seconds%60} seconds left. The header timer stays visible while you investigate.'
    if text in {'status','what is my progress','whats my progress','what should i do next','which records have i read','which records are left'}:
        if not session.started:return 'Activate NEXUS first. Then read the security log, medical report and Vale’s statement.'
        if session.expired:return 'Time is up. Review the records, or restart when you want another attempt.'
        if session.solved:return 'You have solved the case. You can review the evidence or start a new investigation.'
        names=['security log','medical report','Vale’s statement']
        missing=[name for i,name in enumerate(names) if i not in session.inspected]
        return ('Still to read: '+', '.join(missing)+'. Choose Mark as read for each file.') if missing else 'You have read all three records. Match the medical finding to the security log, enter the event’s time, then Verify.'
    responses={
        'objective': 'Find the exact time Voss died. Read all three files, recover the doorstep card note, match the medical finding to the security log, and enter a time as HH:MM.',
        'capabilities': 'I can explain evidence, compare inspected records, give hints, track your progress, enter your time, and take notes. You can also ask general questions or chat.',
        'commands': 'Try “open the medical report”, “enter [your time]”, “submit my answer”, “add a note that…”, or “close the record”. Entering a time does not submit it.',
        'format': 'Use the 24-hour clock: for example, 8:15 PM becomes 20:15. Type HH:MM, or say “enter” followed by your time. Verify submits it.',
        'microphone': 'Unlock the terminal, select Enable microphone, and allow access. Speak, then briefly pause. I listen between my replies. You can type whenever you like.',
        'volume': 'Open Controls in the header. Sound has separate sliders for my voice, button effects, background ambience, and overall volume. Zero mutes that channel.',
        'offline': 'Yes. Qwen, speech recognition and my voice run on this laptop using downloaded models. I cannot look up live information on the internet.',
        'identity': 'I’m NEXUS, your guide to this investigation. We can talk while you read, and I can help you connect the evidence without giving away the answer.',
        'alibi': 'An alibi is someone’s claim that they were elsewhere when an event happened. Check it against independent evidence before accepting it.',
        'outside': 'Yes. Ask general knowledge questions, request an explanation, or chat. I work offline, so I cannot check current news or look things up. Case facts stay grounded in your records.',
    }
    aliases={
        'objective':{'what is my objective','what is my task','whats my objective','what am i supposed to do','what is the goal','what do i need to do'},
        'capabilities':{'help','what can you do','what can i ask','what can i ask you','how can you help me'},
        'commands':{'what voice commands can i use','voice commands','what commands can i use'},
        'format':{'how do i enter a time','what is hhmm','what does hhmm mean','how do i use the 24 hour clock'},
        'microphone':{'how do i use the microphone','how do i talk to you','how do i enable the microphone'},
        'volume':{'how do i change the volume','how do i change the sound','where are the sound controls'},
        'offline':{'do you work without internet','are you offline','do you need internet'},
        'identity':{'who are you','what is nexus','what are you'},
        'alibi':{'what is an alibi','what does alibi mean'},
        'outside':{'can we talk about things outside this case too','can i ask other questions'},
    }
    return next((responses[key] for key,phrases in aliases.items() if text in phrases),None)

