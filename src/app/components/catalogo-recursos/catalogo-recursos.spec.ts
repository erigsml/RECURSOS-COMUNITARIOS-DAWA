import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogoRecursos } from './catalogo-recursos';

describe('CatalogoRecursos', () => {
  let component: CatalogoRecursos;
  let fixture: ComponentFixture<CatalogoRecursos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogoRecursos],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogoRecursos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
