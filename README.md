# uLoginScreen

**Change the Umbraco login screen from the backoffice. No config files, no code.**

uLoginScreen adds a **Login Screen** tab to the Content section, where editors can choose the logo, the main image and the wording people see when they sign in.

Works with Umbraco 17.

![The login page with a custom logo, main image, greeting and captions](https://raw.githubusercontent.com/danimalx/Plan9.Umbraco.uLoginScreen/main/docs/screenshots/login-page.png)

## What you can change

- **Logo:** one image from the Media library.
- **Mobile logo:** an optional second logo for small screens. If you don't choose one, the main logo is used.
- **Main image:** a single image, or a random image from a Media folder on each visit.
- **Greeting:** one greeting for every day, or a different one for each day of the week.
- **Form captions:** the username or email label, the password label, the login button and the forgotten password link.

Anything you leave empty keeps Umbraco's own image or text. The previews update as you make changes.

![The Login Screen tab, with previews of the login page on a computer and on a phone](https://raw.githubusercontent.com/danimalx/Plan9.Umbraco.uLoginScreen/main/docs/screenshots/login-screen-tab.png)

![The login page on a phone, with its own logo](https://raw.githubusercontent.com/danimalx/Plan9.Umbraco.uLoginScreen/main/docs/screenshots/login-page-mobile.png)

![A greeting for each day of the week, and the form captions](https://raw.githubusercontent.com/danimalx/Plan9.Umbraco.uLoginScreen/main/docs/screenshots/greetings.png)

## Installation

```
dotnet add package Plan9.Umbraco.uLoginScreen
```

Start the site, then go to **Content > Login Screen**.

The first start creates one database table, `uLoginScreenSettings`. Umbraco's own tables aren't changed. If you've turned off unattended package migrations, run the migration from **Packages > Installed** instead. Until then the login screen looks as it did before.

## Good to know

- **Who can change it:** anyone with access to the Content section.
- **Where settings are stored:** in the database, so they survive deployments. They don't travel with your code, so set up staging and live separately.
- **Random images:** only images directly inside the chosen folder are used, not those in subfolders. If the folder has no images, Umbraco's own image is shown.
- **Small screens:** Umbraco hides the main image and shows the logo on a light grey background. If your logo is white, choose a darker mobile logo.
- **Image sizes:** large images are resized for the login screen automatically. SVG files are used as they are.
- **Languages:** there is one set of captions, used in the site's default backoffice language (`DefaultUILanguage`).
- **Signed out and timed out screens:** these use the same logo and main image. The signed out screen also uses your greeting.
- **Several servers:** a change can take up to 10 seconds to reach the other servers.
- **Plain text only:** captions can be up to 100 characters and can't contain `<` or `>`, because Umbraco shows this text as HTML.

## Building from source

You need the .NET 10 SDK. The built backoffice files are included, so you only need Node 22 if you change anything in the `Client` folder:

```
cd src/Plan9.Umbraco.uLoginScreen/Client
npm ci
npm run build
```

To make the NuGet package:

```
dotnet pack src/Plan9.Umbraco.uLoginScreen -c Release
```

## Licence

MIT
