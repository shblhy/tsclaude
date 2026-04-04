// Earliest Deadline First (EDF) Scheduler
// Optimal single-processor preemptive scheduling algorithm for periodic tasks
// Theorem: EDF is optimal — if any feasible schedule exists, EDF finds it
// Feasibility check: sum of (execution_i / deadline_i) <= 1 (processor utilization)

export interface Job {
  id: string;
  deadline: number;   // absolute deadline
  executionTime: number; // processing time required
  priority?: number;  // optional override
}

export class EDFScheduler {
  private jobs: Job[] = [];

  addJob(job: Job): void {
    this.jobs.push({ ...job });
  }

  /** Sort jobs by EDF order (earliest deadline first, tie-break by id) */
  schedule(): Job[] {
    return [...this.jobs].sort((a, b) => {
      if (a.deadline !== b.deadline) return a.deadline - b.deadline;
      return a.id.localeCompare(b.id);
    });
  }

  /**
   * Check if the job set is feasible on a single processor (non-preemptive EDF).
   * A schedule is feasible iff for each deadline d_k:
   *   sum of execution times of jobs with deadline <= d_k <= d_k
   */
  isFeasible(): boolean {
    const sorted = this.schedule();
    let cumulative = 0;
    for (const job of sorted) {
      cumulative += job.executionTime;
      if (cumulative > job.deadline) return false;
    }
    return true;
  }

  /** Total execution time of all jobs */
  makespan(): number {
    return this.jobs.reduce((sum, j) => sum + j.executionTime, 0);
  }

  /**
   * Compute EDF schedule with start times.
   * Returns array of {job, startTime, finishTime}.
   */
  scheduleWithTimes(): Array<{ job: Job; startTime: number; finishTime: number }> {
    const sorted = this.schedule();
    let time = 0;
    return sorted.map(job => {
      const startTime = time;
      time += job.executionTime;
      return { job, startTime, finishTime: time };
    });
  }

  /** Processor utilization ratio (should be <= 1 for feasibility in periodic case) */
  utilization(): number {
    return this.jobs.reduce((sum, j) => sum + j.executionTime / j.deadline, 0);
  }
}
