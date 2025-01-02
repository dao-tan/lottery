// export function convertNumberToCurrencyString(val: string)
// {
//     function formatCurrency(value: any): string {
//         if (!value) {
//             return '';
//         }

//         value = replaceCurrencySymbol(value).replace(/\./g, '');
//         if (value && !isNaN(value)) {
//             let num = reverseFormatViNumber(value, 'vi-VN');

//             return new Intl.NumberFormat('vi-VN', {
//                 style: 'currency',
//                 currency: 'VND',
//                 minimumFractionDigits: 0,
//             }).format(Number(num));
//         }

//         return '';
//     }


//     function reverseFormatViNumber(val: string, locale: string) {
//         const thousandSeparator = Intl.NumberFormat(locale).format(11111).replace(/\p{Number}/gu, '');
//         const decimalSeparator = Intl.NumberFormat(locale).format(1.1).replace(/\p{Number}/gu, '');

//         return parseFloat(val
//             .replace(new RegExp('\\' + thousandSeparator, 'g'), '')
//             .replace(new RegExp('\\' + decimalSeparator), '.')
//         );
//     }

//     function replaceCurrencySymbol(val: string) {
//         return val.replace(/₫/, '').trim();
//     }




//     const isNumber = !Number.isNaN(Number.parseInt(val));
//     if (!isNumber) {
//         return;
//     }

//     return replaceCurrencySymbol(formatCurrency(val));

// }
export const isUndefinedOrWhiteSpace = (val: string) => {
    return val === undefined || val === null || val.trim() === '';
}
