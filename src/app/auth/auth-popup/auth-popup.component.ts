import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface AuthPopupData {
  canLogin: boolean;
}

@Component({
  selector: 'app-auth-popup',
  standalone: false,
  templateUrl: './auth-popup.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./auth-popup.component.scss'],
})
export class AuthPopupComponent {
  notDisplayAnymore = false;

  constructor(
    public dialogRef: MatDialogRef<AuthPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AuthPopupData,
    @Inject('WINDOWS') private windows: Window,
  ) {
    dialogRef.afterClosed().subscribe(() => {
      windows.localStorage.setItem(
        'display-login-popup',
        JSON.stringify(!this.notDisplayAnymore),
      );
    });
  }

  clickOk() {
    this.data.canLogin = true;
    this.dialogRef.close(this.data.canLogin);
  }

  clickCancel() {
    this.data.canLogin = false;
    this.dialogRef.close(this.data.canLogin);
  }
}
