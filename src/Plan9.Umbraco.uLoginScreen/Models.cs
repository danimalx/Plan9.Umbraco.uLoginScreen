namespace Plan9.ULoginScreen;

public enum BackgroundMode
{
    /// <summary>Leave Umbraco's own background in place.</summary>
    Default,

    /// <summary>Always show one chosen image.</summary>
    Single,

    /// <summary>Show a random image from a media folder on each visit.</summary>
    Folder,
}

public enum GreetingMode
{
    /// <summary>Leave Umbraco's own greeting in place.</summary>
    Default,

    /// <summary>Show the same greeting every day.</summary>
    Same,

    /// <summary>Show a different greeting for each day of the week.</summary>
    Weekday,
}

/// <summary>Everything an editor can change about the login screen.</summary>
public class LoginScreenSettings
{
    public Guid? LogoKey { get; set; }

    /// <summary>Shown on small screens. When empty, <see cref="LogoKey"/> is used there too.</summary>
    public Guid? MobileLogoKey { get; set; }

    public BackgroundMode BackgroundMode { get; set; }

    public Guid? BackgroundImageKey { get; set; }

    public Guid? BackgroundFolderKey { get; set; }

    public LoginScreenCaptions Captions { get; set; } = new();
}

/// <summary>The wording on the login screen. A blank value keeps Umbraco's own text.</summary>
public class LoginScreenCaptions
{
    public GreetingMode GreetingMode { get; set; }

    public string? Greeting { get; set; }

    /// <summary>Seven greetings, starting with Sunday to match JavaScript's Date.getDay().</summary>
    public string?[] WeekdayGreetings { get; set; } = new string?[7];

    public string? UsernameLabel { get; set; }

    public string? PasswordLabel { get; set; }

    public string? LoginButton { get; set; }

    public string? ForgottenPassword { get; set; }
}

/// <summary>What a media folder would contribute to a random background.</summary>
public record FolderImages(int Total, IReadOnlyList<Guid> Sample);
