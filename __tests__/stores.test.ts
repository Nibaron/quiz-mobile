import type { Question } from '../src/api/types';
import { prepareDraft, useDrafts, type Draft } from '../src/store/drafts';
import {
  getMistakes,
  readOfflineQuiz,
  recordPractice,
  saveCompletedQuiz,
} from '../src/store/practice';
import type { ReviewedQuestion } from '../src/utils/score';

const question = (id: string, options = ['a', 'b', 'c', 'd']): Question => ({
  id,
  question: `Question ${id}`,
  options,
  correctAnswer: options[0],
  marks: 5,
});
const quiz = (questions: Question[]) => ({ id: 'quiz', title: 'Quiz', questions });

describe('drafts', () => {
  const saved: Draft = {
    quizId: 'quiz',
    title: 'Quiz',
    total: 3,
    index: 2,
    answers: { q1: 'b', q2: 'c', gone: 'a' },
    options: { q1: ['d', 'c', 'b', 'a'], q2: ['d', 'c', 'b', 'a'] },
    updatedAt: 1,
  };

  test('continues with the same answers and option order', () => {
    const draft = prepareDraft(quiz([question('q1'), question('q2')]), saved);
    expect(draft.answers).toEqual({ q1: 'b', q2: 'c' });
    expect(draft.options.q1).toEqual(['d', 'c', 'b', 'a']);
    // One question was removed meanwhile, so the position is moved back
    expect(draft.index).toBe(1);
  });

  test('drops an answer whose option no longer exists', () => {
    const draft = prepareDraft(
      quiz([question('q1', ['a', 'x', 'y', 'z']), question('q2')]),
      saved,
    );
    expect(draft.answers).toEqual({ q2: 'c' });
    expect([...draft.options.q1].sort()).toEqual(['a', 'x', 'y', 'z']);
  });

  test('keeps each user separate', () => {
    const { save, remove } = useDrafts.getState();
    save('u1', saved);
    save('u2', saved);
    remove('u1', 'quiz');
    expect(useDrafts.getState().byUser.u1).toEqual({});
    expect(useDrafts.getState().byUser.u2.quiz).toEqual(saved);
  });
});

describe('practice', () => {
  const reviewed = (id: string, status: ReviewedQuestion['status']) => ({
    ...question(id),
    status,
    submittedAnswer: null,
  });
  const ids = () => getMistakes('user').map(item => item.id).sort();

  test('collects missed questions and removes them once mastered', () => {
    const questions = [
      reviewed('right', 'correct'),
      reviewed('wrong', 'wrong'),
      reviewed('skipped', 'skipped'),
    ];
    saveCompletedQuiz('user', { id: 'quiz', title: 'Quiz' }, questions);
    expect(ids()).toEqual(['skipped', 'wrong']);
    expect(readOfflineQuiz('user', 'quiz')?.questions).toHaveLength(3);

    recordPractice('user', question('wrong'), true);
    expect(ids()).toEqual(['skipped']);

    // Opening the old result again must not bring the mastered one back
    saveCompletedQuiz('user', { id: 'quiz', title: 'Quiz' }, questions);
    expect(ids()).toEqual(['skipped']);

    // Getting it wrong again does
    recordPractice('user', question('wrong'), false);
    expect(ids()).toEqual(['skipped', 'wrong']);
  });
});
