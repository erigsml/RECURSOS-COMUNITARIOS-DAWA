import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { CrudReservas } from './crud-reservas';

describe('CrudReservas', () => {
  let component: CrudReservas;
  let fixture: ComponentFixture<CrudReservas>;

  beforeEach(async () => {
    (globalThis as any).bootstrap = { Modal: class { show() {} hide() {} } };
    await TestBed.configureTestingModule({
      imports: [CrudReservas],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(CrudReservas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
