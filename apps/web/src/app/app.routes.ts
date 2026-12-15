import { Routes } from '@angular/router';
import { JobCaptureComponent } from './features/job-capture/job-capture.component';
import { ApplicationHistoryComponent } from './features/application-history/application-history.component';

export const routes: Routes = [
  { path: '', component: JobCaptureComponent },
  { path: 'applications', component: ApplicationHistoryComponent },
  { path: '**', redirectTo: '' }
];

