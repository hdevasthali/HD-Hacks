import { Schema } from 'effect';
import type { EnumsDefinition } from 'effect/Schema';

export const EnumLiteral = <SomeEnum extends EnumsDefinition>(someEnum: SomeEnum) =>
  // The assertion is necessary, but safe in this case
  Schema.Literal(...enumValues(someEnum));

export const enumValues = <SomeEnum extends EnumsDefinition>(someEnum: SomeEnum) =>
  Object.values(someEnum) as `${SomeEnum[keyof SomeEnum]}`[];

/**
 * Given an enum, generates a schema with literals as the decoded versions of
 * each enum member. This is a useful way to work around TypeScript's inability
 * to map string literals to enum members.
 *
 * @example
 * ```typescript
 * enum DayOfWeek {
 *   Monday = 'Monday',
 *   Tuesday = 'Tuesday',
 *   Wednesday = 'Wednesday',
 *   Thursday = 'Thursday',
 *   Friday = 'Friday',
 *   Saturday = 'Saturday',
 *   Sunday = 'Sunday',
 * }
 *
 * const DayOfWeekSchema = LiteralToEnum(DayOfWeek);
 *
 * const decodedValue = Schema.decodeSync(DayOfWeekSchema)('Monday');
 * ```
 */
export const LiteralToEnum = <SomeEnum extends EnumsDefinition>(someEnum: SomeEnum) =>
  Schema.transform(EnumLiteral(someEnum), Schema.Enums(someEnum), {
    decode: (value) => value,
    encode: (value) => value,
    // Same runtime value;
    // crossing the enum member <-> literal boundary is the point
    strict: false,
  });
