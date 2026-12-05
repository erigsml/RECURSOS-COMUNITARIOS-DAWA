import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReservasJson } from './reservas-json';

describe('ReservasJson', () => {
  let service: ReservasJson;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ReservasJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
