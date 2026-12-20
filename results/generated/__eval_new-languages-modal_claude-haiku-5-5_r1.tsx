import { FC, useContext, useMemo } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getDisplayStyleForLanguage, getHeaderStyleForLanguage } from '../utils/style';
import Button from './Button';

interface INewLanguagesModal {
  visible: boolean;
  onClose: () => void;
}

/** Literal English by design: no localized entries exist for these strings yet. */
const TITLE_TEXT = 'New languages now available';
const BODY_TEXT = 'Bibles in Amuzgo, Chatino, Chontal, Chuj, Lahu, Miskito, Nahual and other languages are now in the store.';
const DISMISS_LABEL = 'Got it';

const NewLanguagesModal: FC<INewLanguagesModal> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);
  const headerStyle = useMemo(() => getHeaderStyleForLanguage(language), [language]);
  const displayStyle = useMemo(() => getDisplayStyleForLanguage(language), [language]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={[styles.title, headerStyle]}>{TITLE_TEXT}</Text>
          <Text style={[styles.body, displayStyle]}>{BODY_TEXT}</Text>
          <Button label={DISMISS_LABEL} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  card: {
    width: '85%',
    padding: 24,
    borderRadius: 16,
    backgroundColor: 'white',
    alignItems: 'center',
  },
  title: {
    color: 'black',
    textAlign: 'center',
    marginBottom: 12,
  },
  body: {
    color: 'black',
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default NewLanguagesModal;
