using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Plan9.ULoginScreen.Services;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Services;

namespace Plan9.ULoginScreen;

/// <summary>
/// Answers Umbraco's login image requests with the chosen media.
/// Anything not configured falls through to Umbraco, so its own images and appsettings still apply.
/// </summary>
internal class LoginScreenGraphicsMiddleware
{
    private const string PathStart = "/umbraco/management/api/";
    private const string GraphicsSegment = "/security/back-office/graphics/";

    private readonly RequestDelegate _next;
    private readonly IRuntimeState _runtimeState;
    private readonly ILoginScreenSettingsService _settingsService;
    private readonly ILogger<LoginScreenGraphicsMiddleware> _logger;

    public LoginScreenGraphicsMiddleware(
        RequestDelegate next,
        IRuntimeState runtimeState,
        ILoginScreenSettingsService settingsService,
        ILogger<LoginScreenGraphicsMiddleware> logger)
    {
        _next = next;
        _runtimeState = runtimeState;
        _settingsService = settingsService;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, ILoginScreenMediaService mediaService)
    {
        if (GetGraphicName(context.Request) is string name
            && _runtimeState.Level == RuntimeLevel.Run
            && await GetUrlAsync(name, mediaService) is string url)
        {
            // Without this a browser could keep showing the previous image after a change.
            context.Response.Headers.CacheControl = "no-store";
            context.Response.Redirect(url);
            return;
        }

        await _next(context);
    }

    private static string? GetGraphicName(HttpRequest request)
    {
        var path = request.Path.Value;
        if (HttpMethods.IsGet(request.Method) is false
            || path is null
            || path.StartsWith(PathStart, StringComparison.OrdinalIgnoreCase) is false)
        {
            return null;
        }

        var index = path.IndexOf(GraphicsSegment, StringComparison.OrdinalIgnoreCase);
        return index < 0 ? null : path[(index + GraphicsSegment.Length)..].ToLowerInvariant();
    }

    private async Task<string?> GetUrlAsync(string graphicName, ILoginScreenMediaService mediaService)
    {
        try
        {
            return graphicName switch
            {
                "login-background" => await mediaService.GetBackgroundUrlAsync(_settingsService.Get()),
                "login-logo" => await mediaService.GetLogoUrlAsync(_settingsService.Get()),
                "login-logo-alternative" => await mediaService.GetMobileLogoUrlAsync(_settingsService.Get()),
                _ => null,
            };
        }
        catch (Exception ex)
        {
            // People must always be able to sign in, so fall back to Umbraco's own images.
            _logger.LogError(ex, "uLoginScreen could not load the login image {GraphicName}.", graphicName);
            return null;
        }
    }
}
