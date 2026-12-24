using System.Text.Json;

namespace Plan9.ULoginScreen.Services;

/// <summary>Turns captions into the JavaScript module that Umbraco loads as a localization.</summary>
internal static class LoginScreenCaptionsBuilder
{
    public static string BuildModule(LoginScreenCaptions captions)
    {
        Dictionary<string, string> greetings = [];
        for (var day = 0; day < 7; day++)
        {
            var greeting = captions.GreetingMode switch
            {
                GreetingMode.Same => captions.Greeting,
                GreetingMode.Weekday => captions.WeekdayGreetings.ElementAtOrDefault(day),
                _ => null,
            };
            Add(greetings, $"greeting{day}", greeting);
        }

        Dictionary<string, string> auth = new(greetings);
        Add(auth, "username", captions.UsernameLabel);
        Add(auth, "email", captions.UsernameLabel);
        Add(auth, "password", captions.PasswordLabel);
        Add(auth, "login", captions.LoginButton);
        Add(auth, "forgottenPassword", captions.ForgottenPassword);

        // "auth" is the login screen and "login" is the backoffice's own sign-in screen.
        return $"export default {JsonSerializer.Serialize(new { auth, login = greetings })};";
    }

    public static IEnumerable<string?> AllTexts(LoginScreenCaptions captions) =>
    [
        captions.Greeting,
        .. captions.WeekdayGreetings,
        captions.UsernameLabel,
        captions.PasswordLabel,
        captions.LoginButton,
        captions.ForgottenPassword,
    ];

    // Umbraco renders localized text as raw HTML on the login screen, so markup must never get through.
    public static bool ContainsMarkup(string? text) => text is not null && text.AsSpan().ContainsAny('<', '>');

    private static void Add(Dictionary<string, string> target, string key, string? text)
    {
        if (string.IsNullOrWhiteSpace(text) is false && ContainsMarkup(text) is false)
        {
            target[key] = text.Trim();
        }
    }
}
