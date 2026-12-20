// Skeleton of src/utils/language.ts — exported API surface only.
// LONG_COPY is a table of per-language string records. Keys below are the
// available tables; each maps language index -> localized string. Use
// LONG_COPY.<Key>[language] != null ? language : DEFAULT_LANGUAGE.

export const LONG_COPY_keys = ['SnapplifyHint', 'Africa', 'ArrowToolTip', 'WidgetToolTip', 'NavArrowsHint', 'WelcomeHint', 'BlessingCloser', 'WelcomeGreeting', 'LanguageChangeHint', 'PrivacyPolicy', 'Unavailable', 'Version', 'BookTitle', 'ShareMessage', 'ShareToast']

// Exports:
// export const LANGUAGE_STORAGE_KEY = 'language';
// export const LANGUAGE_SELECTOR_SEEN_KEY = 'languageSelectorSeen';
// export const BOOK_OPTIONS_SEEN_KEY = 'bookOptionsSeen';
// export const NEW_BOOKS_BADGE_SEEN_KEY = 'newBooksBadgeSeen_v1';
// export const OFFSET_NAV_HINT_LAST_DAY_KEY = 'offsetNavHintLastDay_v1';
// export const OFFSET_NAV_HINT_INTERACTIVE_SEEN_KEY = 'offsetNavHintInteractiveSeen_v1';
// export const WIDGET_ONBOARDING_HINT_SEEN_KEY = 'widgetOnboardingHintSeen_v1';
// export const NAV_ARROWS_HINT_SEEN_KEY = 'navArrowsHintSeen_v1';
// export const LANGUAGE_FLAG_HINT_SEEN_KEY = 'languageFlagHintSeen_v1';
// export const BLESSING_TIP_SEEN_KEY = 'blessingTipSeen_v1';
// export const SNAPPLIFY_HINT_SEEN_KEY = 'snapplifyHintSeen_v1';
// export const DEFAULT_LANGUAGE = 31;
// export const CRYLLIC = [23, 25, 26, 29];
// export const isCryllic = (language: number) => CRYLLIC.includes(language);
// export type GoogleBadgeId = 1 | 2 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 13 | 14 | 15 | 16 | 17 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36;
// export type AppleBadgeId = 4 | 5 | 7 | 8 | 9 | 10 | 12 | 13 | 14 | 15 | 19 | 20 | 21 | 22 | 23 | 24 | 27 | 30 | 31 | 32 | 33 | 35;
// export type StoreBadgeIds = { google: GoogleBadgeId; apple: AppleBadgeId };
// export const BADGE_IDS: Record<number, StoreBadgeIds> =
// export function getBadges(language: number): StoreBadgeIds
// export const GOOGLE_PLAY_BOOK_IDS: Record<number, string> =
// export async function goToGooglePlayBook(language: number): Promise<void>
// export function hasGoogleBook(language: number): boolean
// export const APPLE_BOOK_IDS: Record<number, string> =
// export function hasAppleBook(language: number): boolean
// export async function goToAppleBook(language: number): Promise<void>
// export const SNAPPLIFY_BOOK_URLS: Record<number, string> = snapplifyBooks.urls;
// export const SNAPPLIFY_BOOK_LABELS: Record<number, string> = snapplifyBooks.labels;
// export function hasSnapplifyBook(language: number): boolean
// export async function goToSnapplifyBook(language: number): Promise<void>
// export const LANGUAGE_MAP: Record<number, string> =
// export const LANGUAGE_NAME_MAP: Record<number, string> =
// export const LANGUAGE_FLAG_MAP: Record<number, string> =
// export const LANGUAGE_LOCALE_MAP: Record<number, string> =
// export const DATE_LOCALE_PREFERENCES: Record<number, string[]> =
// export const HEADER_TEXT_MAP: Record<number, string> =
// export const DAY_STAMP_MAP: Record<number, string> =
// export const LANDING_SLUGS: Record<number, string> =
// export const landingUrlFor = (language: number): string =>
// export const composeShareMessage = (language: number): string =>
// export const SHARE_APP_NAMES: Record<number, string> =
// export const BUTTON_TEXT: ITextStruct =
// export const ACTION_SHEET_HEADER: ITextStruct =
// export const WIDGET_EXPLAINER_COPY: IWidgetExplainerCopy =
// export const getDateForLanguage = (languageNumber: number): string =>
// export const getDeviceLocaleTag = (): string =>
// export const storeLanguage = async (language: number) =>
// export const getLanguage = async (): Promise<number> =>
// export const getBookOptionsSeen = async (): Promise<boolean> =>
// export const setBookOptionsSeen = async (): Promise<void> =>
// export const getNewBooksBadgeSeen = async (): Promise<boolean> =>
// export const setNewBooksBadgeSeen = async (): Promise<void> =>
// export const claimWidgetOnboardingHintOnce = async (): Promise<boolean> =>
// export const claimSnapplifyHintOnce = async (): Promise<boolean> =>
// export const composeSnapplifyHintMessage = (language: number): string =>
// export const shouldShowNavArrowsHint = async (): Promise<boolean> =>
// export const markNavArrowsHintSeen = async (): Promise<void> =>
// export const shouldShowLanguageFlagHint = async (): Promise<boolean> =>
// export const shouldShowBlessingTip = async (): Promise<boolean> =>
// export const markBlessingTipSeen = async (): Promise<void> =>
// export const shouldShowWelcomeHint = async (): Promise<boolean> =>
// export const markLanguageFlagHintSeen = async (): Promise<void> =>
// export const shouldShowOffsetHintInteractive = async (): Promise<boolean> =>
// export const markOffsetHintInteractiveSeen = async (): Promise<void> =>
// export const claimOffsetNavHintIfEligibleToday = async (): Promise<boolean> =>
// export interface LanguagePickerHandle
// export const storeLanguageSelectorSeen = async (
// Picker handle contract (real definition):
// export interface LanguagePickerHandle {
//     focus?: () => void;
//     togglePicker?: (open?: boolean) => void;
// }

// Copy-table shape and the export itself:
// interface ITextStruct { [label: string]: { [language: number]: string } }
// export const LONG_COPY: ITextStruct   // named export from '../utils/language'
// export const BUTTON_TEXT: ITextStruct
// export const ACTION_SHEET_HEADER: ITextStruct
