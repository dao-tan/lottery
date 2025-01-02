import { useState } from 'react';
import { View, StyleSheet, Button, Platform, Text, TextInput, StatusBar } from 'react-native';
import * as Print from 'expo-print';
import { shareAsync } from 'expo-sharing';
import React from 'react';
import { printToFileAsync } from 'expo-print';


const DownloadPdfComponent = ({ url }: { url: string }) => {
    let [name, setName] = useState("");

    const html = `
    <html>
      <body>
        <h1>Hi ${name}</h1>
        <p style="color: red;">Hello. Bonjour. Hola.</p>
      </body>
    </html>
  `;
    const generatePdf = async () => {
        try {
            console.log(url);

            const { uri } = await Print.printToFileAsync({
                html: `<html><body><iframe src="${'https://uat.quantri.xosobinhphuoc.vn/Exports/B%E1%BA%A3ng_k%C3%AA_v%C3%A9_tr%C3%BAng_1735636764343.pdf'}" width="100%" height="100%"></iframe></body></html>`,
                base64: false,
            });
            await shareAsync(uri);
        } catch (error) {
            console.error('Print error:', error);
        }
    };

    return (
        <View style={styles.container}>
            <TextInput value={name} placeholder="Name" style={styles.textInput} onChangeText={(value) => setName(value)} />
            <Button title="Generate PDF" onPress={generatePdf} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    textInput: {
        alignSelf: "stretch",
        padding: 8,
        margin: 8
    }
});
export default DownloadPdfComponent;