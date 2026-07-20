import { HttpContextToken } from '@angular/common/http';

export const BYPASS_GLOBAL_LOADER = new HttpContextToken<boolean>(() => false);
export const BYPASS_GLOBAL_ERROR_HANDLER = new HttpContextToken<boolean>(() => false);
export const BYPASS_RETRY = new HttpContextToken<boolean>(() => false);
