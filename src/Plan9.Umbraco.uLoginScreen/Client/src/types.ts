export type BackgroundMode = 'Default' | 'Single' | 'Folder';
export type GreetingMode = 'Default' | 'Same' | 'Weekday';

export interface LoginScreenCaptions {
  greetingMode: GreetingMode;
  greeting: string | null;
  /** Seven greetings, starting with Sunday to match Date.getDay(). */
  weekdayGreetings: Array<string | null>;
  usernameLabel: string | null;
  passwordLabel: string | null;
  loginButton: string | null;
  forgottenPassword: string | null;
}

export interface LoginScreenSettings {
  logoKey: string | null;
  /** Shown on small screens. When empty, the main logo is used there too. */
  mobileLogoKey: string | null;
  backgroundMode: BackgroundMode;
  backgroundImageKey: string | null;
  backgroundFolderKey: string | null;
  captions: LoginScreenCaptions;
}

export interface FolderImages {
  total: number;
  sample: Array<string>;
}
