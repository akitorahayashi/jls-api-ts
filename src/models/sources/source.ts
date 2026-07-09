import { z } from 'zod';
import {
  flattenedUnion,
  type UnknownVariant,
  variant,
} from '../flattened-union.js';
import { decode, fail, looseObject, optionalDecode } from '../loose-object.js';

import { type GitHubRepo, gitHubRepoSchema } from './github-repo.js';
import { type SourceName, sourceNameSchema } from './name.js';

/** The repository payload carried by a {@link Source}. */
export type SourceDetail =
  | { kind: 'githubRepo'; githubRepo: GitHubRepo }
  | UnknownVariant;

export const sourceDetailSchema = flattenedUnion<SourceDetail>({
  typeName: 'source',
  variants: [
    variant('githubRepo', gitHubRepoSchema, (githubRepo) => ({
      kind: 'githubRepo',
      githubRepo,
    })),
  ],
  empty: {
    kind: 'reject',
    message: 'source oneof requires at least one field',
  },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});

/** A source resource returned by the Jules API. */
export interface Source {
  name: SourceName;
  id?: string;
  source: SourceDetail;
}

const OWN_KEYS = ['name', 'id', 'source', 'githubRepo'];

export const sourceSchema: z.ZodType<Source> = looseObject<Source>(
  (raw, ctx) => {
    const name = decode(sourceNameSchema, raw.name, ctx, 'name');
    const id = optionalDecode(z.string(), raw.id, ctx, 'id');

    const hasNested = raw.source !== undefined;
    const hasTopLevel = raw.githubRepo !== undefined;
    if (hasNested && hasTopLevel) {
      fail(
        ctx,
        'source union contains both nested and top-level githubRepo fields',
      );
    }

    let source: SourceDetail;
    if (hasNested) {
      source = decode(sourceDetailSchema, raw.source, ctx, 'source');
    } else if (hasTopLevel) {
      source = {
        kind: 'githubRepo',
        githubRepo: decode(gitHubRepoSchema, raw.githubRepo, ctx, 'githubRepo'),
      };
    } else {
      const extra = Object.fromEntries(
        Object.entries(raw).filter(([key]) => !OWN_KEYS.includes(key)),
      );
      if (Object.keys(extra).length === 0) {
        fail(ctx, 'missing field: source');
      }
      source = { kind: 'unknown', fields: extra };
    }

    return id === undefined ? { name, source } : { name, id, source };
  },
);
