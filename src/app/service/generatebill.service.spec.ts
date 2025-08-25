import { TestBed } from '@angular/core/testing';

import { GeneratebillService } from './generatebill.service';

describe('GeneratebillService', () => {
  let service: GeneratebillService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeneratebillService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
