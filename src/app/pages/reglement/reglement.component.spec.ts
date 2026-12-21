import { TestBed } from '@angular/core/testing';
import { ReglementComponent } from './reglement.component';
import { AppTestingModule } from '../../../testing/app-testing.module';

describe('ReglementComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppTestingModule, ReglementComponent],
    }).compileComponents();
  });

  it('affiche l’en-tête de la page', () => {
    const fixture = TestBed.createComponent(ReglementComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-page-header h1')).not.toBeNull();
    expect(element.querySelector('app-footer')).not.toBeNull();
  });
});
