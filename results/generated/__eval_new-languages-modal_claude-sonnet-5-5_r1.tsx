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

// Literal English by design: no localized copy entries exist for this announcement yet.
const TITLE = 'New languages now available';
const BODY = 'Bibles in Amuzgo, Chatino, Chontal, Chuj, Lahu, Miskito, Nahual and other languages are now in the store.';
const DISMISS_LABEL = 'Got it';

/**
 * One-time announcement modal telling existing users about newly added languages.
 */
const NewLanguagesModal: FC<INewLanguagesModal> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);

  const titleStyle = useMemo(() => getHeaderStyleForLanguage(language), [language]);
  const bodyStyle = useMemo(() => getDisplayStyleForLanguage(language), [language]);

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
                lineHeight: Math.round(titleStyle.fontSize * 1.4),
              },
            ]}
          >
            {TITLE}
          </Text>
          <Text
            style={[
              styles.body,
              {
                fontFamily: bodyStyle.fontFamily,
                fontSize: bodyStyle.fontSize,
                lineHeight: Math.round(bodyStyle.fontSize * 1.4),
              },
            ]}
          >
            {BODY}
          </Text>
          <Button label={DISMISS_LABEL} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#1c1c1e',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 4,
  },
  title: {
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  body: {
    color: 'white',
    textAlign: 'center',
    marginBottom: 24,
  },
});

export default NewLanguagesModal;
