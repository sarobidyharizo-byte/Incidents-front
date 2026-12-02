import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss'],
})
export class LoaderComponent {
  /** Diamètre en px (idéal entre 40 et 80) */
  @Input() size = 56;
  /** 'dark' = bleu sur fond clair, 'light' = blanc sur fond bleu */
  @Input() variant: 'dark' | 'light' = 'dark';
  /** Texte sous le loader (optionnel) */
  @Input() label = '';
}