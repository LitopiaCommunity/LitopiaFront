import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { withNoBreakSpaces } from '../../french-text';
import { RefTable } from '../../refs';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { parseRichText } from './rich-text-nodes';

/** A text of the archive, with real links to the fiches it names. */
@Component({
  selector: 'app-rich-text',
  imports: [FicheLinkComponent, NgTemplateOutlet],
  templateUrl: './rich-text.component.html',
  styleUrl: './rich-text.component.scss',
})
export class RichTextComponent {
  readonly text = input.required<string>();
  /** The refs of the view the text comes from. */
  readonly refs = input.required<RefTable>();

  readonly nodes = computed(() => parseRichText(this.text(), this.refs()));

  protected readonly withNoBreakSpaces = withNoBreakSpaces;
}
