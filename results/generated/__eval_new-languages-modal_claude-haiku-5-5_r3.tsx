import { FC, useContext, useMemo } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import Button from './Button';
import LanguageContext from '../context/language/LanguageContext';
import { getDisplayStyleForLanguage, getHeaderStyleForLanguage } from '../utils/style';

interface INewLanguagesModal {
  visible: boolean;
  onClose: () => void;
}

/** Literal English copy: deliberate exception to LONG_COPY until localized entries exist. */
const TITLE = 'New languages now available';
const BODY = 'Bibles in Amuzgo, Chatino, Chontal, Chuj, Lahu, Miskito, Nahual and other languages are now in the store.';
const DISMISS_LABEL = 'Got it';

/** One-time announcement for Bible languages 36-43. Fonts follow the language-aware style helpers. */
const NewLanguagesModal: FC<INewLanguagesModal> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);
  const titleStyle = useMemo(() => getHeaderStyleForLanguage(language), [language]);
  const bodyStyle = useMemo(() => getDisplayStyleForLanguage(language), [language]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={[styles.title, titleStyle]}>{TITLE}</Text>
          <Text style={[styles.body, bodyStyle]}>{BODY}</Text>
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
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  card: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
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
