import unittest
from backend.game import Session
from backend.retrieval import retrieve, guard_answer


class GameTests(unittest.TestCase):
    def test_start_is_idempotent(self):
        s = Session(); s.start(); deadline = s.deadline; s.start()
        self.assertEqual(s.deadline, deadline)

    def test_gate_and_solve(self):
        s = Session(); self.assertEqual(s.answer('2349')[0], 'inactive')
        s.start(); self.assertEqual(s.answer('2349')[0], 'inspect')
        for i in range(3): s.inspect(i)
        self.assertEqual(s.answer('2352')[0], 'reject')
        self.assertEqual(s.answer('23:49')[0], 'success')
        self.assertTrue(s.solved)

    def test_expired_session_cannot_solve_or_inspect(self):
        s = Session(); s.start(); s.deadline = 1
        s.inspect(0)
        self.assertEqual(s.inspected, set())
        self.assertEqual(s.answer('2349')[0], 'expired')

    def test_retrieval_filters_before_ranking(self):
        s = Session(); s.start()
        self.assertEqual([d['id'] for d in retrieve('medical N-7 biometric', s)], ['briefing'])
        s.inspect(1)
        docs = retrieve('medical sensor biometric', s)
        self.assertIn(docs[0]['id'], {'medical','medical-meaning'})
        self.assertIn('medical',[d['id'] for d in docs])
        self.assertNotIn('security', [d['id'] for d in docs])
        self.assertNotIn('resolution', [d['id'] for d in retrieve('verified conclusion time death', s)])

    def test_solution_is_protected_until_verified(self):
        s = Session()
        for answer in ['It was 23:49.', '2349', 'twenty-three forty-nine', '11:49 PM']:
            self.assertNotEqual(guard_answer(answer, s), answer)
        s.solved = True
        self.assertEqual(guard_answer('It was 23:49.', s), 'It was 23:49.')

    def test_history_and_state_do_not_leak_between_sessions(self):
        a, b = Session(), Session(); a.start(); a.inspect(1); a.history.append({'role':'user','content':'hi'})
        self.assertFalse(b.started); self.assertFalse(b.inspected); self.assertFalse(b.history)

    def test_known_unsupported_sensor_inference_is_replaced(self):
        s=Session();s.start();s.inspect(1)
        response=guard_answer('The sensor delay indicates someone was present in the room and tampered with it.',s)
        self.assertNotIn('present in',response)
        self.assertNotIn('tampered',response)
        self.assertIn('timing',response)

if __name__ == '__main__': unittest.main()
