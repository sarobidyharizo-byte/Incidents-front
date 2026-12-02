import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { NavItem } from './model/nav-item';
import { StateService } from './services/state.service';

declare const require: (path: string) => {
  version: string;
  hideSideBar?: boolean;
  hideMenuButton?: boolean;
};

@Component({
  selector: 'app-general',
  templateUrl: './general.component.html',
  styleUrls: ['./general.component.scss'],
})
export class GeneralComponent implements OnInit {
  config: { version: string; hideSideBar?: boolean; hideMenuButton?: boolean } = {
    version: '',
  };

  constructor(private state: StateService, private httpClient: HttpClient) {}

  ngOnInit(): void {
    const clientConfig = require('../../../assets/config.json');
    this.config = clientConfig;
    const headers = new HttpHeaders()
      .set('Cache-Control', 'no-cache')
      .set('Pragma', 'no-cache');

    this.httpClient
      .get<typeof clientConfig>('/assets/config.json', { headers })
      .subscribe((config) => {
        this.config = config;
        console.log('Server version : ' + config.version);
        if (config.version !== clientConfig.version) {
          console.log('New version available !');
          this.httpClient
            .get('', { headers, responseType: 'text' })
            .subscribe(() => location.reload());
        }
      });

    //exemple de menu supplémentaires
    // this.state.setValue(this.itemsTresoCisse);
  }

  itemsTresoCisse: NavItem[] = [
    {
      displayName: 'Décaissement',
      isDropDown: false,
      link: '/treso/caisse/decaissement',
      iconName: 'fas fa-coins',
      dropndownElements: null,
    },
    {
      displayName: '',
      isDropDown: true,
      iconName: 'fas fa-balance-scale',
      link: '/treso/caisse/versement',
      dropndownElements: [
        {
          displayName: 'Décaissement',
          isDropDown: false,
          link: '/treso/caisse/decaissement',
          dropndownElements: null,
        },
      ],
    },
  ];
}
