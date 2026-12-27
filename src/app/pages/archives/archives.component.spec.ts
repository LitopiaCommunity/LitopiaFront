import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ArchivesComponent } from './archives.component';

describe('ArchivesComponent', () => {
    let component: ArchivesComponent;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ArchivesComponent, NoopAnimationsModule],
            providers: [provideRouter([]), { provide: 'WINDOWS', useValue: window }],
        }).compileComponents();
        const sanitizer = TestBed.inject(DomSanitizer);
        for (const name of ['discord', 'github']) {
            TestBed.inject(MatIconRegistry).addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml('<svg></svg>'));
        }
        component = TestBed.createComponent(ArchivesComponent).componentInstance;
    });

    it('donne une adresse à chaque carte disponible, et à elles seules', () => {
        for (const season of component.seasons) {
            expect(season.downloadUrl.startsWith('https://'), season.name).toBe(season.available);
        }
    });

    it('ne propose pas deux fois le même fichier', () => {
        const urls = component.seasons
            .filter((season) => season.available)
            .map((season) => season.downloadUrl);
        expect(new Set(urls).size).toBe(urls.length);
    });
});
