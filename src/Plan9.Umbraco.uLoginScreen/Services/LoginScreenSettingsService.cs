using System.Text.Json;
using Plan9.ULoginScreen.Persistence;
using Umbraco.Cms.Core.Cache;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Extensions;

namespace Plan9.ULoginScreen.Services;

public interface ILoginScreenSettingsService
{
    LoginScreenSettings Get();

    void Save(LoginScreenSettings settings);
}

internal class LoginScreenSettingsService : ILoginScreenSettingsService
{
    private const string CacheKey = "uLoginScreen.Settings";

    // Short enough that other servers in a load-balanced setup pick up a change without any messaging.
    private static readonly TimeSpan CacheDuration = TimeSpan.FromSeconds(10);

    private readonly IScopeProvider _scopeProvider;
    private readonly IAppPolicyCache _cache;

    public LoginScreenSettingsService(IScopeProvider scopeProvider, AppCaches appCaches)
    {
        _scopeProvider = scopeProvider;
        _cache = appCaches.RuntimeCache;
    }

    public LoginScreenSettings Get()
        => _cache.GetCacheItem(CacheKey, Load, CacheDuration) ?? new LoginScreenSettings();

    public void Save(LoginScreenSettings settings)
    {
        var dto = new LoginScreenSettingsDto
        {
            LogoKey = settings.LogoKey,
            MobileLogoKey = settings.MobileLogoKey,
            BackgroundMode = settings.BackgroundMode.ToString(),
            BackgroundImageKey = settings.BackgroundImageKey,
            BackgroundFolderKey = settings.BackgroundFolderKey,
            Captions = JsonSerializer.Serialize(settings.Captions),
        };

        using (IScope scope = _scopeProvider.CreateScope())
        {
            if (scope.Database.Update(dto) == 0)
            {
                scope.Database.Insert(dto);
            }

            scope.Complete();
        }

        // Not ClearByKey, which can miss an entry that has expired and been reloaded.
        _cache.Clear(CacheKey);
    }

    private LoginScreenSettings Load()
    {
        using IScope scope = _scopeProvider.CreateScope(autoComplete: true);
        LoginScreenSettingsDto? dto = scope.Database.SingleOrDefaultById<LoginScreenSettingsDto>(LoginScreenSettingsDto.SingletonId);

        if (dto is null)
        {
            return new LoginScreenSettings();
        }

        return new LoginScreenSettings
        {
            LogoKey = dto.LogoKey,
            MobileLogoKey = dto.MobileLogoKey,
            BackgroundMode = Enum.TryParse(dto.BackgroundMode, out BackgroundMode mode) ? mode : BackgroundMode.Default,
            BackgroundImageKey = dto.BackgroundImageKey,
            BackgroundFolderKey = dto.BackgroundFolderKey,
            Captions = JsonSerializer.Deserialize<LoginScreenCaptions>(dto.Captions) ?? new LoginScreenCaptions(),
        };
    }
}
