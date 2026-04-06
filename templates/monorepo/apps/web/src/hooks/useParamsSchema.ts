import { pipe, Schema } from 'effect';
import { useParams } from 'react-router';

/**
 * Decodes the react-router params for the current route using the given Schema.
 *
 * Note that the encoded types must be strings, because the URL params are
 * always strings. So e.g. if you expect a number, you will need to use
 * `Schema.NumberFromString` rather than `Number`.
 *
 * Remember that Effect Schema is powerful and can be used for transformations.
 *
 * @example
 * ```tsx
 * const TodoFormPageParamsSchema = Schema.Struct({
 *   entitySlug: EntitySlugSchema,
 *   id: TodoIdSchema.pipe(Schema.optional),
 * });
 * const { entitySlug, id } = useParamsSchemaSync(EntitySlugSchema);
 * //      ^^ entitySlug: EntitySlug
 * //                  ^^ id: TodoId | undefined
 * ```
 */
export const useParamsSchemaSync = <A, I extends Record<string, string | undefined>>(
  schema: Schema.Schema<A, I>,
) => pipe(useParams(), Schema.decodeUnknownSync(schema));
