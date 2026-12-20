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

const TITLE = 'New languages now available';
const BODY = 'Bibles in Amuzgo, Chatino, Chontal, Chuj, Lahu, Miskito, Nahual and other languages are now in the store.';
const DISMISS_LABEL = 'Got it';

const NewLanguagesModal: FC<INewLanguagesModal> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);

  const titleStyle = useMemo(
    () => getHeaderStyleForLanguage(language),
    [language],
  );
  const bodyStyle = useMemo(
    () => getDisplayStyleForLanguage(language),
    [language],
  );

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
              },
            ]}
          >
            {BODY}
          </Text>
          <View style={styles.buttonWrap}>
            <Button label={DISMISS_LABEL} onPress={onClose} />
          </View>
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
    maxWidth: 360,
    backgroundColor: '#f7f7f7',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 8,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    color: 'black',
    marginBottom: 16,
  },
  body: {
    textAlign: 'center',
    color: 'black',
    marginBottom: 24,
  },
  buttonWrap: {
    width: '100%',
    alignItems: 'center',
  },
});

export default NewLanguagesModal;
