import { ManagedRuntime } from 'effect';
import { createContext } from 'react';

import { createRuntimeProvider, makeEffectQuery } from '../utils/effect-query';
import type { AppRuntime } from './app-runtime';
import { ApiLayer, type ApiClient } from './client';

export type ApiLayerShape = ApiClient | AppRuntime;

export const apiRuntime = ManagedRuntime.make(ApiLayer);

export const ApiRuntimeContext = createContext<ManagedRuntime.ManagedRuntime<
  ApiLayerShape,
  never
> | null>(null);

export const ApiRuntimeProvider = createRuntimeProvider(ApiRuntimeContext);

export const { useEffectQuery, useEffectMutation } = makeEffectQuery(ApiRuntimeContext);
