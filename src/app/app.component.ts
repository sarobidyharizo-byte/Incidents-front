import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import { AccountService } from './modules/general/services/account.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  private isLoginSubscription: Subscription | null = null;
  constructor(private spinner: NgxSpinnerService, private account: AccountService) {}

  ngOnInit(): void {
    this.isLoginSubscription = this.account.firstLogin.subscribe((res) => {
      if (res) {
        this.spinner.show('principalSpinner');
      } else {
        this.spinner.hide('principalSpinner');
      }
    });
  }

  ngOnDestroy(): void {
    this.isLoginSubscription?.unsubscribe();
  }
}