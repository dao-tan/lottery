const getDefaultDates = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0).toISOString(); // Start of the month
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).toISOString(); // End of the month
    //  console.log(startOfMonth, endOfMonth);
    return { startOfMonth, endOfMonth };
};
export { getDefaultDates }