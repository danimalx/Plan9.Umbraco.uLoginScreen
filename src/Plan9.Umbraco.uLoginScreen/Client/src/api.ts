import { umbHttpClient } from '@umbraco-cms/backoffice/http-client';
import type { FolderImages, LoginScreenSettings } from './types.js';

const base = '/umbraco/uloginscreen/api/v1';
const security = [{ scheme: 'bearer', type: 'http' }] as const;

export const getSettings = () =>
  umbHttpClient.get<LoginScreenSettings>({ url: `${base}/settings`, security: [...security] });

export const saveSettings = (settings: LoginScreenSettings) =>
  umbHttpClient.put({
    url: `${base}/settings`,
    security: [...security],
    headers: { 'Content-Type': 'application/json' },
    body: settings,
  });

export const getFolderImages = (key: string) =>
  umbHttpClient.get<FolderImages>({ url: `${base}/folder/${key}`, security: [...security] });
