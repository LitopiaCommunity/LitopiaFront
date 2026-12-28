import { TestBed } from '@angular/core/testing';
import { PIXEL_ICONS } from './icon-names';
import { PixelIconComponent } from './pixel-icon.component';

describe('une icône en pixels', () => {
  it.each(['season', 'die', 'gamepad'] as const)(
    'montre le dessin « %s » à sa place dans la planche',
    (name) => {
      const fixture = TestBed.createComponent(PixelIconComponent);
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();

      const icon = fixture.nativeElement as HTMLElement;
      expect(icon.style.getPropertyValue('--icon')).toBe(
        String(PIXEL_ICONS.indexOf(name)),
      );
      // The text beside it already says it
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    },
  );
});
