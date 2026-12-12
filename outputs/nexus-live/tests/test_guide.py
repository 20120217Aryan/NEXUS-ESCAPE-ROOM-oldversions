import unittest,time
from backend.game import Session
from backend.guide import quick_answer,QUESTIONS
from backend.retrieval import retrieve,SYSTEM


class GuideTests(unittest.TestCase):
    def test_progress_and_time_use_actual_session(self):
        s=Session()
        self.assertIn('not started',quick_answer('Time left?',s))
        s.start();s.deadline=time.time()+125
        self.assertIn('2 minutes',quick_answer('How much time do I have left?',s))
        s.inspect(0)
        reply=quick_answer('What should I do next?',s)
        self.assertNotIn('security log',reply);self.assertIn('medical report',reply)
        s.deadline=1
        self.assertIn('up',quick_answer('Time left?',s))

    def test_common_help_is_immediate_without_changing_game(self):
        s=Session()
        for question in ['What is my objective?','What can you do?','What voice commands can I use?','How do I enter a time?','How do I use the microphone?','How do I change the volume?','Do you work without internet?','Who are you?','What is an alibi?']:
            answer=quick_answer(question,s)
            self.assertTrue(answer,question);self.assertNotIn('23:49',answer)
        self.assertFalse(s.started);self.assertFalse(s.inspected);self.assertFalse(s.solved)

    def test_open_questions_still_reach_model(self):
        s=Session()
        for question in ['Why does a camera fail?','Explain why leaves are green.','Tell me about your day.','What can you remember about my theory?']:
            self.assertIsNone(quick_answer(question,s))
        self.assertIn('General knowledge',SYSTEM)
        self.assertEqual(sum(map(len,QUESTIONS.values())),20)

    def test_extra_case_context_stays_locked(self):
        s=Session();s.start()
        self.assertNotIn('medical-meaning',[d['id'] for d in retrieve('biometric delay meaning medical',s)])
        s.inspect(1)
        ids=[d['id'] for d in retrieve('biometric delay meaning medical',s)]
        self.assertTrue({'medical','medical-meaning'} & set(ids))
        self.assertNotIn('alibi-reasoning',ids)


if __name__=='__main__':unittest.main()
