import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  contentChild,
  input,
  model,
  TemplateRef,
} from '@angular/core';

/** A type that a list has, and how many of its items. */
export interface TypeChoice<Type extends string = string> {
  type: Type;
  label: string;
  count: number;
}

/** The buttons above a list, that only keep one type. On a phone, a line that slides under the finger.
 * An <ng-template let-type> inside draws the icon of each type. */
@Component({
  selector: 'app-type-filter',
  imports: [NgTemplateOutlet],
  templateUrl: './type-filter.component.html',
  styleUrl: './type-filter.component.scss',
})
export class TypeFilterComponent<Type extends string> {
  /** What the types are about: « Type de lieu ». */
  readonly label = input.required<string>();
  readonly choices = input.required<readonly TypeChoice<Type>[]>();
  /** The number of items of all the types. */
  readonly total = input.required<number>();
  /** Null: all of them. */
  readonly type = model.required<Type | null>();

  protected readonly icon = contentChild(TemplateRef);
}

/** The types of a list, the most frequent first, the others at the end. */
export function countTypes<Type extends string>(
  types: readonly Type[],
  labelOf: (type: Type) => string,
): TypeChoice<Type>[] {
  const counts = new Map<Type, number>();
  for (const type of types) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts]
    .map(([type, count]) => ({ type, label: labelOf(type), count }))
    .sort(
      (a, b) =>
        Number(a.type === 'autre') - Number(b.type === 'autre') ||
        b.count - a.count,
    );
}
