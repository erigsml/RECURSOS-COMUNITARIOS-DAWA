import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { RecursosJson } from './recursos-json';

describe('RecursosJson', () => {
  let service: RecursosJson;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(RecursosJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
