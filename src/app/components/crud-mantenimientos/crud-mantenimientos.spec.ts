import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrudMantenimientos } from './crud-mantenimientos';

describe('CrudMantenimientos', () => {
  let component: CrudMantenimientos;
  let fixture: ComponentFixture<CrudMantenimientos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrudMantenimientos],
    }).compileComponents();

    fixture = TestBed.createComponent(CrudMantenimientos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
