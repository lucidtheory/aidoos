import React, { FC, useContext, useMemo } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import LanguageContext from '../context/language/LanguageContext';
import { getDisplayStyleForLanguage, getHeaderStyleForLanguage } from '../utils/style';

interface INewLanguagesModal {
  visible: boolean;
  onClose: () => void;
}

const NewLanguagesModal: FC<INewLanguagesModal> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);
  const titleStyle = useMemo(() => getHeaderStyleForLanguage(language), [language]);
  const copyStyle = useMemo(() => getDisplayStyleForLanguage(language), [language]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text
            style={[
              styles.title,
              {
                fontFamily: titleStyle.fontFamily,
                fontSize: titleStyle.fontSize,
              },
            ]}>
            New languages now available
          </Text>
          <Text
            style={[
              styles.copy,
              {
                fontFamily: copyStyle.fontFamily,
                fontSize: copyStyle.fontSize,
              },
            ]}>
            🇹🇿 Kiswahili, 🇳🇬 Yorùbá, 🇪🇹 Afaan Oromoo, 🇳🇬 Igbo, 🇬🇭 Akuapem Twi, 🇲🇼 Chichewa, 🇿🇼 chiShona, and 🇺🇬 Luganda.
          </Text>
          <View style={styles.buttonWrap}>
            <Button label="Got it" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    backgroundColor: '#d9d9d9',
    borderWidth: 3,
    borderColor: '#fff',
    padding: 20,
  },
  title: {
    color: '#111',
    marginBottom: 10,
    textAlign: 'center',
    lineHeight: 34,
  },
  copy: {
    lineHeight: 24,
    color: '#222',
    textAlign: 'center',
    marginBottom: 18,
  },
  buttonWrap: {
    marginBottom: -20,
  },
});

export default NewLanguagesModal;
