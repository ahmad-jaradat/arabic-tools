export type CurrencyCode =
  | 'JOD' | 'SAR' | 'AED' | 'KWD' | 'QAR' | 'BHD' | 'OMR' | 'EGP' | 'IQD'
  | 'LBP' | 'SYP' | 'MAD' | 'DZD' | 'TND' | 'LYD' | 'USD' | 'EUR';

export interface AmountWords {
  /** e.g. 'فقط مئة وخمسة وعشرون دينارًا أردنيًا وخمسمئة فلس لا غير' */
  ar: string;
  /** e.g. 'One Hundred Twenty-Five Jordanian Dinars and Five Hundred Fils Only' */
  en: string;
}

export interface AmountOptions {
  /** Add «فقط … لا غير» and "… Only". Default true. */
  wrap?: boolean;
}

export function amountInWords(amount: string | number, currency: CurrencyCode | string, options?: AmountOptions): AmountWords;

export function numberToArabicWords(n: number, options?: { gender?: 'm' | 'f' }): string;

export const currencies: ReadonlyArray<{
  code: CurrencyCode;
  name: string;
  decimals: number;
  ar: string;
  arSub: string;
}>;
