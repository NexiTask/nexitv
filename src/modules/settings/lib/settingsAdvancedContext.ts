import { createContext, useContext } from 'react';

/**
 * Whether settings marked `advanced` render. The Settings page provides it from
 * the Advanced settings toggle; anything rendered outside it shows everything.
 */
const SettingsAdvancedContext = createContext(true);

export const SettingsAdvancedProvider = SettingsAdvancedContext.Provider;

export function useShowAdvancedSettings(): boolean {
  return useContext(SettingsAdvancedContext);
}
