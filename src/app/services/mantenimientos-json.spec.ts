import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { MantenimientosJson } from './mantenimientos-json';

describe('MantenimientosJson', () => {
  let service: MantenimientosJson;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(MantenimientosJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
