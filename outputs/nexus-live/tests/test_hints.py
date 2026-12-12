import unittest
from backend.game import Session
from backend.hints import hint_for, is_hint_request
from backend.retrieval import DOCUMENTS


class HintTests(unittest.TestCase):
    def test_reading_guidance_does_not_spend_progressive_hints(self):
        s=Session()
        self.assertIn('Activate',hint_for(s)['answer'])
        s.start()
        self.assertIn('security log',hint_for(s)['answer'])
        s.inspect(0)
        self.assertIn('medical report',hint_for(s)['answer'])
        self.assertEqual(s.hint_level,0)

    def test_three_levels_cap_without_giving_the_numeric_answer(self):
        s=Session();s.start();s.inspect(0);s.inspect(1)
        for level in [1,2,3,3]:
            result=hint_for(s)
            self.assertEqual(result['hint']['level'],level)
            self.assertEqual(result['state']['hint_level'],level)
            self.assertNotIn('23:49',result['answer'])
        self.assertEqual(Session().hint_level,0)
        s.inspect(2);s.answer('2349')
        self.assertIn('23:49',hint_for(s)['answer'])

    def test_expiry_does_not_advance_hints(self):
        s=Session();s.start();s.inspect(0);s.inspect(1);s.deadline=1
        self.assertIn('Time is up',hint_for(s)['answer'])
        self.assertEqual(s.hint_level,0)

    def test_hint_intent(self):
        for text in ['Give me the next hint.','Nexus, can you give me a hint?','hint','another hint']:
            self.assertTrue(is_hint_request(text),text)
        self.assertFalse(is_hint_request('Explain the security log'))

    def test_retrieval_uses_the_same_records_as_the_interface(self):
        import json
        from pathlib import Path
        evidence=json.loads((Path(__file__).parents[1]/'story/evidence.json').read_text(encoding='utf-8'))
        for doc in DOCUMENTS:
            if doc['id'] in {'security','medical','alibi'}:
                self.assertEqual(doc['text'],evidence[doc['record']]['detail'])


if __name__=='__main__': unittest.main()
