"use client";
import React, { useState, useEffect } from "react";
import styles from "./questions.module.css";
import { questions as questionsData } from "../questions-json/questions";

export default function QuestionsPage() {
  const [extractQuestions, setExtractQuestions] = useState<any[]>([]);
  const [selected, setSelected] = useState<any[]>([]);

  console.log(extractQuestions);

  useEffect(() => {
    // Flatten all questions from all subtopics
    const allQuestions = questionsData.subtopics.flatMap((sub: any) => sub.questions);
    setExtractQuestions(allQuestions);
    setSelected(Array(allQuestions.length).fill(null));
  }, []);

  const handleChange = (qIdx: number, value: any, blankIdx?: number) => {
    const updated = [...selected];
    if (typeof blankIdx === 'number') {
      // For multiple blanks, store as array
      if (!Array.isArray(updated[qIdx])) updated[qIdx] = [];
      updated[qIdx][blankIdx] = value;
    } else {
      updated[qIdx] = value;
    }
    setSelected(updated);
  };

  const optionLabels = ['a', 'b', 'c', 'd'];
  const subtopics = questionsData.subtopics.map((sub: any) => sub.name);

  // Calculate correct and wrong counts
  const correctCount = extractQuestions.reduce((acc, q, qIdx) => {
    const blankMatches = q.question.match(/___/g);
    const numBlanks = blankMatches ? blankMatches.length : 0;
    const hasOptions = Array.isArray(q.options) && q.options.length > 0;
    // MCQ
    if (hasOptions && typeof selected[qIdx] === 'number' && selected[qIdx] !== null) {
      const userAnswer = q.options[selected[qIdx]];
      if (userAnswer === q.answer) return acc + 1;
    }
    // Fill in the blank (multiple blanks)
    if (numBlanks > 0 && Array.isArray(selected[qIdx]) && selected[qIdx].some((v) => v && v.length > 0)) {
      const userAnswer = selected[qIdx].map((v) => (v || '').trim()).join(', ');
      if (userAnswer && q.answer && userAnswer === q.answer) return acc + 1;
    }
    // Fill in the blank (single blank or no options)
    if (!hasOptions && numBlanks === 0 && selected[qIdx] && selected[qIdx].length > 0) {
      if (selected[qIdx].trim() === q.answer) return acc + 1;
    }
    // Fill in the blank (single blank in question)
    if (!hasOptions && numBlanks === 1 && Array.isArray(selected[qIdx]) && selected[qIdx][0] && selected[qIdx][0].length > 0) {
      if (selected[qIdx][0].trim() === q.answer) return acc + 1;
    }
    return acc;
  }, 0);

  const wrongCount = extractQuestions.reduce((acc, q, qIdx) => {
    const blankMatches = q.question.match(/___/g);
    const numBlanks = blankMatches ? blankMatches.length : 0;
    const hasOptions = Array.isArray(q.options) && q.options.length > 0;
    // MCQ
    if (hasOptions && typeof selected[qIdx] === 'number' && selected[qIdx] !== null) {
      const userAnswer = q.options[selected[qIdx]];
      if (userAnswer !== q.answer) return acc + 1;
    }
    // Fill in the blank (multiple blanks)
    if (numBlanks > 0 && Array.isArray(selected[qIdx]) && selected[qIdx].some((v) => v && v.length > 0)) {
      const userAnswer = selected[qIdx].map((v) => (v || '').trim()).join(', ');
      if (userAnswer && q.answer && userAnswer !== q.answer) return acc + 1;
    }
    // Fill in the blank (single blank or no options)
    if (!hasOptions && numBlanks === 0 && selected[qIdx] && selected[qIdx].length > 0) {
      if (selected[qIdx].trim() !== q.answer) return acc + 1;
    }
    // Fill in the blank (single blank in question)
    if (!hasOptions && numBlanks === 1 && Array.isArray(selected[qIdx]) && selected[qIdx][0] && selected[qIdx][0].length > 0) {
      if (selected[qIdx][0].trim() !== q.answer) return acc + 1;
    }
    return acc;
  }, 0);

  const totalCount = extractQuestions.length;

  return (
    <div className={styles.pageWrapper}>
      <aside className={styles.sidebar}>
        <h2 className={styles.levelHeading}>Level 1 Maths</h2>
        <div className={styles.topic}><b>Topic:</b> Place value</div>
        <div className={styles.subtopicsTitle}>Sub topics:</div>
        <ul className={styles.subtopicsList}>
          {subtopics.map((name: string, idx: number) => (
            <li key={idx} className={styles.subtopicItem}>{name}</li>
          ))}
        </ul>
      </aside>
      <main className={styles.questionsMain}>
        <div className={styles.container}>
          <div className={styles.counterBox}>
            <span className={styles.counterTotal}>Questions: {totalCount}</span>
            <span className={styles.counterCorrect}>✅ Correct: {correctCount}</span>
            <span className={styles.counterWrong}>❌ Wrong: {wrongCount}</span>
          </div>
          <h1 className={styles.title}>Questions</h1>
          <form className={styles.form}>
            {extractQuestions.map((q, qIdx: number) => {
              const blankMatches = q.question.match(/___/g);
              const numBlanks = blankMatches ? blankMatches.length : 0;
              const hasOptions = Array.isArray(q.options) && q.options.length > 0;
              return (
                <div key={q.id || qIdx} className={styles.questionBlock}>
                  <div className={styles.question}>
                    {qIdx + 1}. {(() => {
                      if (numBlanks > 0) {
                        // Split question by ___ and interleave with textboxes
                        const parts = q.question.split('___');
                        return parts.map((part: string, i: number) => (
                          <React.Fragment key={i}>
                            {part}
                            {i < numBlanks && (
                              <input
                                type="text"
                                className={styles.inputBlank}
                                value={Array.isArray(selected[qIdx]) ? selected[qIdx][i] || '' : ''}
                                onChange={e => handleChange(qIdx, e.target.value, i)}
                                disabled={hasOptions}
                                style={{ width: '100px' }}
                              />
                            )}
                          </React.Fragment>
                        ));
                      } else {
                        return q.question;
                      }
                    })()}
                  </div>
                  <div className={styles.options}>
                    {hasOptions ? (
                      q.options.map((option: string, oIdx: number) => (
                        <label key={oIdx} className={`${styles.optionLabel} ${styles.radioInput}`}>
                          <input
                            type="radio"
                            name={`question-${q.id || qIdx}`}
                            value={oIdx}
                            checked={selected[qIdx] === oIdx}
                            onChange={() => handleChange(qIdx, oIdx)}
                          />
                          <span className={styles.optionText}>
                            <b>{optionLabels[oIdx] || String.fromCharCode(97 + oIdx)}</b>. {option}
                          </span>
                        </label>
                      ))
                    ) : numBlanks === 0 ? (
                      <input
                        type="text"
                        className={styles.inputBlank}
                        value={selected[qIdx] || ''}
                        onChange={e => handleChange(qIdx, e.target.value)}
                        style={{ width: '100px' }}
                      />
                    ) : null}
                  </div>
                  {/* Chip for correct/wrong answer */}
                  <div>
                    {(() => {
                      // MCQ
                      if (hasOptions && typeof selected[qIdx] === 'number' && selected[qIdx] !== null) {
                        const userAnswer = q.options[selected[qIdx]];
                        if (userAnswer === q.answer) {
                          return <span className={`${styles.chip} ${styles.chipCorrect}`}>✅ Correct</span>;
                        } else {
                          return <span className={`${styles.chip} ${styles.chipWrong}`}>❌ Wrong</span>;
                        }
                      }
                      // Fill in the blank (multiple blanks)
                      if (numBlanks > 0 && Array.isArray(selected[qIdx]) && selected[qIdx].some((v: string) => v && v.length > 0)) {
                        // Compare joined user answers (trimmed, joined by ', ') to answer
                        const userAnswer = selected[qIdx].map((v: string) => (v || '').trim()).join(', ');
                        if (userAnswer && q.answer) {
                          if (userAnswer === q.answer) {
                            return <span className={`${styles.chip} ${styles.chipCorrect}`}>✅ Correct</span>;
                          } else {
                            return <span className={`${styles.chip} ${styles.chipWrong}`}>❌ Wrong</span>;
                          }
                        }
                      }
                      // Fill in the blank (single blank or no options)
                      if (!hasOptions && numBlanks === 0 && selected[qIdx] && selected[qIdx].length > 0) {
                        if (selected[qIdx].trim() === q.answer) {
                          return <span className={`${styles.chip} ${styles.chipCorrect}`}>✅ Correct</span>;
                        } else {
                          return <span className={`${styles.chip} ${styles.chipWrong}`}>❌ Wrong</span>;
                        }
                      }
                      // Fill in the blank (single blank in question)
                      if (!hasOptions && numBlanks === 1 && Array.isArray(selected[qIdx]) && selected[qIdx][0] && selected[qIdx][0].length > 0) {
                        if (selected[qIdx][0].trim() === q.answer) {
                          return <span className={`${styles.chip} ${styles.chipCorrect}`}>✅ Correct</span>;
                        } else {
                          return <span className={`${styles.chip} ${styles.chipWrong}`}>❌ Wrong</span>;
                        }
                      }
                      return null;
                    })()}
                  </div>
                </div>
              );
            })}
          </form>
        </div>
      </main>
    </div>
  );
} 