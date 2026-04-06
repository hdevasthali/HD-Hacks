import type { QueryKey } from '@tanstack/react-query';

export const greetingKeys = {
  hello: (): QueryKey => ['greeting', 'hello'] as const,
};
