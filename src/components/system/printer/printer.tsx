// import SunmiPrinter from '@heasy/react-native-sunmi-printer';
// const PrintQRCode = () => {
//     const printQRCode = async () => {
//         try {
//             // Kiểm tra kết nối máy in
//             await SunmiPrinter.connect();
//             console.log('Connected to printer');

//             // In QR Code
//             const qrCodeData = "https://www.example.com";  // Nội dung mã QR
//             await SunmiPrinter.printQRCode('Hello World', 8, 1)
//             console.log('QR Code printed successfully');

//             // Ngắt kết nối máy in sau khi in xong
//             await SunmiPrinter.
//         } catch (error) {
//             console.log('Error printing QR Code:', error);
//         }
//     };

//     return (
//         <View>
//             <Button title="Print QR Code" onPress={printQRCode} />
//         </View>
//     );
// };

// export default PrintQRCode;