import { css as U, state as m, customElement as O, html as n, nothing as g } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as B } from "@umbraco-cms/backoffice/lit-element";
import { UMB_NOTIFICATION_CONTEXT as N } from "@umbraco-cms/backoffice/notification";
import { tryExecute as _ } from "@umbraco-cms/backoffice/resources";
import { umbHttpClient as y } from "@umbraco-cms/backoffice/http-client";
import "@umbraco-cms/backoffice/media";
import "@umbraco-cms/backoffice/imaging";
const w = "/umbraco/uloginscreen/api/v1", x = [{ scheme: "bearer", type: "http" }], X = () => y.get({ url: `${w}/settings`, security: [...x] }), j = (e) => y.put({
  url: `${w}/settings`,
  security: [...x],
  headers: { "Content-Type": "application/json" },
  body: e
}), q = (e) => y.get({ url: `${w}/folder/${e}`, security: [...x] });
var R = Object.defineProperty, Y = Object.getOwnPropertyDescriptor, F = (e) => {
  throw TypeError(e);
}, c = (e, i, o, s) => {
  for (var r = s > 1 ? void 0 : s ? Y(i, o) : i, v = e.length - 1, b; v >= 0; v--)
    (b = e[v]) && (r = (s ? b(i, o, r) : b(r)) || r);
  return s && r && R(i, o, r), r;
}, $ = (e, i, o) => i.has(e) || F("Cannot " + o), H = (e, i, o) => ($(e, i, "read from private field"), i.get(e)), M = (e, i, o) => i.has(e) ? F("Cannot add the same private member more than once") : i instanceof WeakSet ? i.add(e) : i.set(e, o), J = (e, i, o, s) => ($(e, i, "write to private field"), i.set(e, o), o), a = (e, i, o) => ($(e, i, "access private method"), o), p, t, C, k, E, u, f, I, L, T, z, P, W, D, d, S, h, A;
const G = ["cc07b313-0843-4aa8-bbda-871c8da728c8", "c4b1efcf-a9d5-41c4-9621-e9d273b52a9c"], Q = ["f38bd2d7-65d0-48e6-95dc-87ce06ec2d3d"], V = [
  { index: 1, name: "Monday" },
  { index: 2, name: "Tuesday" },
  { index: 3, name: "Wednesday" },
  { index: 4, name: "Thursday" },
  { index: 5, name: "Friday" },
  { index: 6, name: "Saturday" },
  { index: 0, name: "Sunday" }
], Z = 100, K = "Crop", ee = "Max";
let l = class extends B {
  constructor() {
    super(), M(this, t), this._loadFailed = !1, M(this, p), this.consumeContext(N, (e) => {
      J(this, p, e);
    });
  }
  connectedCallback() {
    super.connectedCallback(), a(this, t, C).call(this);
  }
  render() {
    return this._loadFailed ? n`<uui-box><p>The login screen settings could not be loaded. Reload the page to try again.</p></uui-box>` : this._settings ? n`
      <div id="settings">
        ${a(this, t, T).call(this, this._settings)} ${a(this, t, z).call(this, this._settings)}
        ${a(this, t, W).call(this, this._settings.captions)} ${a(this, t, D).call(this)}
      </div>
      <div id="side">
        ${a(this, t, A).call(this, this._settings)}
        <uui-button
          id="save"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saveState}
          @click=${a(this, t, E)}></uui-button>
      </div>
    ` : n`<uui-loader></uui-loader>`;
  }
};
p = /* @__PURE__ */ new WeakMap();
t = /* @__PURE__ */ new WeakSet();
C = async function() {
  const { data: e } = await _(this, X());
  this._loadFailed = !e, e && (this._settings = e, a(this, t, k).call(this));
};
k = async function() {
  const e = this._settings?.backgroundFolderKey;
  if (this._folderImages = void 0, !e) return;
  const { data: i } = await _(this, q(e));
  i && this._settings?.backgroundFolderKey === e && (this._folderImages = i);
};
E = async function() {
  if (!this._settings) return;
  this._saveState = "waiting";
  const { error: e } = await _(this, j(this._settings));
  this._saveState = e ? "failed" : "success", e || H(this, p)?.peek("positive", { data: { message: "Login screen saved" } });
};
u = function(e) {
  this._settings && (this._settings = { ...this._settings, ...e });
};
f = function(e) {
  this._settings && a(this, t, u).call(this, { captions: { ...this._settings.captions, ...e } });
};
I = function(e, i) {
  const o = [...this._settings.captions.weekdayGreetings];
  o[e] = i, a(this, t, f).call(this, { weekdayGreetings: o });
};
L = function(e) {
  a(this, t, u).call(this, { backgroundFolderKey: e }), a(this, t, k).call(this);
};
T = function(e) {
  return n`
      <uui-box headline="Logo">
        <p>Shown in the top left corner. Leave empty to keep Umbraco's logo.</p>
        ${a(this, t, h).call(this, e.logoKey, G, (i) => a(this, t, u).call(this, { logoKey: i }))}
      </uui-box>
    `;
};
z = function(e) {
  return n`
      <uui-box headline="Main image">
        <uui-radio-group
          name="backgroundMode"
          .value=${e.backgroundMode}
          @change=${(i) => a(this, t, u).call(this, { backgroundMode: i.target.value })}>
          <uui-radio value="Default" label="Umbraco's image"></uui-radio>
          <uui-radio value="Single" label="A single image"></uui-radio>
          <uui-radio value="Folder" label="A random image from a folder"></uui-radio>
        </uui-radio-group>

        ${e.backgroundMode === "Single" ? a(this, t, h).call(this, e.backgroundImageKey, G, (i) => a(this, t, u).call(this, { backgroundImageKey: i })) : g}
        ${e.backgroundMode === "Folder" ? n`
              ${a(this, t, h).call(this, e.backgroundFolderKey, Q, (i) => a(this, t, L).call(this, i))}
              ${a(this, t, P).call(this)}
            ` : g}
      </uui-box>
    `;
};
P = function() {
  if (!this._folderImages) return g;
  const { total: e, sample: i } = this._folderImages;
  return e === 0 ? n`<p id="empty-folder">
        This folder has no images, so Umbraco's image will be shown. Images in subfolders aren't used.
      </p>` : n`
      <p>${e === 1 ? "1 image" : `${e} images`} in this folder. A random one is shown on each visit.</p>
      <div id="folder-images">
        ${i.map(
    (o) => n`<umb-imaging-thumbnail
            .unique=${o}
            .width=${300}
            .height=${200}
            .mode=${K}></umb-imaging-thumbnail>`
  )}
      </div>
    `;
};
W = function(e) {
  return n`
      <uui-box headline="Greeting">
        <uui-radio-group
          name="greetingMode"
          .value=${e.greetingMode}
          @change=${(i) => a(this, t, f).call(this, { greetingMode: i.target.value })}>
          <uui-radio value="Default" label="Umbraco's greeting"></uui-radio>
          <uui-radio value="Same" label="The same greeting every day"></uui-radio>
          <uui-radio value="Weekday" label="A different greeting for each day"></uui-radio>
        </uui-radio-group>

        ${e.greetingMode === "Same" ? a(this, t, d).call(this, "greeting", "Greeting", "Welcome") : g}
        ${e.greetingMode === "Weekday" ? V.map(
    (i) => a(this, t, S).call(this, i.name, e.weekdayGreetings[i.index], "Welcome", (o) => a(this, t, I).call(this, i.index, o))
  ) : g}
      </uui-box>
    `;
};
D = function() {
  return n`
      <uui-box headline="Form captions">
        <p>Leave a caption empty to keep Umbraco's text.</p>
        ${a(this, t, d).call(this, "usernameLabel", "Username or email", "E-mail")}
        ${a(this, t, d).call(this, "passwordLabel", "Password", "Password")}
        ${a(this, t, d).call(this, "loginButton", "Login button", "Login")}
        ${a(this, t, d).call(this, "forgottenPassword", "Forgotten password link", "Forgotten password?")}
      </uui-box>
    `;
};
d = function(e, i, o) {
  return a(this, t, S).call(this, i, this._settings.captions[e], o, (s) => a(this, t, f).call(this, { [e]: s }));
};
S = function(e, i, o, s) {
  return n`
      <label class="caption">
        <span>${e}</span>
        <uui-input
          label=${e}
          placeholder=${o}
          maxlength=${Z}
          .value=${i ?? ""}
          @input=${(r) => s(r.target.value)}></uui-input>
      </label>
    `;
};
h = function(e, i, o) {
  return n`
      <umb-input-media
        max="1"
        .allowedContentTypeIds=${i}
        .value=${e ?? void 0}
        @change=${(s) => o(s.target.value || null)}></umb-input-media>
    `;
};
A = function(e) {
  const { captions: i } = e, o = i.greetingMode === "Same" && i.greeting || i.greetingMode === "Weekday" && i.weekdayGreetings[(/* @__PURE__ */ new Date()).getDay()] || "Welcome", s = {
    Default: void 0,
    Single: e.backgroundImageKey,
    Folder: this._folderImages?.sample[0]
  }[e.backgroundMode];
  return n`
      <uui-box headline="Preview">
        <div id="preview" aria-hidden="true">
          <div id="preview-image">
            ${s ? n`<umb-imaging-thumbnail
                  .unique=${s}
                  .width=${400}
                  .height=${600}
                  .mode=${K}></umb-imaging-thumbnail>` : n`<img src="/umbraco/assets/login.jpg" alt="" />`}
            ${e.logoKey ? n`<umb-imaging-thumbnail
                  id="preview-logo"
                  .unique=${e.logoKey}
                  .width=${300}
                  .height=${100}
                  .mode=${ee}></umb-imaging-thumbnail>` : n`<img id="preview-logo" src="/umbraco/assets/logo_light.svg" alt="" />`}
          </div>
          <div id="preview-form">
            <strong>${o}</strong>
            <span>${i.usernameLabel || "E-mail"}</span>
            <i></i>
            <span>${i.passwordLabel || "Password"}</span>
            <i></i>
            <small>${i.forgottenPassword || "Forgotten password?"}</small>
            <b>${i.loginButton || "Login"}</b>
          </div>
        </div>
      </uui-box>
    `;
};
l.styles = U`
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
      display: flex;
      gap: 12px;
      aspect-ratio: 16 / 10;
      padding: 10px;
      box-sizing: border-box;
      background: #f4f4f4;
      color: #000;
      font-size: 9px;
      line-height: 1.3;
    }

    #preview-image,
    #preview-form {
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

    #preview-image > #preview-logo {
      position: absolute;
      top: 8px;
      left: 8px;
      width: auto;
      height: 16px;
    }

    #preview-form {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      padding: 0 8%;
      overflow-wrap: anywhere;
    }

    #preview-form strong {
      margin-bottom: 6px;
      color: #283a97;
      font-size: 18px;
      font-weight: 400;
      line-height: 1.2;
      text-align: center;
    }

    #preview-form i {
      height: 12px;
      border: 1px solid #d8d7d9;
      background: #fff;
    }

    #preview-form small {
      align-self: flex-end;
      font-size: 8px;
    }

    #preview-form b {
      padding: 4px;
      border-radius: 10px;
      background: #283a97;
      color: #fff;
      text-align: center;
    }
  `;
c([
  m()
], l.prototype, "_settings", 2);
c([
  m()
], l.prototype, "_folderImages", 2);
c([
  m()
], l.prototype, "_saveState", 2);
c([
  m()
], l.prototype, "_loadFailed", 2);
l = c([
  O("u-login-screen-dashboard")
], l);
export {
  l as ULoginScreenDashboardElement,
  l as element
};
