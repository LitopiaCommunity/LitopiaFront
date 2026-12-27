import type { Mock } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { AuthPopupComponent } from './auth-popup.component';
import { AppTestingModule, MemoryStorage } from '../../../testing/app-testing.module';

describe('AuthPopupComponent', () => {
    let fixture: ComponentFixture<AuthPopupComponent>;
    let component: AuthPopupComponent;
    let closed: Subject<boolean>;
    let dialogRef: {
        afterClosed: () => Subject<boolean>;
        close: Mock;
    };
    let storage: MemoryStorage;

    beforeEach(async () => {
        closed = new Subject<boolean>();
        dialogRef = {
            afterClosed: () => closed,
            close: vi.fn().mockName('close'),
        };
        storage = new MemoryStorage();

        await TestBed.configureTestingModule({
            imports: [AppTestingModule],
            providers: [
                { provide: MatDialogRef, useValue: dialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { canLogin: false } },
                { provide: 'WINDOWS', useValue: { localStorage: storage } },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AuthPopupComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('ferme la boîte avec « vrai » quand on clique sur Ok', () => {
        component.clickOk();
        expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('ferme la boîte avec « faux » quand on annule', () => {
        component.clickCancel();
        expect(dialogRef.close).toHaveBeenCalledWith(false);
    });

    it('retient « ne plus afficher » à la fermeture', () => {
        component.notDisplayAnymore.set(true);
        closed.next(true);
        expect(storage.getItem('display-login-popup')).toBe('false');
    });

    it('continue d’afficher la boîte par défaut', () => {
        closed.next(true);
        expect(storage.getItem('display-login-popup')).toBe('true');
    });
});
