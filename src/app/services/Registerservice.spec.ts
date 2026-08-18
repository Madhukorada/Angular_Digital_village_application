import { TestBed } from '@angular/core/testing';

import { Registerservice } from './Registerservice';

describe('Citizenservice', () => {
  let service: Registerservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Registerservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
