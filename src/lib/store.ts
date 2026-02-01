import { AnalysisJob } from '@/lib/types';

class JobStore {
  private jobs: Map<string, AnalysisJob> = new Map();

  createJob(id: string, job: AnalysisJob): void {
    this.jobs.set(id, job);
    console.log(`[JobStore] Created job ${id}`);
  }

  getJob(id: string): AnalysisJob | undefined {
    return this.jobs.get(id);
  }

  updateJob(id: string, updates: Partial<AnalysisJob>): void {
    const job = this.jobs.get(id);
    if (!job) {
      throw new Error(`Job ${id} not found`);
    }
    const updated = {
      ...job,
      ...updates,
      updatedAt: Date.now(),
    };
    this.jobs.set(id, updated);
    console.log(`[JobStore] Updated job ${id}: status=${updated.status}, progress=${updated.progress}%`);
  }

  getAllJobs(): AnalysisJob[] {
    return Array.from(this.jobs.values());
  }

  deleteJob(id: string): void {
    this.jobs.delete(id);
    console.log(`[JobStore] Deleted job ${id}`);
  }
}

// Export singleton instance
export const jobStore = new JobStore();
