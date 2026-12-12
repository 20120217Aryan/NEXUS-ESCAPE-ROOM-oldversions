"""Explicit player commands mapped to a small set of UI actions.

Only the player's message is parsed. Model-generated prose never becomes executable UI.
"""
import re

UNITS = {word: n for n, word in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
UNITS.update({'oh': 0, 'o': 0})
TENS = {'twenty':20, 'thirty':30, 'forty':40, 'fifty':50}


def number(parts):
    if len(parts) == 1:
        if parts[0].isdigit(): return int(parts[0])
        return UNITS.get(parts[0], TENS.get(parts[0]))
    if len(parts) == 2:
        a, b = parts
        if a in TENS and b in UNITS and UNITS[b] < 10: return TENS[a] + UNITS[b]
        if a in UNITS and b in UNITS and UNITS[a] < 10 and UNITS[b] < 10: return UNITS[a]*10 + UNITS[b]
    return None


def parse_time(text):
    raw = text.lower().replace('-', ' ')
    match = re.search(r'\b(\d{1,2})\s*[:.]\s*(\d{2})\b', raw)
    if match:
        hours, minutes = map(int, match.groups())
    else:
        match = re.search(r'\b(\d{4})\b', raw)
        if match:
            hours, minutes = int(match[1][:2]), int(match[1][2:])
        else:
            words = [w for w in re.findall(r'[a-z]+|\d+', raw) if w in UNITS or w in TENS or w.isdigit()]
            candidates = set()
            for split in range(1, len(words)):
                h, m = number(words[:split]), number(words[split:])
                if h is not None and m is not None and h < 24 and m < 60: candidates.add((h,m))
            if len(candidates) != 1: return None
            hours, minutes = candidates.pop()
    if re.search(r'\bp\.?\s*m\.?\b', raw):
        if not 1 <= hours <= 12: return None
        hours = hours % 12 + 12
    elif re.search(r'\ba\.?\s*m\.?\b', raw):
        if not 1 <= hours <= 12: return None
        hours %= 12
    if not 0 <= hours < 24 or not 0 <= minutes < 60: return None
    return f'{hours:02}:{minutes:02}'


def interpret(message, session, draft=''):
    original = message.strip()
    text = re.sub(r'\s+', ' ', original.lower()).strip(' .!')
    text = re.sub(r'^(?:(?:hey\s+)?nexus[, :]*)', '', text).strip()
    text = re.sub(r'^(?:(?:please|could you|can you|would you)\s+)+', '', text).strip()
    if re.search(r"\b(?:do not|don't|never|not yet)\b", text): return None
    if text.endswith('?') and not re.match(r'^(?:open|show|read|inspect|enter|put|fill|set|submit|verify|add|write|save|note)\b', text): return None

    note = re.match(r'^(?:add (?:a )?note(?: that)?|note(?: that)?|write (?:a )?note(?: that)?|save (?:a )?note(?: that)?)\s*[:,-]?\s+(.+)$', text)
    if note:
        # Preserve the player's capitalization when extracting dictated text.
        value = original.rstrip(' .!')[-len(note[1]):][:600]
        return dict(answer='I have added that to your notebook.', actions=[dict(type='append_note',value=value)])

    if re.match(r'^(?:close (?:the )?(?:record|file|report|evidence|medical report|security log|statement)|return to (?:nexus|case desk)|go back)$',text):
        return dict(answer='Back to the investigation.',actions=[dict(type='close_record')])

    if re.match(r'^(?:open|show|read|inspect|bring up)\b', text):
        aliases = [(0,r'security|event log|record (?:one|1)|first record'),(1,r'medical|autopsy|record (?:two|2)|second record'),(2,r'vale|alibi|witness|statement|record (?:three|3)|third record')]
        hits = [i for i, pattern in aliases if re.search(pattern,text)]
        if len(hits) == 1:
            names=['security log','medical report',"Vale’s statement"]
            return dict(answer=f'Opening the {names[hits[0]]}.',actions=[dict(type='open_record',record=hits[0])])
        return None

    submit = bool(re.match(r'^(?:submit|verify|check my answer|confirm my answer)\b', text))
    fill = bool(re.match(r'^(?:enter|put|fill|set|my answer is|the time i want to enter is)\b', text))
    if not (submit or fill): return None
    session.refresh()
    if session.expired or session.solved:
        return dict(answer='This investigation is closed. You can review your evidence or restart.',actions=[])
    value = parse_time(text)
    if submit and value is None:
        # Use the visible draft only when the player explicitly asks to submit it.
        value = parse_time(draft)
    if value is None:
        return dict(answer='Please give a clear time in hours and minutes. You can also type it as HH:MM.',actions=[])
    if submit:
        return dict(answer='I will check your submitted time against the evidence.',actions=[dict(type='submit_answer',value=value)])
    return dict(answer=f'I have entered {value}. It is not submitted yet. Say “submit my answer” when you are ready.',actions=[dict(type='fill_answer',value=value)])
