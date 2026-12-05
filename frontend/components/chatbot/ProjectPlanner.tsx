"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LEAD_TIMELINES } from "@/lib/chat-qualify";
import { PROJECT_GOALS, buildMonicaProjectPlan, monicaProjectSummary, type ProjectPlan } from "@/lib/monica-project-plan";

type Props = {
  pathname: string;
  previous: ProjectPlan | null;
  canAttach: boolean;
  onClose: () => void;
  onAttach: (plan: ProjectPlan) => void;
  onReview: (plan: ProjectPlan | null) => void;
};

export default function ProjectPlanner({ pathname, previous, canAttach, onClose, onAttach, onReview }: Props) {
  const id = useId();
  const [goal, setGoal] = useState("");
  const [blocker, setBlocker] = useState("");
  const [timeline, setTimeline] = useState("");
  const [step, setStep] = useState(previous ? 4 : 1);
  const [copied, setCopied] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLTextAreaElement>(null);
  const track = PROJECT_GOALS.find(x => x.id === goal);
  // Recompute from the choices on every review, so an edit never sends an old brief.
  const plan = step === 4 ? buildMonicaProjectPlan(goal, blocker, timeline, pathname) ?? previous : null;
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [step]);

  function startOver() {
    setGoal("");
    setBlocker("");
    setTimeline("");
    setCopied("");
    setStep(1);
    onReview(null);
  }

  async function copySummary() {
    if (!plan) return;
    try {
      await navigator.clipboard.writeText(monicaProjectSummary(plan));
      setCopied("Copied.");
    } catch {
      summary.current?.focus();
      summary.current?.select();
      setCopied("Brief selected. Use your device’s Copy command.");
    }
  }

  return (
    <section className="monica-plan" aria-labelledby={id}>
      <div className="monica-plan-top">
        <span>{plan ? "YOUR PROJECT BRIEF" : `PROJECT PLANNER · STEP ${step} OF 3`}</span>
        <button type="button" className="monica-plan-close" onClick={onClose}>Close<span className="monica-sr"> project planner</span></button>
      </div>
      {plan ? (
        <>
          <h3 ref={title} tabIndex={-1} id={id}>{plan.title}</h3>
          <p>{plan.next}</p>
          <p><strong>Measure:</strong> {plan.measure}</p>
          <div className="monica-plan-links" aria-label="Relevant TechGeekStudio pages">
            {plan.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
          </div>
          <label htmlFor={`${id}-summary`}>Review your brief before sharing</label>
          <textarea ref={summary} id={`${id}-summary`} value={monicaProjectSummary(plan)} readOnly rows={5} />
          <div className="monica-plan-actions">
            {canAttach && <button type="button" className="monica-plan-submit" onClick={() => onAttach(plan)}>Add to my enquiry</button>}
            <button type="button" className="monica-plan-secondary" onClick={copySummary}>Copy brief</button>
            <button type="button" className="monica-plan-secondary" onClick={startOver}>Start over</button>
          </div>
          <span className="monica-plan-status" role="status">{copied || "Nothing is sent until you submit an enquiry."}</span>
        </>
      ) : (
        <>
          <h3 ref={title} tabIndex={-1} id={id}>{step === 1 ? "What are you trying to improve?" : step === 2 ? track?.question : "When do you want to start?"}</h3>
          <div className="monica-plan-choices">
            {step === 1 && PROJECT_GOALS.map(x => (
              <button type="button" key={x.id} onClick={() => { setGoal(x.id); setBlocker(""); setStep(2); }}>
                <span aria-hidden="true">{x.icon}</span>{x.label}
              </button>
            ))}
            {step === 2 && track?.options.map(x => (
              <button type="button" key={x.id} onClick={() => { setBlocker(x.id); setStep(3); }}>{x.label}</button>
            ))}
            {step === 3 && LEAD_TIMELINES.map(x => (
              <button type="button" key={x} onClick={() => {
                setTimeline(x); setStep(4);
                onReview(buildMonicaProjectPlan(goal, blocker, x, pathname));
              }}>{x}</button>
            ))}
          </div>
          {step > 1 && <button type="button" className="monica-plan-secondary" onClick={() => setStep(step - 1)}>Back</button>}
          <p className="monica-plan-note">No contact details needed.</p>
        </>
      )}
    </section>
  );
}
