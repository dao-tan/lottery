import { useState } from 'react';
import { View, StyleSheet, Button, Platform, Text, TextInput, StatusBar } from 'react-native';
import * as Print from 'expo-print';
import { shareAsync } from 'expo-sharing';
import React from 'react';
import { printToFileAsync } from 'expo-print';
import { HtmlOptions } from '../../hooks/domain/print-template/types';


const DownloadPdfComponent = ({ data }: { data: string[] }) => {
    let [name, setName] = useState("");
    const HtmlOptions = { css: "@media print{.printable,.printable > *{display: block;visibility: visible}@page{size: a5;margin: 0px}}", cssType: "text/css" }

    const generatePdf = async () => {
        try {
            const htmlContent = data.join("")
            const document = `<html><head><style style="${HtmlOptions.cssType}">${HtmlOptions.css}</style></head><body>${htmlContent}</body></html>`;

            const { uri } = await Print.printToFileAsync({
                html: document,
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