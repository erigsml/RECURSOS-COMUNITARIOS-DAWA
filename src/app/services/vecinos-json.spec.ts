import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { VecinosJson } from './vecinos-json';

describe('VecinosJson', () => {
  let service: VecinosJson;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(VecinosJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
