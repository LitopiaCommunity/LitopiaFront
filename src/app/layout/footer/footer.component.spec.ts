import { TestBed } from '@angular/core/testing';
import { FooterComponent } from './footer.component';
import { AppTestingModule } from '../../../testing/app-testing.module';

describe('FooterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppTestingModule, FooterComponent],
    }).compileComponents();
  });

  it('renvoie vers le code source du site', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();

    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ).map((link) => link.getAttribute('href'));
    expect(links).toContain('https://github.com/LitopiaCommunity/LitopiaFront');
  });
});
