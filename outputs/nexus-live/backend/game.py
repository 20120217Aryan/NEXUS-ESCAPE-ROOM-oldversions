"""Authoritative local session state. Dialogue cannot change game outcomes."""
from dataclasses import dataclass, field
import time
import uuid

DURATION_SECONDS = 600


@dataclass
class Session:
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    started: bool = False
    deadline: float | None = None
    inspected: set[int] = field(default_factory=set)
    solved: bool = False
    expired: bool = False
    hint_level: int = 0
    history: list[dict] = field(default_factory=list)
    created: float = field(default_factory=time.time)
    team_name: str = 'Unnamed team'
    player_count: int = 1
    locked: bool = False
    card_recovered: bool = False
    requires_card: bool = False
    notes: str = ''
    notes_version: int = 0
    ended: float | None = None
    end_reason: str = ''
    duration: int = DURATION_SECONDS

    def refresh(self):
        if self.started and not self.solved and not self.ended and self.deadline and time.time() >= self.deadline:
            self.expired = True
            self.ended = self.deadline

    @property
    def outcome(self):
        if self.solved: return 'success'
        if self.expired: return 'timeout'
        if self.ended: return 'ended'
        return 'locked' if self.locked else 'active'

    def view(self):
        self.refresh()
        return dict(id=self.id, started=self.started, deadline_ms=round(self.deadline * 1000) if self.deadline else None,
                    inspected=sorted(self.inspected), solved=self.solved, expired=self.expired, hint_level=self.hint_level, duration=self.duration,
                    team_name=self.team_name, player_count=self.player_count, locked=self.locked, card_recovered=self.card_recovered,
                    notes=self.notes, notes_version=self.notes_version, outcome=self.outcome, created_ms=round(self.created*1000), ended_ms=round(self.ended*1000) if self.ended else None)

    def start(self):
        if not self.started and not self.locked and not self.ended:
            self.started = True
            self.deadline = time.time() + self.duration
        return self.view()

    def inspect(self, index: int):
        self.refresh()
        if index not in range(3):
            raise ValueError('Unknown evidence record.')
        if self.started and not self.expired and not self.solved and not self.ended:
            self.inspected.add(index)
        return self.view()

    def answer(self, value: str):
        self.refresh()
        if not self.started:
            return 'inactive', 'Activate NEXUS to begin.'
        if self.expired:
            return 'expired', 'Time has expired. Restart to try again.'
        if self.solved:
            return 'solved', 'This case is already solved.'
        if self.ended:
            return 'ended', 'The operator has ended this investigation.'
        if len(self.inspected) != 3:
            return 'inspect', f'Inspect all three records first ({len(self.inspected)}/3 read).'
        if self.requires_card and not self.card_recovered:
            return 'card', 'Use the doorstep recovery card to restore the complete case before submitting your conclusion.'
        if value.strip().replace(':', '').replace(' ', '') == '2349':
            self.solved = True
            self.ended = time.time()
            return 'success', 'Correct. Voss died at 23:49. Case connected.'
        return 'reject', 'That time does not fit. Compare the medical report and security log.'
