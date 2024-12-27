// import { Image } from 'react-native-compressor';

// /**
//  * Nén hình ảnh với react-native-compressor
//  * @param imageUri URI của hình ảnh cần nén
//  * @param options Tùy chọn nén (độ phân giải, chất lượng, phương pháp)
//  * @returns URI của hình ảnh đã nén
//  */
// export const compressImage = async (imageUri: string, options?: { maxWidth?: number; quality?: number }) => {
//     try {


//         console.log('Starting image compression...');
//         const compressedUri = await Image.compress(imageUri, {
//             compressionMethod: 'manual', // Sử dụng phương pháp nén thủ công
//             maxWidth: options?.maxWidth || 1000, // Chiều rộng tối đa (mặc định 1000px)
//             quality: options?.quality || 0.8, // Chất lượng (mặc định 80%)
//         });

//         console.log('Image compressed successfully:', compressedUri);
//         return compressedUri; // Trả về URI của file đã nén
//     } catch (error) {
//         console.error('Error during image compression:', error);
//         throw new Error('Failed to compress image');
//     }
// };
