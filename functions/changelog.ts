import { buildRedirectResponse } from './_lib/i18n';
import type { PagesHandler } from './_lib/types';

export const onRequest: PagesHandler = async (context) => {
  return buildRedirectResponse(context.request, 'changelog');
};
