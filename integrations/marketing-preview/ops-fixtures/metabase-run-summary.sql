-- Fixtures only. No tables, users, prompts, messages, writes or extra permissions.
WITH run_samples (run_day, agent_owner, outcome, elapsed_ms) AS (
  VALUES
    ('2026-12-01', 'smm_manager', 'held', 125),
    ('2026-12-01', 'smm_manager', 'failed', 50),
    ('2026-12-01', 'seo_manager', 'ready_for_review', 300),
    ('2026-12-02', 'lead_nurture', 'held', 100),
    ('2026-12-02', 'lead_nurture', 'ready_for_review', 150)
)
SELECT run_day, agent_owner, COUNT(*) AS runs,
       SUM(CASE WHEN outcome = 'ready_for_review' THEN 1 ELSE 0 END) AS ready_for_review_runs,
       SUM(CASE WHEN outcome = 'held' THEN 1 ELSE 0 END) AS held_runs,
       SUM(CASE WHEN outcome = 'failed' THEN 1 ELSE 0 END) AS failed_runs,
       ROUND(AVG(elapsed_ms), 1) AS mean_elapsed_ms
FROM run_samples
GROUP BY run_day, agent_owner
ORDER BY run_day, agent_owner;
