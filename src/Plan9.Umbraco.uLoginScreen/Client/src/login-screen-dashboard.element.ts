import { css, customElement, html, nothing, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UMB_NOTIFICATION_CONTEXT } from '@umbraco-cms/backoffice/notification';
import { tryExecute } from '@umbraco-cms/backoffice/resources';
import type { UmbImagingCropMode } from '@umbraco-cms/backoffice/imaging';
import type { UmbInputMediaElement } from '@umbraco-cms/backoffice/media';
import type { UUIButtonState } from '@umbraco-cms/backoffice/external/uui';
import { getFolderImages, getSettings, saveSettings } from './api.js';
import type {
  BackgroundMode,
  FolderImages,
  GreetingMode,
  LoginScreenCaptions,
  LoginScreenSettings,
} from './types.js';

import '@umbraco-cms/backoffice/media';
import '@umbraco-cms/backoffice/imaging';

// Umbraco's built-in media types.
const IMAGE_TYPES = ['cc07b313-0843-4aa8-bbda-871c8da728c8', 'c4b1efcf-a9d5-41c4-9621-e9d273b52a9c'];
const FOLDER_TYPES = ['f38bd2d7-65d0-48e6-95dc-87ce06ec2d3d'];

// Shown from Monday, with each day's index matching Date.getDay().
const WEEKDAYS = [
  { index: 1, name: 'Monday' },
  { index: 2, name: 'Tuesday' },
  { index: 3, name: 'Wednesday' },
  { index: 4, name: 'Thursday' },
  { index: 5, name: 'Friday' },
  { index: 6, name: 'Saturday' },
  { index: 0, name: 'Sunday' },
];

const MAX_TEXT_LENGTH = 100;

// The backoffice only exports the enum's type, not its values.
const CROP = 'Crop' as UmbImagingCropMode;
const MAX = 'Max' as UmbImagingCropMode;

type TextCaption = 'greeting' | 'usernameLabel' | 'passwordLabel' | 'loginButton' | 'forgottenPassword';

@customElement('u-login-screen-dashboard')
export class ULoginScreenDashboardElement extends UmbLitElement {
  @state()
  private _settings?: LoginScreenSettings;

  @state()
  private _folderImages?: FolderImages;

  @state()
  private _saveState?: UUIButtonState;

  @state()
  private _loadFailed = false;

  #notificationContext?: typeof UMB_NOTIFICATION_CONTEXT.TYPE;

  constructor() {
    super();
    this.consumeContext(UMB_NOTIFICATION_CONTEXT, (context) => {
      this.#notificationContext = context;
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#load();
  }

  async #load() {
    const { data } = await tryExecute(this, getSettings());
    this._loadFailed = !data;
    if (!data) return;
    this._settings = data;
    this.#loadFolderImages();
  }

  async #loadFolderImages() {
    const key = this._settings?.backgroundFolderKey;
    this._folderImages = undefined;
    if (!key) return;

    const { data } = await tryExecute(this, getFolderImages(key));
    // Ignore the answer if another folder was picked in the meantime.
    if (data && this._settings?.backgroundFolderKey === key) {
      this._folderImages = data;
    }
  }

  async #save() {
    if (!this._settings) return;

    this._saveState = 'waiting';
    // A failed save already shows the server's reason as a notification.
    const { error } = await tryExecute(this, saveSettings(this._settings));
    this._saveState = error ? 'failed' : 'success';

