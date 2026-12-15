import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { JobApiService } from './job-api.service';

describe('JobApiService', () => {
  let api: JobApiService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(JobApiService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lists applications', () => {
    api.listApplications().subscribe(rows => expect(rows).toEqual([]));
    http.expectOne('/api/v1/applications').flush([]);
  });
  it('updates an application status with an escaped id', () => {
    api.updateApplicationStatus('app/1', 'applied').subscribe();
    const request = http.expectOne('/api/v1/applications/app%2F1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'applied' });
    request.flush({});
  });
  it('loads draft history for an application', () => {
    api.listDrafts('app-1').subscribe(rows => expect(rows).toEqual([]));
    http.expectOne('/api/v1/applications/app-1/drafts').flush([]);
  });
});
