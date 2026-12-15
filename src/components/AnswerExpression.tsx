import { assets } from '../assets';

/** Both modules use this same sticker and the existing answer-expression animation. */
export function AnswerExpression({ correct }: { correct: boolean }) {
  return <div className="answer-expression" role="img" aria-label={correct ? '回答正确' : '回答错误'}>
    <img src={correct ? assets.answerCorrect : assets.answerWrong} alt="" aria-hidden="true" draggable={false} />
  </div>;
}
