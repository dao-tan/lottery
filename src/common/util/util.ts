// export function convertNumberToCurrencyString(val: string)
// {
//     function formatCurrency(value: any): string {
//         if (!value) {
//             return '';
//         }

import { doReadNumber, ReadingConfig } from "../read-vietnamese-number";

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
//r



export const isUndefinedOrWhiteSpace = (val: string) => {
    return val === undefined || val === null || val.trim() === '';
}
export const isNullOrWhiteSpace = (str: string | null) => {
    return !str || /^\s*$/.test(str);
}


// export const toDotNumberUnit = (value: number) => {
//     if (value === null || value === undefined) {
//         return value;
//     }

//     const isNegative = value < 0;
//     let nbr = Number((Math.abs(value) + '').replace(/,/g, ""));
//     let formattedNumber = (nbr + '').replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");

//     return isNegative ? `-${formattedNumber}` : formattedNumber;
// };
export const toDotNumberUnit = (value: number | null | undefined) => {
    if (value == null || isNaN(value)) {
        return value;
    }

    const isNegative = value < 0;
    const nbr = Math.abs(value);

    // Định dạng số với dấu chấm phân cách hàng nghìn
    const formattedNumber = nbr.toLocaleString("de-DE"); // "de-DE" dùng dấu chấm thay vì dấu phẩy

    return isNegative ? `-${formattedNumber}` : formattedNumber;
};
export const normalizeString = (str: string | null | undefined): string => {
    if (!str) return "";
    const accentsMap = [
        "aàảãáạăằẳẵắặâầẩẫấậ",
        "AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬ",
        "dđ", "DĐ",
        "eèẻẽéẹêềểễếệ",
        "EÈẺẼÉẸÊỀỂỄẾỆ",
        "iìỉĩíị",
        "IÌỈĨÍỊ",
        "oòỏõóọôồổỗốộơờởỡớợ",
        "OÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢ",
        "uùủũúụưừửữứự",
        "UÙỦŨÚỤƯỪỬỮỨỰ",
        "yỳỷỹýỵ",
        "YỲỶỸÝỴ"
    ];

    for (let i = 0; i < accentsMap.length; i++) {
        const re = new RegExp(`[${accentsMap[i].slice(1)}]`, 'g');
        const char = accentsMap[i][0];
        str = str.replace(re, char);
    }
    return str.toUpperCase();
};
export const handleMoney = (totalAmount: number) => {
    const config = new ReadingConfig()
    config.unit = ['đồng']
    return doReadNumber(config, totalAmount?.toString() ?? '0')
}
export function timestampToUTCDate(timestamp: number): Date {
    console.log(timestamp);

    return new Date(Date.UTC(
        new Date(timestamp).getUTCFullYear(),
        new Date(timestamp).getUTCMonth(),
        new Date(timestamp).getUTCDate(),
        new Date(timestamp).getUTCHours(),
        new Date(timestamp).getUTCMinutes(),
        new Date(timestamp).getUTCSeconds()
    ));
}
export const versionNumber: string = "1.2.11";
