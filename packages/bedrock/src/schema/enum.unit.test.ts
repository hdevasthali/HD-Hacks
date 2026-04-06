import { describe, expect, expectTypeOf, test } from 'bun:test';
import { Effect, ParseResult, Schema } from 'effect';

import { LiteralToEnum } from './enum';

enum Theme {
  Light = 'L',
  Dark = 'D',
}

const ThemeSchema = LiteralToEnum(Theme);

const SubsetLiteralSchema = Schema.Literal('L', 'D');

describe('LiteralToEnum', () => {
  test('decodes to an enum', () => {
    const result = Schema.decodeSync(ThemeSchema)('L');

    expectTypeOf(result).toEqualTypeOf<Theme>();
  });

  test('encodes to a string literal', () => {
    const result = Schema.encodeSync(SubsetLiteralSchema)(Theme.Light);

    expectTypeOf(result).not.toEqualTypeOf<Theme>();
    expectTypeOf(result).toEqualTypeOf<typeof SubsetLiteralSchema.Type>();
  });

  test('returns a parse error when decoding an invalid value', () => {
    const decoder = Schema.decode(ThemeSchema);
    // @ts-expect-error: test assertion - TypeScript catches this at
    // compile-time, but this ensures we don't break the parse case for the
    // schema.
    const error = decoder('Invalid').pipe(Effect.flip, Effect.runSync);

    expect(error).toBeInstanceOf(ParseResult.ParseError);
  });

  test('returns a parse error when decoding a key instead of a valid value', () => {
    const decoder = Schema.decode(ThemeSchema);
    // @ts-expect-error: test assertion - TypeScript catches this at
    // compile-time, but this ensures we don't break the parse case for the
    // schema.
    const error = decoder('Light').pipe(Effect.flip, Effect.runSync);

    expect(error).toBeInstanceOf(ParseResult.ParseError);
  });
});
