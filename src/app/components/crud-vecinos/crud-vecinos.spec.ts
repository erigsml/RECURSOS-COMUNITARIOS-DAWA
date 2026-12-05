import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrudVecinos } from './crud-vecinos';

describe('CrudVecinos', () => {
  let component: CrudVecinos;
  let fixture: ComponentFixture<CrudVecinos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrudVecinos],
    }).compileComponents();

    fixture = TestBed.createComponent(CrudVecinos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
