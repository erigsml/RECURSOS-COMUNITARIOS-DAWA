import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrudReservas } from './crud-reservas';

describe('CrudReservas', () => {
  let component: CrudReservas;
  let fixture: ComponentFixture<CrudReservas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrudReservas],
    }).compileComponents();

    fixture = TestBed.createComponent(CrudReservas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
