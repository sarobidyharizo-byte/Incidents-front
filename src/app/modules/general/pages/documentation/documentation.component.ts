import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-documentation',
  templateUrl: './documentation.component.html',
  styleUrls: ['./documentation.component.scss'],
})
export class DocumentationComponent implements OnInit {
  constructor(private toastr: ToastrService) {}

  ngOnInit(): void {}
  info() {
    this.toastr.info('Message / notification INFO', '', {
      timeOut: 8000,
      closeButton: true,
      enableHtml: true,
      toastClass: 'alert alert-info alert-with-icon',
      positionClass: 'toast-' + 'bottom' + '-' + 'right',
    });
  }
  success() {
    this.toastr.success('Message / notification SUCCESS', '', {
      timeOut: 8000,
      closeButton: true,
      enableHtml: true,
      toastClass: 'alert alert-success alert-with-icon',
      positionClass: 'toast-' + 'bottom' + '-' + 'right',
    });
  }
  fermer() {
    this.toastr.warning('Message / notification WARNING/ERROR', '', {
      timeOut: 8000,
      closeButton: true,
      enableHtml: true,
      toastClass: 'alert alert-warning alert-with-icon',
      positionClass: 'toast-' + 'bottom' + '-' + 'right',
    });
  }
}
