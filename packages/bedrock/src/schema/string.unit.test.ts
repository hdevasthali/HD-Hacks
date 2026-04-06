import { describe, expect, it } from 'bun:test';
import { Either, ParseResult, Schema } from 'effect';
import assert from 'node:assert';

import { TrimNullableToNull } from './string.js';

describe('TrimEmptyToNull', () => {
  const maxLen3 = TrimNullableToNull(Schema.String.pipe(Schema.maxLength(3)));

  describe('decode', () => {
    it('empty-ish strings decode to null', () => {
      expect(Schema.decodeEither(maxLen3)('')).toEqual(Either.right(null));
      expect(Schema.decodeEither(maxLen3)('  ')).toEqual(Either.right(null));
    });

    it('keeps non-trimmable strings', () => {
      expect(Schema.decodeEither(maxLen3)('a')).toEqual(Either.right('a'));
    });

    it('trims trailing whitespace', () => {
      expect(Schema.decodeEither(maxLen3)('a ')).toEqual(Either.right('a'));
      expect(Schema.decodeEither(maxLen3)(' a ')).toEqual(Either.right('a'));
      expect(Schema.decodeEither(maxLen3)(' a')).toEqual(Either.right('a'));
      expect(Schema.decodeEither(maxLen3)('  a      ')).toEqual(Either.right('a'));
    });

    it('respects null', () => {
      expect(Schema.decodeEither(maxLen3)(null)).toEqual(Either.right(null));
    });

    it('applies filters to the final trimmed string', () => {
      const result = Schema.decodeEither(maxLen3)(' abcd ');
      assert(Either.isLeft(result));
      expect(result.left).toBeInstanceOf(ParseResult.ParseError);
    });
  });

  describe('encode', () => {
    it('encodes null to null', () => {
      expect(Schema.encodeEither(maxLen3)(null)).toEqual(Either.right(null));
    });

    it('encodes "abc" to "abc"', () => {
      expect(Schema.encodeEither(maxLen3)('abc')).toEqual(Either.right('abc'));
    });

    it('rejects untrimmed values (invariant enforced by Schema.trimmed())', () => {
      const result = Schema.encodeEither(maxLen3)('a ');
      assert(Either.isLeft(result));
      expect(result.left).toBeInstanceOf(ParseResult.ParseError);
    });

    it('rejects strings longer than 3 characters', () => {
      const result = Schema.encodeEither(maxLen3)('abcd');
      assert(Either.isLeft(result));
      expect(result.left).toBeInstanceOf(ParseResult.ParseError);
    });
  });
});
