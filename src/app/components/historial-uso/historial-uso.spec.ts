import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HistorialUso } from './historial-uso';

describe('HistorialUso', () => {
  let component: HistorialUso;
  let fixture: ComponentFixture<HistorialUso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistorialUso],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(HistorialUso);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
