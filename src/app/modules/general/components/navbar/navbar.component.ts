import { Component, OnInit, ElementRef, OnDestroy, ChangeDetectorRef, Input } from '@angular/core';
// import { ROUTES } from '../sidebar/sidebar.component';
import {
  Location,
  // LocationStrategy,
  // PathLocationStrategy,
} from '@angular/common';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AccountService } from '../../services/account.service';
import { User } from '../../model/user';
import { Subscription } from 'rxjs';
import { NavItem } from '../../model/nav-item';
import { StateService } from '../../services/state.service';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
// import { JSONResponse } from 'src/app/modules/recouvrement/model/JSONResponse';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  location: Location;
  private toggleButton: HTMLElement | null = null;
  private closeLayer: HTMLElement | null = null;
  private sidebarVisible: boolean;
  public isCollapsed = true;
  private userSubscription: Subscription | null = null;
  private routerEventsSubscription: Subscription | null = null;
  subsState: Subscription = new Subscription();
  items: NavItem[] = [];
  user: User | null = null;

  FILE_STORAGE: string = environment.FILE_STORAGE;

  nb_message = 0;
  es: EventSource | null = null;
  token: any;

  constructor(
    private toastr: ToastrService,
    location: Location,
    private element: ElementRef,
    private router: Router,
    private account: AccountService,
    private state: StateService,
    private httpClient: HttpClient,
    private ref: ChangeDetectorRef,
  ) {
    this.location = location;
    this.sidebarVisible = false;
  }
  @Input() config: any = null;

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
    this.routerEventsSubscription?.unsubscribe();
    this.subsState.unsubscribe();
    this.removeCloseLayer();
    if (this.es != null) {
      this.es.close();
    }
  }
  ngOnInit() {
    this.initSideBar();
    this.subsState = this.state.nav.subscribe((res) => {
      this.items = res as NavItem[];
    });
    this.userSubscription = this.account.user.subscribe((res) => {
      if (res != null) {
        this.user = res;
        this.token = this.account.getToken();
        console.log(this.token);
      } else if (res == null && this.account.getMatricule() != null) {
        this.getAgent();
      }
    });


  }
  initSideBar() {
    this.toggleButton = this.element.nativeElement.querySelector('.navbar-toggler');
    this.routerEventsSubscription = this.router.events.subscribe(() => {
      this.sidebarClose();
    });
  }
  navigate(lienApp: any) {
    this.openPopupPage(lienApp);
  }
  openPopupPage(url: any) {
    var tkn = "tkn";
    console.log(this.token);

    console.log(url + "/login?" + tkn + "=" + this.token);

    window.open(url + "/login?" + tkn + "=" + this.token, "_blank");

  }

  goToMessage() {
    this.navigate("http://192.168.6.80:9025/messagerie/index")
  }

  getUnreadMsg() {
    const requestUrl = `${environment.GRH}/msg/get-unread/${this.user?.matricule}`;
    this.httpClient.get(requestUrl).subscribe(
      (res: any) => {
        console.log(res);
        this.nb_message = res.response;
      }
    );
  }

  deconex() {
    this.account.logout();
  }

  getAgent() {
    let userInput: User = {
      matricule: this.account.getMatricule(),
    };
    this.account.getAgentActif(userInput).subscribe((res: any) => {
      // console.log(' this.dataTobackInfoAgent.matricule', res);
      this.user = res[0] as User;

      this.getUnreadMsg();
      const u = new URL(environment.MERCURE_PUBLISH_URL);
      // u.searchParams.append('topic', 'messagerieDiscuS01');
      u.searchParams.append('topic', 'messagerieUnreadS01');
      u.searchParams.append('topic', 'messagerieNotifS01');
      // u.searchParams.append('topic', 'messagerieListeS01');
      this.es = new EventSource(u.href);
      this.es.onmessage = e => {
        var res = JSON.parse(e.data);
        //console.log(res);

        if (res.message != undefined && res.message == this.user?.matricule) { //messagerieListeS01
          this.nb_message = res.response;
          this.ref.detectChanges();
        }

        if (res.message != undefined && res.message == this.user?.matricule + 'NOTIF') { //messagerieNotifS01
          this.toastr.info(res.response);
          this.ref.detectChanges();
        }

      }
      this.account.setUser(this.user);
    });
  }

  sidebarOpen() {
    if (this.sidebarVisible) {
      return;
    }
    const html = document.getElementsByTagName('html')[0];
    this.toggleButton?.classList.add('toggled');
    html.classList.add('nav-open');
    this.sidebarVisible = true;

    this.closeLayer = document.createElement('div');
    this.closeLayer.className = 'close-layer';
    this.closeLayer.style.position = 'fixed';
    this.closeLayer.style.top = '0';
    this.closeLayer.style.right = '0';
    this.closeLayer.style.bottom = '0';
    this.closeLayer.style.left = '260px';
    this.closeLayer.style.zIndex = '1031';
    this.closeLayer.addEventListener('click', () => this.sidebarClose());
    document.body.appendChild(this.closeLayer);
  }

  sidebarClose() {
    const html = document.getElementsByTagName('html')[0];
    this.toggleButton?.classList.remove('toggled');
    this.sidebarVisible = false;
    html.classList.remove('nav-open');
    this.removeCloseLayer();
  }

  sidebarToggle() {
    if (!this.sidebarVisible) {
      this.sidebarOpen();
    } else {
      this.sidebarClose();
    }
  }

  private removeCloseLayer(): void {
    this.closeLayer?.remove();
    this.closeLayer = null;
  }
}
