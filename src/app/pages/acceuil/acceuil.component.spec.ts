import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { AcceuilComponent } from './acceuil.component';
import { AppTestingModule } from '../../../testing/app-testing.module';

describe('AcceuilComponent', () => {
    let fixture: ComponentFixture<AcceuilComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppTestingModule],
        }).compileComponents();

        fixture = TestBed.createComponent(AcceuilComponent);
        fixture.detectChanges();
    });

    it('affiche toutes les sections de la page d’accueil', () => {
        const element = fixture.nativeElement as HTMLElement;
        for (const section of [
            'app-fullscreen-img-text',
            'app-season-presentations',
            'app-timeline',
            'app-a-propos',
            'app-footer',
        ]) {
            expect(element.querySelector(section), section).not.toBeNull();
        }
    });

    it('donne son titre à l’onglet', () => {
        expect(TestBed.inject(Title).getTitle()).toBe("Litopia - L'Ultime Saison (2016-2026)");
    });

    it('retient les sections déjà apparues', () => {
        const component = fixture.componentInstance;
        expect(component.isAppear('timeline')).toBe(false);
        component.appear('timeline');
        expect(component.isAppear('timeline')).toBe(true);
    });
});
