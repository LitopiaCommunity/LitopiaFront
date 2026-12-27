import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
} from '@angular/core';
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

  /** On a phone, the paragraphs shown before « Lire la suite ». The others stay in the page. */
  readonly foldAfter = input(Infinity);

  private readonly nodes = computed(() =>
    parseRichText(this.text(), this.refs()),
  );
  readonly start = computed(() => this.nodes().slice(0, this.foldAfter()));
  readonly rest = computed(() => this.nodes().slice(this.foldAfter()));
  readonly expanded = linkedSignal({
    source: this.text,
    computation: () => false,
  });

  private readonly injector = inject(Injector);

  protected readonly withNoBreakSpaces = withNoBreakSpaces;

  /** The button goes away: the focus moves to what it shows. */
  protected expand(rest: HTMLElement) {
    this.expanded.set(true);
    afterNextRender(() => rest.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}
