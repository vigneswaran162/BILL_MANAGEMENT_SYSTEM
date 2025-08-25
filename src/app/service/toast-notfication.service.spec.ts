import { TestBed } from '@angular/core/testing';

import { ToastNotficationService } from './toast-notfication.service';

describe('ToastNotficationService', () => {
  let service: ToastNotficationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastNotficationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