    if (!error) {
      this.#notificationContext?.peek('positive', { data: { message: 'Login screen saved' } });
    }
  }

  #update(changes: Partial<LoginScreenSettings>) {
    if (this._settings) {
      this._settings = { ...this._settings, ...changes };
    }
  }

  #updateCaptions(changes: Partial<LoginScreenCaptions>) {
    if (this._settings) {
      this.#update({ captions: { ...this._settings.captions, ...changes } });
    }
  }

  #updateWeekday(index: number, text: string) {
    const weekdayGreetings = [...this._settings!.captions.weekdayGreetings];
    weekdayGreetings[index] = text;
    this.#updateCaptions({ weekdayGreetings });
  }

  #onFolderChange(key: string | null) {
    this.#update({ backgroundFolderKey: key });
    this.#loadFolderImages();
  }

  override render() {
    if (this._loadFailed) {
      return html`<uui-box><p>The login screen settings could not be loaded. Reload the page to try again.</p></uui-box>`;
    }

    if (!this._settings) {
      return html`<uui-loader></uui-loader>`;
    }

    return html`
      <div id="settings">
        ${this.#renderLogo(this._settings)} ${this.#renderBackground(this._settings)}
        ${this.#renderGreeting(this._settings.captions)} ${this.#renderLabels()}
      </div>
      <div id="side">
        <uui-button
          id="save"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saveState}
          @click=${this.#save}></uui-button>
        ${this.#renderPreview(this._settings)}
      </div>
    `;
  }

  #renderLogo(settings: LoginScreenSettings) {
    return html`
      <uui-box headline="Logo">
        <p>Shown in the top left corner. Leave empty to keep Umbraco's logo.</p>
        ${this.#renderMediaInput(settings.logoKey, IMAGE_TYPES, (logoKey) => this.#update({ logoKey }))}
      </uui-box>
      <uui-box headline="Mobile logo">
        <p>
          Shown on small screens, on a light grey background instead of the main image. Leave empty to use the logo
          above.
        </p>
        ${this.#renderMediaInput(settings.mobileLogoKey, IMAGE_TYPES, (mobileLogoKey) =>
          this.#update({ mobileLogoKey }),
        )}
      </uui-box>
    `;
  }

  #renderBackground(settings: LoginScreenSettings) {
    return html`
      <uui-box headline="Main image">
        <uui-radio-group
          name="backgroundMode"
          .value=${settings.backgroundMode}
          @change=${(e: Event) =>
            this.#update({ backgroundMode: (e.target as HTMLInputElement).value as BackgroundMode })}>
          <uui-radio value="Default" label="Umbraco's image"></uui-radio>
          <uui-radio value="Single" label="A single image"></uui-radio>
          <uui-radio value="Folder" label="A random image from a folder"></uui-radio>
        </uui-radio-group>

        ${settings.backgroundMode === 'Single'
          ? this.#renderMediaInput(settings.backgroundImageKey, IMAGE_TYPES, (backgroundImageKey) =>
              this.#update({ backgroundImageKey }),
            )
          : nothing}
        ${settings.backgroundMode === 'Folder'
          ? html`
              ${this.#renderMediaInput(settings.backgroundFolderKey, FOLDER_TYPES, (key) => this.#onFolderChange(key))}
              ${this.#renderFolderImages()}
            `
          : nothing}
      </uui-box>
    `;
  }

  #renderFolderImages() {
    if (!this._folderImages) return nothing;

    const { total, sample } = this._folderImages;
    if (total === 0) {
      return html`<p id="empty-folder">
        This folder has no images, so Umbraco's image will be shown. Images in subfolders aren't used.
      </p>`;
    }

    return html`
      <p>${total === 1 ? '1 image' : `${total} images`} in this folder. A random one is shown on each visit.</p>
      <div id="folder-images">
        ${sample.map(
          (key) => html`<umb-imaging-thumbnail
            .unique=${key}
            .width=${300}
            .height=${200}
            .mode=${CROP}></umb-imaging-thumbnail>`,
        )}
      </div>
    `;
  }

  #renderGreeting(captions: LoginScreenCaptions) {
    return html`
      <uui-box headline="Greeting">
        <uui-radio-group
          name="greetingMode"
          .value=${captions.greetingMode}
          @change=${(e: Event) =>
            this.#updateCaptions({ greetingMode: (e.target as HTMLInputElement).value as GreetingMode })}>
          <uui-radio value="Default" label="Umbraco's greeting"></uui-radio>
          <uui-radio value="Same" label="The same greeting every day"></uui-radio>
          <uui-radio value="Weekday" label="A different greeting for each day"></uui-radio>
        </uui-radio-group>

        ${captions.greetingMode === 'Same' ? this.#renderCaption('greeting', 'Greeting', 'Welcome') : nothing}
        ${captions.greetingMode === 'Weekday'
          ? WEEKDAYS.map((day) =>
              this.#renderText(day.name, captions.weekdayGreetings[day.index], 'Welcome', (text) =>
                this.#updateWeekday(day.index, text),
              ),
            )
          : nothing}
      </uui-box>
    `;
  }

  #renderLabels() {
    return html`
      <uui-box headline="Form captions">
        <p>Leave a caption empty to keep Umbraco's text.</p>
        ${this.#renderCaption('usernameLabel', 'Username or email', 'E-mail')}
        ${this.#renderCaption('passwordLabel', 'Password', 'Password')}
        ${this.#renderCaption('loginButton', 'Login button', 'Login')}
        ${this.#renderCaption('forgottenPassword', 'Forgotten password link', 'Forgotten password?')}
      </uui-box>
    `;
  }

  #renderCaption(key: TextCaption, label: string, placeholder: string) {
    return this.#renderText(label, this._settings!.captions[key], placeholder, (text) =>
      this.#updateCaptions({ [key]: text }),
    );
  }

  #renderText(label: string, value: string | null, placeholder: string, onInput: (text: string) => void) {
    return html`
      <label class="caption">
        <span>${label}</span>
        <uui-input
          label=${label}
          placeholder=${placeholder}
          maxlength=${MAX_TEXT_LENGTH}
          .value=${value ?? ''}
          @input=${(e: Event) => onInput((e.target as HTMLInputElement).value)}></uui-input>
      </label>
    `;
  }

  #renderMediaInput(value: string | null, types: Array<string>, onChange: (key: string | null) => void) {
    return html`
      <umb-input-media
        max="1"
        .allowedContentTypeIds=${types}
        .value=${value ?? undefined}
        @change=${(e: Event) => onChange((e.target as UmbInputMediaElement).value || null)}></umb-input-media>
    `;
  }

  #renderPreview(settings: LoginScreenSettings) {
    const { captions } = settings;
    const greeting =
      (captions.greetingMode === 'Same' && captions.greeting) ||
      (captions.greetingMode === 'Weekday' && captions.weekdayGreetings[new Date().getDay()]) ||
      'Welcome';
    const background = {
      Default: undefined,
      Single: settings.backgroundImageKey,
      Folder: this._folderImages?.sample[0],
    }[settings.backgroundMode];

    return html`
      <uui-box headline="Preview">
        <div id="preview" class="preview" aria-hidden="true">
          <div id="preview-image">
            ${background
              ? html`<umb-imaging-thumbnail
                  .unique=${background}
                  .width=${400}
                  .height=${600}
                  .mode=${CROP}></umb-imaging-thumbnail>`
              : html`<img src="/umbraco/assets/login.jpg" alt="" />`}
            ${this.#renderPreviewLogo(settings.logoKey, '/umbraco/assets/logo_light.svg')}
          </div>
          ${this.#renderPreviewForm(captions, greeting)}
        </div>
      </uui-box>
      <uui-box headline="Mobile preview">
        <div id="mobile-preview" class="preview" aria-hidden="true">
          ${this.#renderPreviewLogo(settings.mobileLogoKey ?? settings.logoKey, '/umbraco/assets/logo_dark.svg')}
          ${this.#renderPreviewForm(captions, greeting)}
        </div>
      </uui-box>
    `;
  }

  #renderPreviewLogo(key: string | null, fallback: string) {
    return key
      ? html`<umb-imaging-thumbnail
          class="preview-logo"
          .unique=${key}
          .width=${300}
          .height=${100}
          .mode=${MAX}></umb-imaging-thumbnail>`
      : html`<img class="preview-logo" src=${fallback} alt="" />`;
  }

  #renderPreviewForm(captions: LoginScreenCaptions, greeting: string) {
    return html`
      <div class="preview-form">
        <strong>${greeting}</strong>
        <span>${captions.usernameLabel || 'E-mail'}</span>
        <i></i>
        <span>${captions.passwordLabel || 'Password'}</span>
        <i></i>
        <small>${captions.forgottenPassword || 'Forgotten password?'}</small>
        <b>${captions.loginButton || 'Login'}</b>
      </div>
    `;
  }

  static override styles = css`
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: var(--uui-size-layout-1);
      padding: var(--uui-size-layout-1);
    }

    #settings {
      display: grid;
      flex: 2 1 420px;
      gap: var(--uui-size-layout-1);
    }

    #side {
      position: sticky;
      top: var(--uui-size-layout-1);
      display: grid;
      flex: 1 1 340px;
      gap: var(--uui-size-space-5);
    }

    #save {
      justify-self: end;
    }

    p {
      margin: 0 0 var(--uui-size-space-4);
    }

    uui-radio-group + *,
    umb-input-media + p {
      margin-top: var(--uui-size-space-4);
    }

    umb-input-media {
      display: block;
    }

    #empty-folder {
      color: var(--uui-color-danger-standalone);
    }

    #folder-images {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: var(--uui-size-space-3);
    }

    #folder-images umb-imaging-thumbnail {
      aspect-ratio: 3 / 2;
    }

    .caption {
      display: grid;
      gap: var(--uui-size-space-1);
      margin-bottom: var(--uui-size-space-4);
      font-weight: 700;
    }

    .caption uui-input {
      width: 100%;
      font-weight: 400;
    }

    #preview {
      gap: 12px;
      aspect-ratio: 16 / 10;
    }

    #mobile-preview {
      position: relative;
      width: 150px;
      margin: 0 auto;
      aspect-ratio: 9 / 16;
    }

    .preview {
      display: flex;
      padding: 10px;
      box-sizing: border-box;
      background: #f4f4f4;
      color: #000;
      font-size: 9px;
      line-height: 1.3;
    }

    #preview-image,
    .preview-form {
      flex: 1 1 0;
      min-width: 0;
    }

    #preview-image {
      position: relative;
      overflow: hidden;
      border-radius: 10px;
    }

    #preview-image > :first-child {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .preview .preview-logo {
      position: absolute;
      top: 8px;
      left: 8px;
      width: auto;
      height: 16px;
    }

    .preview-form {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      padding: 0 8%;
      overflow-wrap: anywhere;
    }

    .preview-form strong {
      margin-bottom: 6px;
      color: #283a97;
      font-size: 18px;
      font-weight: 400;
      line-height: 1.2;
      text-align: center;
    }

    .preview-form i {
      height: 12px;
      border: 1px solid #d8d7d9;
      background: #fff;
    }

    .preview-form small {
      align-self: flex-end;
      font-size: 8px;
    }

    .preview-form b {
      padding: 4px;
      border-radius: 10px;
      background: #283a97;
      color: #fff;
      text-align: center;
    }
  `;
}

export { ULoginScreenDashboardElement as element };

declare global {
  interface HTMLElementTagNameMap {
    'u-login-screen-dashboard': ULoginScreenDashboardElement;
  }
}
