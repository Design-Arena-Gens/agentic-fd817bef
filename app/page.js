'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const WORK_SECONDS = 40;
const REST_SECONDS = 20;
const ROUNDS = 3;

const EXERCISES = [
  {
    name: 'Goblet Squat',
    cues: ['Elbows in', 'Heels down', '3s down, 1s up'],
    alt: '12-20 slow reps if no timer',
  },
  {
    name: 'Bent-Over Row',
    cues: ['Hinge hips', 'Neutral spine', 'Squeeze shoulder blades'],
    alt: '12-20 reps; pause 1s at top',
  },
  {
    name: 'Floor Press',
    cues: ['Elbows ~45?', 'Control down 3s', 'Hard lockout'],
    alt: '10-20 reps; slow eccentric',
  },
  {
    name: 'RDL (Romanian Deadlift)',
    cues: ['Soft knees', 'Hips back', 'Feel hamstrings'],
    alt: '12-20 reps; 3s down',
  },
  {
    name: 'Overhead Press',
    cues: ['Glutes tight', 'Ribs down', 'Head through'],
    alt: '8-15 reps; strict form',
  },
];

function formatTime(total) {
  const m = Math.floor(total / 60).toString().padStart(2, '0');
  const s = Math.floor(total % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function Page() {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState('work'); // 'work' | 'rest'
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [roundIndex, setRoundIndex] = useState(0); // 0-based
  const [completed, setCompleted] = useState(false);

  const totalSeconds = useMemo(() => ROUNDS * EXERCISES.length * (WORK_SECONDS + REST_SECONDS), []);
  const elapsedSeconds = useMemo(() => {
    const perExercise = WORK_SECONDS + REST_SECONDS;
    const doneExercises = roundIndex * EXERCISES.length + exerciseIndex;
    const elapsedWithinCurrent = (phase === 'work' ? (WORK_SECONDS - secondsLeft) : (WORK_SECONDS + (REST_SECONDS - secondsLeft)));
    return doneExercises * perExercise + elapsedWithinCurrent;
  }, [roundIndex, exerciseIndex, phase, secondsLeft]);

  const intervalRef = useRef(null);

  useEffect(() => {
    if (!started || completed) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [started, completed]);

  useEffect(() => {
    if (!started || completed) return;
    if (secondsLeft > 0) return;

    if (phase === 'work') {
      const lastExercise = exerciseIndex === EXERCISES.length - 1;
      const lastRound = roundIndex === ROUNDS - 1;
      if (lastExercise && lastRound) {
        setCompleted(true);
        setStarted(false);
        setSecondsLeft(0);
        return;
      }
      setPhase('rest');
      setSecondsLeft(REST_SECONDS);
    } else {
      // rest over -> advance exercise/round
      const nextExercise = (exerciseIndex + 1) % EXERCISES.length;
      const nextRound = nextExercise === 0 ? roundIndex + 1 : roundIndex;
      setExerciseIndex(nextExercise);
      setRoundIndex(nextRound);
      setPhase('work');
      setSecondsLeft(WORK_SECONDS);
    }
  }, [secondsLeft, phase, exerciseIndex, roundIndex, started, completed]);

  function handleStart() {
    setStarted(true);
    setCompleted(false);
    setPhase('work');
    setSecondsLeft(WORK_SECONDS);
    setExerciseIndex(0);
    setRoundIndex(0);
  }

  function handlePause() {
    setStarted(false);
  }

  function handleReset() {
    setStarted(false);
    setCompleted(false);
    setPhase('work');
    setSecondsLeft(WORK_SECONDS);
    setExerciseIndex(0);
    setRoundIndex(0);
  }

  const current = EXERCISES[exerciseIndex];

  return (
    <main className="container">
      <section className="card">
        <h1>Simple 15?Minute Full?Body Dumbbell Routine</h1>
        <p className="muted">Equipment: a pair of 5 kg PVC dumbbells. Do this any day you can.</p>

        <div className="grid">
          <div>
            <h2>Structure</h2>
            <ul>
              <li>3 rounds ? 5 exercises</li>
              <li>Work {WORK_SECONDS}s, Rest {REST_SECONDS}s</li>
              <li>Total time ? {Math.round(totalSeconds / 60)} minutes</li>
            </ul>
            <p className="muted small">If weight feels easy, slow the lowering to 3 seconds and pause briefly each rep.</p>
          </div>
          <div>
            <h2>Exercises</h2>
            <ol>
              {EXERCISES.map((ex, i) => (
                <li key={ex.name} className={i === exerciseIndex && started && !completed ? 'current' : ''}>
                  <strong>{i + 1}. {ex.name}</strong>
                  <div className="cues">{ex.cues.join(' ? ')}</div>
                  <div className="alt">Alt: {ex.alt}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="timer">
          <div className={`phase ${phase}`}>{completed ? 'Done' : phase.toUpperCase()}</div>
          <div className="bigtime">{completed ? '00:00' : formatTime(secondsLeft)}</div>
          <div className="sub">
            Round {Math.min(roundIndex + 1, ROUNDS)}/{ROUNDS} ? Exercise {exerciseIndex + 1}/{EXERCISES.length}
          </div>
          <div className="bar">
            <div className="barFill" style={{ width: `${(elapsedSeconds / totalSeconds) * 100}%` }} />
          </div>
          <div className="controls">
            {!started && !completed && (
              <button onClick={handleStart} className="primary">Start</button>
            )}
            {started && (
              <button onClick={handlePause}>Pause</button>
            )}
            <button onClick={handleReset} className="secondary">Reset</button>
          </div>
        </div>

        <div className="notes">
          <h3>Progression & Consistency</h3>
          <ul>
            <li><strong>Progression</strong>: Add reps per set or slow the eccentric (3-4s) before increasing weight.</li>
            <li><strong>Inconsistent weeks</strong>: Just do this same session whenever you can. No split needed.</li>
            <li><strong>Intensity</strong>: On work intervals, stop 1-2 reps before failure; keep form crisp.</li>
            <li><strong>Optional warm-up (2 min)</strong>: Easy squats, arm circles, hip hinges, light rows.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
