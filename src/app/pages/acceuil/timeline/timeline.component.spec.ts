import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimelineComponent } from './timeline.component';
import { articles } from './season.data';
import { AppTestingModule } from '../../../../testing/app-testing.module';

describe('TimelineComponent', () => {
  let fixture: ComponentFixture<TimelineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelineComponent);
    fixture.detectChanges();
  });

  it('affiche un élément par saison, en alternant les côtés', () => {
    const items = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        'app-timeline-item',
      ),
    );

    expect(items.length).toBe(articles.length);
    expect(items[0].classList).toContain('right');
    expect(items[1].classList).toContain('left');
    expect(items[0].textContent).toContain(articles[0].title);
  });
});
