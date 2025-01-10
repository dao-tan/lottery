
export function formatCurrency(value: any) {
    if (value) {
        // Remove commas and hyphens, and ensure the value is a number
        let number = Number((value + '').replace(/,|-/g, ''));
        let result = (number + '').replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
        // Format number with dot as thousands separator (for VND currency)
        return result;
    }
    return '';
}