import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { NavbarComponent } from '../layout/navbar/navbar.component';
import { SearchLauncher } from './search-launcher.service';
import { provideSearch } from './search.provider';

describe('provideSearch', () => {
  it('allume la recherche et le dé dans l’en-tête', () => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideSearch()],
    });
    const open = vi
      .spyOn(TestBed.inject(SearchLauncher), 'open')
      .mockResolvedValue();
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.search')!.click();
    expect(open).toHaveBeenCalled();
    expect(element.querySelector('app-surprise-button button')).not.toBeNull();
  });
});
