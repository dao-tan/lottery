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

export const sampleImageBase64 = 'data:image/jpeg;base64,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'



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
