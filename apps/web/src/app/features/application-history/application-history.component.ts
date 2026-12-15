import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { JobApiService } from '../../core/job-api.service';
import { Application, ApplicationStatus, Draft } from '../../core/models/job-posting';

@Component({
  selector: 'app-application-history',
  imports: [DatePipe],
  template: `
    <section class="intro"><p class="eyebrow">Your pipeline</p><h1>Application history</h1><p class="lede">Track each application and revisit earlier cover letter drafts.</p></section>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (loading()) { <p>Loading applications…</p> }
    @else if (!applications().length) { <article class="card empty">No applications yet. Generate a cover letter to start your history.</article> }
    @for (app of applications(); track app.id) {
      <article class="card application">
        <div class="heading"><div><h2>{{ app.title || 'Untitled role' }}</h2><p>{{ app.company || 'Company not provided' }} · {{ app.createdAt | date:'mediumDate' }}</p></div>
          <label>Status <select [value]="app.status" (change)="changeStatus(app, $event)"><option value="drafting">Drafting</option><option value="applied">Applied</option><option value="interviewing">Interviewing</option><option value="rejected">Rejected</option><option value="offer">Offer</option></select></label>
        </div>
        @if (app.job.url) { <a [href]="app.job.url" target="_blank" rel="noopener">View job posting</a> }
        <button class="secondary" type="button" (click)="toggleDrafts(app.id)">{{ expanded()[app.id] ? 'Hide drafts' : 'View draft history' }}</button>
        @if (expanded()[app.id]) { @for (draft of drafts()[app.id] ?? []; track draft.id) {
          <section class="draft"><h3>Draft · {{ draft.createdAt | date:'medium' }}</h3><p class="summary">{{ draft.matchSummary }}</p><pre>{{ draft.coverLetter }}</pre></section>
        } @if (!(drafts()[app.id]?.length)) { <p>No drafts found.</p> } }
      </article>
    }
  `,
  styles: [`
    .intro { margin-bottom: 2rem; } .eyebrow { color: var(--accent); font-size: .75rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    h1 { font: 500 clamp(2.5rem, 6vw, 4rem)/1 Georgia,serif; margin: .5rem 0 1rem; } .lede,p { color: var(--muted); line-height: 1.6; }
    .card { background: var(--surface-raised); border: 1px solid var(--border); border-radius: 1rem; margin-bottom: 1rem; padding: 1.5rem; }
    .heading { align-items: center; display: flex; justify-content: space-between; gap: 1rem; } h2 { margin: 0; } label { color: var(--muted); font-size: .8rem; } select { display: block; margin-top: .4rem; padding: .55rem; }
    .secondary { background: transparent; border: 1px solid var(--border-strong); border-radius: .5rem; cursor: pointer; margin: 1rem 1rem 0 0; padding: .65rem .9rem; }
    .draft { border-top: 1px solid var(--border); margin-top: 1.25rem; padding-top: 1rem; } pre { font: inherit; line-height: 1.6; white-space: pre-wrap; }
    .error { color: #a53b2c; } .empty { color: var(--muted); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ApplicationHistoryComponent implements OnInit {
  private readonly api = inject(JobApiService);
  readonly applications = signal<Application[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly expanded = signal<Record<string, boolean>>({});
  readonly drafts = signal<Record<string, Draft[]>>({});

  ngOnInit(): void { this.refresh(); }
  refresh(): void {
    this.loading.set(true);
    this.api.listApplications().subscribe({ next: rows => { this.applications.set(rows); this.loading.set(false); }, error: () => { this.error.set('Could not load application history.'); this.loading.set(false); } });
  }
  changeStatus(app: Application, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as ApplicationStatus;
    this.api.updateApplicationStatus(app.id, status).subscribe({ next: updated => this.applications.update(rows => rows.map(row => row.id === updated.id ? updated : row)), error: () => this.error.set('Could not update application status.') });
  }
  toggleDrafts(id: string): void {
    const next = !this.expanded()[id]; this.expanded.update(state => ({ ...state, [id]: next }));
    if (next && !this.drafts()[id]) this.api.listDrafts(id).subscribe({ next: rows => this.drafts.update(state => ({ ...state, [id]: rows })), error: () => this.error.set('Could not load draft history.') });
  }
}
