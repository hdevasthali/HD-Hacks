import { describe, expect, test } from 'bun:test';
import { Either, ParseResult, Schema } from 'effect';

import { ArrayFirst } from './array';

const StringArrayFirst = ArrayFirst(Schema.String);

describe('ArrayFirst', () => {
  describe('decode', () => {
    const decode = Schema.decodeEither(StringArrayFirst);
    test('decodes non-empty array to first element', () => {
      expect(decode(['a'])).toEqual(Either.right('a'));
      expect(decode(['a', 'b', 'c'])).toEqual(Either.right('a'));
    });

    test('returns parse error for empty array', () => {
      const result = decode([]);
      expect(Either.isLeft(result)).toBe(true);
      if (Either.isLeft(result)) {
        expect(result.left).toBeInstanceOf(ParseResult.ParseError);
      }
    });
  });

  describe('encode', () => {
    test('encodes single value to single-element array', () => {
      expect(Schema.encodeEither(StringArrayFirst)('a')).toEqual(Either.right(['a']));
    });
  });
});
