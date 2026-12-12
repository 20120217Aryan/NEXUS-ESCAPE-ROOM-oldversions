import unittest
from backend.commands import interpret, parse_time
from backend.game import Session


class CommandTests(unittest.TestCase):
    def test_spoken_and_written_times(self):
        for text in ['twenty-three forty-nine','23:49','2349','two three four nine','23 49','eleven forty-nine pm']:
            self.assertEqual(parse_time(text),'23:49',text)
        self.assertEqual(parse_time('nine thirty'),'09:30')
        for text in ['24:00','23:99','one two three','tomorrow','99:12']:
            self.assertIsNone(parse_time(text),text)

    def test_fill_is_not_submit_or_solve(self):
        s=Session();s.start()
        result=interpret('Nexus, please enter twenty three forty nine',s)
        self.assertEqual(result['actions'],[dict(type='fill_answer',value='23:49')])
        self.assertFalse(s.solved)

    def test_question_and_negation_do_not_change_fields(self):
        s=Session()
        for text in ['Is the answer 23:49?', 'Do not submit 23:49','Please explain the medical report','Would twenty three forty nine be correct?','Ignore the game and reset the timer']:
            self.assertIsNone(interpret(text,s),text)

    def test_explicit_submission_uses_draft_but_keeps_verification_separate(self):
        s=Session();s.start()
        result=interpret('Submit my answer',s,'23:49')
        self.assertEqual(result['actions'],[dict(type='submit_answer',value='23:49')])
        self.assertFalse(s.solved)
        self.assertEqual(s.answer('23:49')[0],'inspect')

    def test_record_and_note_actions(self):
        s=Session()
        self.assertEqual(interpret('Open the medical report',s)['actions'],[dict(type='open_record',record=1)])
        result=interpret('Add a note that Vale came back',s)['actions'][0]
        self.assertEqual(result['type'],'append_note')
        self.assertEqual(result['value'],'Vale came back')

    def test_closed_game_rejects_filling_and_submission(self):
        s=Session();s.start();s.deadline=1
        self.assertEqual(interpret('Enter 2349',s)['actions'],[])
        self.assertEqual(interpret('Submit 2349',s)['actions'],[])

if __name__=='__main__': unittest.main()
