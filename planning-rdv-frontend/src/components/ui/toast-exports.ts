import { toast as originalToast, useToast as originalUseToast } from './use-toast';

export const toast = originalToast;
export const useToast = originalUseToast;

export type { ToasterToast } from './use-toast';

export default toast;
