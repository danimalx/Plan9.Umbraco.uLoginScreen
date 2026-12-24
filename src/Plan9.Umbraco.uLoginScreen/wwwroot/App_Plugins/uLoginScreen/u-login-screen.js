import { css as B, state as m, customElement as N, html as s, nothing as g } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as X } from "@umbraco-cms/backoffice/lit-element";
import { UMB_NOTIFICATION_CONTEXT as j } from "@umbraco-cms/backoffice/notification";
import { tryExecute as x } from "@umbraco-cms/backoffice/resources";
import { umbHttpClient as $ } from "@umbraco-cms/backoffice/http-client";
import "@umbraco-cms/backoffice/media";
import "@umbraco-cms/backoffice/imaging";
const k = "/umbraco/uloginscreen/api/v1", M = [{ scheme: "bearer", type: "http" }], q = () => $.get({ url: `${k}/settings`, security: [...M] }), R = (e) => $.put({
  url: `${k}/settings`,
  security: [...M],
  headers: { "Content-Type": "application/json" },
  body: e
}), Y = (e) => $.get({ url: `${k}/folder/${e}`, security: [...M] });
var H = Object.defineProperty, J = Object.getOwnPropertyDescriptor, E = (e) => {
  throw TypeError(e);
}, h = (e, i, o, n) => {
  for (var r = n > 1 ? void 0 : n ? J(i, o) : i, v = e.length - 1, b; v >= 0; v--)
    (b = e[v]) && (r = (n ? b(i, o, r) : b(r)) || r);
  return n && r && H(i, o, r), r;
}, S = (e, i, o) => i.has(e) || E("Cannot " + o), Q = (e, i, o) => (S(e, i, "read from private field"), i.get(e)), C = (e, i, o) => i.has(e) ? E("Cannot add the same private member more than once") : i instanceof WeakSet ? i.add(e) : i.set(e, o), V = (e, i, o, n) => (S(e, i, "write to private field"), i.set(e, o), o), a = (e, i, o) => (S(e, i, "access private method"), o), p, t, I, F, T, l, f, P, z, K, W, D, A, G, u, L, c, U, _, w;
const y = ["cc07b313-0843-4aa8-bbda-871c8da728c8", "c4b1efcf-a9d5-41c4-9621-e9d273b52a9c"], Z = ["f38bd2d7-65d0-48e6-95dc-87ce06ec2d3d"], ee = [
  { index: 1, name: "Monday" },
  { index: 2, name: "Tuesday" },
  { index: 3, name: "Wednesday" },
  { index: 4, name: "Thursday" },
  { index: 5, name: "Friday" },
  { index: 6, name: "Saturday" },
  { index: 0, name: "Sunday" }
], ie = 100, O = "Crop", te = "Max";
let d = class extends X {
  constructor() {
    super(), C(this, t), this._loadFailed = !1, C(this, p), this.consumeContext(j, (e) => {
      V(this, p, e);
    });
  }
  connectedCallback() {
    super.connectedCallback(), a(this, t, I).call(this);
  }
  render() {
    return this._loadFailed ? s`<uui-box><p>The login screen settings could not be loaded. Reload the page to try again.</p></uui-box>` : this._settings ? s`
      <div id="settings">
        ${a(this, t, K).call(this, this._settings)} ${a(this, t, W).call(this, this._settings)}
        ${a(this, t, A).call(this, this._settings.captions)} ${a(this, t, G).call(this)}
      </div>
      <div id="side">
        <uui-button
          id="save"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saveState}
          @click=${a(this, t, T)}></uui-button>
        ${a(this, t, U).call(this, this._settings)}
      </div>
    ` : s`<uui-loader></uui-loader>`;
  }
};
p = /* @__PURE__ */ new WeakMap();
t = /* @__PURE__ */ new WeakSet();
I = async function() {
  const { data: e } = await x(this, q());
  this._loadFailed = !e, e && (this._settings = e, a(this, t, F).call(this));
};
F = async function() {
  const e = this._settings?.backgroundFolderKey;
  if (this._folderImages = void 0, !e) return;
  const { data: i } = await x(this, Y(e));
  i && this._settings?.backgroundFolderKey === e && (this._folderImages = i);
};
T = async function() {
  if (!this._settings) return;
  this._saveState = "waiting";
  const { error: e } = await x(this, R(this._settings));
  this._saveState = e ? "failed" : "success", e || Q(this, p)?.peek("positive", { data: { message: "Login screen saved" } });
};
l = function(e) {
  this._settings && (this._settings = { ...this._settings, ...e });
};
f = function(e) {
  this._settings && a(this, t, l).call(this, { captions: { ...this._settings.captions, ...e } });
};
P = function(e, i) {
  const o = [...this._settings.captions.weekdayGreetings];
  o[e] = i, a(this, t, f).call(this, { weekdayGreetings: o });
};
z = function(e) {
  a(this, t, l).call(this, { backgroundFolderKey: e }), a(this, t, F).call(this);
};
K = function(e) {
  return s`
      <uui-box headline="Logo">
        <p>Shown in the top left corner. Leave empty to keep Umbraco's logo.</p>
        ${a(this, t, c).call(this, e.logoKey, y, (i) => a(this, t, l).call(this, { logoKey: i }))}
      </uui-box>
      <uui-box headline="Mobile logo">
        <p>
          Shown on small screens, on a light grey background instead of the main image. Leave empty to use the logo
          above.
        </p>
        ${a(this, t, c).call(this, e.mobileLogoKey, y, (i) => a(this, t, l).call(this, { mobileLogoKey: i }))}
      </uui-box>
    `;
};
W = function(e) {
  return s`
      <uui-box headline="Main image">
        <uui-radio-group
          name="backgroundMode"
          .value=${e.backgroundMode}
          @change=${(i) => a(this, t, l).call(this, { backgroundMode: i.target.value })}>
          <uui-radio value="Default" label="Umbraco's image"></uui-radio>
          <uui-radio value="Single" label="A single image"></uui-radio>
          <uui-radio value="Folder" label="A random image from a folder"></uui-radio>
        </uui-radio-group>

        ${e.backgroundMode === "Single" ? a(this, t, c).call(this, e.backgroundImageKey, y, (i) => a(this, t, l).call(this, { backgroundImageKey: i })) : g}
        ${e.backgroundMode === "Folder" ? s`
              ${a(this, t, c).call(this, e.backgroundFolderKey, Z, (i) => a(this, t, z).call(this, i))}
              ${a(this, t, D).call(this)}
            ` : g}
      </uui-box>
    `;
};
D = function() {
  if (!this._folderImages) return g;
  const { total: e, sample: i } = this._folderImages;
  return e === 0 ? s`<p id="empty-folder">
        This folder has no images, so Umbraco's image will be shown. Images in subfolders aren't used.
      </p>` : s`
      <p>${e === 1 ? "1 image" : `${e} images`} in this folder. A random one is shown on each visit.</p>
      <div id="folder-images">
        ${i.map(
    (o) => s`<umb-imaging-thumbnail
            .unique=${o}
            .width=${300}
            .height=${200}
            .mode=${O}></umb-imaging-thumbnail>`
  )}
      </div>
    `;
};
A = function(e) {
  return s`
      <uui-box headline="Greeting">
        <uui-radio-group
          name="greetingMode"
          .value=${e.greetingMode}
          @change=${(i) => a(this, t, f).call(this, { greetingMode: i.target.value })}>
          <uui-radio value="Default" label="Umbraco's greeting"></uui-radio>
          <uui-radio value="Same" label="The same greeting every day"></uui-radio>
          <uui-radio value="Weekday" label="A different greeting for each day"></uui-radio>
        </uui-radio-group>

        ${e.greetingMode === "Same" ? a(this, t, u).call(this, "greeting", "Greeting", "Welcome") : g}
        ${e.greetingMode === "Weekday" ? ee.map(
    (i) => a(this, t, L).call(this, i.name, e.weekdayGreetings[i.index], "Welcome", (o) => a(this, t, P).call(this, i.index, o))
  ) : g}
      </uui-box>
    `;
};
G = function() {
  return s`
      <uui-box headline="Form captions">
        <p>Leave a caption empty to keep Umbraco's text.</p>
        ${a(this, t, u).call(this, "usernameLabel", "Username or email", "E-mail")}
        ${a(this, t, u).call(this, "passwordLabel", "Password", "Password")}
        ${a(this, t, u).call(this, "loginButton", "Login button", "Login")}
        ${a(this, t, u).call(this, "forgottenPassword", "Forgotten password link", "Forgotten password?")}
      </uui-box>
    `;
};
u = function(e, i, o) {
  return a(this, t, L).call(this, i, this._settings.captions[e], o, (n) => a(this, t, f).call(this, { [e]: n }));
};
L = function(e, i, o, n) {
  return s`
      <label class="caption">
        <span>${e}</span>
        <uui-input
          label=${e}
          placeholder=${o}
          maxlength=${ie}
          .value=${i ?? ""}
          @input=${(r) => n(r.target.value)}></uui-input>
      </label>
    `;
};
c = function(e, i, o) {
  return s`
      <umb-input-media
        max="1"
        .allowedContentTypeIds=${i}
        .value=${e ?? void 0}
        @change=${(n) => o(n.target.value || null)}></umb-input-media>
    `;
};
U = function(e) {
  const { captions: i } = e, o = i.greetingMode === "Same" && i.greeting || i.greetingMode === "Weekday" && i.weekdayGreetings[(/* @__PURE__ */ new Date()).getDay()] || "Welcome", n = {
    Default: void 0,
    Single: e.backgroundImageKey,
    Folder: this._folderImages?.sample[0]
  }[e.backgroundMode];
  return s`
      <uui-box headline="Preview">
        <div id="preview" class="preview" aria-hidden="true">
          <div id="preview-image">
            ${n ? s`<umb-imaging-thumbnail
                  .unique=${n}
                  .width=${400}
                  .height=${600}
                  .mode=${O}></umb-imaging-thumbnail>` : s`<img src="/umbraco/assets/login.jpg" alt="" />`}
            ${a(this, t, _).call(this, e.logoKey, "/umbraco/assets/logo_light.svg")}
          </div>
          ${a(this, t, w).call(this, i, o)}
        </div>
      </uui-box>
      <uui-box headline="Mobile preview">
        <div id="mobile-preview" class="preview" aria-hidden="true">
          ${a(this, t, _).call(this, e.mobileLogoKey ?? e.logoKey, "/umbraco/assets/logo_dark.svg")}
          ${a(this, t, w).call(this, i, o)}
        </div>
      </uui-box>
    `;
};
_ = function(e, i) {
  return e ? s`<umb-imaging-thumbnail
          class="preview-logo"
          .unique=${e}
          .width=${300}
          .height=${100}
          .mode=${te}></umb-imaging-thumbnail>` : s`<img class="preview-logo" src=${i} alt="" />`;
};
w = function(e, i) {
  return s`
      <div class="preview-form">
        <strong>${i}</strong>
        <span>${e.usernameLabel || "E-mail"}</span>
        <i></i>
        <span>${e.passwordLabel || "Password"}</span>
        <i></i>
        <small>${e.forgottenPassword || "Forgotten password?"}</small>
        <b>${e.loginButton || "Login"}</b>
      </div>
    `;
};
d.styles = B`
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
h([
  m()
], d.prototype, "_settings", 2);
h([
  m()
], d.prototype, "_folderImages", 2);
h([
  m()
], d.prototype, "_saveState", 2);
h([
  m()
], d.prototype, "_loadFailed", 2);
d = h([
  N("u-login-screen-dashboard")
], d);
export {
  d as ULoginScreenDashboardElement,
  d as element
};
