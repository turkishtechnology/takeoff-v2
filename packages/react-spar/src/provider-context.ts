import { createContext, useContext } from 'react';

import type { TakeoffSparProviderValue } from './provider';

/**
 * The provider's context, kept out of `provider.tsx` because that module is
 * re-exported whole from the package entry: components inside the package can
 * read the context from here without it becoming public API.
 */
export const TakeoffSparContext = createContext<TakeoffSparProviderValue | undefined>(undefined);

/**
 * The `dir` the nearest provider was given, or `undefined` when there is no
 * provider or it sets none. For the few components whose engine needs the
 * direction as a prop (Calendar); everything else follows the direction the
 * DOM inherits and has no use for this.
 */
export const useProviderDirection = () => useContext(TakeoffSparContext)?.dir;
