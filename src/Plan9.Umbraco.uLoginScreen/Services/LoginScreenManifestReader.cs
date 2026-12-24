using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Manifest;
using Umbraco.Cms.Infrastructure.Manifest;

namespace Plan9.ULoginScreen.Services;

/// <summary>
/// Registers the captions as a public localization, because the login screen only loads public extensions.
/// The language isn't known until runtime, so this can't live in umbraco-package.json.
/// </summary>
internal class LoginScreenManifestReader : IPackageManifestReader
{
    private readonly IOptionsMonitor<GlobalSettings> _globalSettings;

    public LoginScreenManifestReader(IOptionsMonitor<GlobalSettings> globalSettings)
        => _globalSettings = globalSettings;

    public Task<IEnumerable<PackageManifest>> ReadPackageManifestsAsync()
    {
        var culture = _globalSettings.CurrentValue.DefaultUILanguage;

        // The base language covers users whose own variant differs from the site's, such as en-GB on an en-US site.
        string[] cultures = [culture, culture.Split('-')[0]];

        PackageManifest manifest = new()
        {
            Id = Constants.PackageId,
            Name = Constants.PackageName,
            AllowPublicAccess = true,
            Extensions = cultures
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Select(object (code) => new
                {
                    type = "localization",
                    alias = $"uLoginScreen.Localization.{code}",
                    name = $"uLoginScreen Captions ({code})",
                    weight = -100, // The lowest weight wins.
                    js = Constants.CaptionsPath,
                    meta = new { culture = code },
                })
                .ToArray(),
        };

        return Task.FromResult<IEnumerable<PackageManifest>>([manifest]);
    }
}
